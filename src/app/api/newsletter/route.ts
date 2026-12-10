import { NextResponse } from "next/server";
import { z } from "zod";
import { saveSubscriber } from "@/lib/orders";
import { newsletterWelcomeEmail } from "@/lib/email";

const bodySchema = z.object({ email: z.email("Enter a valid email address.") });

/** Vhiks Circle newsletter signup. */
export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please enter a valid email." },
      { status: 400 }
    );
  }

  await saveSubscriber(parsed.data.email);
  void newsletterWelcomeEmail(parsed.data.email);

  return NextResponse.json({ ok: true });
}
