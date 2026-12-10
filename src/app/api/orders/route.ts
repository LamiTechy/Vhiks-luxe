import { NextResponse } from "next/server";
import { orderInputSchema } from "@/lib/checkout";
import { createOrder } from "@/lib/orders";
import { orderConfirmationEmail } from "@/lib/email";

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = orderInputSchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first?.message ?? "Please check your details." },
      { status: 400 }
    );
  }

  const result = await createOrder(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  // fire-and-forget confirmation email (demo no-op without BREVO_API_KEY)
  void orderConfirmationEmail(result.order);

  return NextResponse.json({ order: result.order }, { status: 201 });
}
