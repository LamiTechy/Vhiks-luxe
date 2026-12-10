import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { confirmPayment } from "@/lib/orders";
import { orderStatusEmail } from "@/lib/email";

/**
 * Paystack webhook. Verifies x-paystack-signature with PAYSTACK_SECRET_KEY
 * when present; without keys it accepts demo events (app runs keyless).
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const secret = process.env.PAYSTACK_SECRET_KEY;

  if (secret) {
    const signature = request.headers.get("x-paystack-signature");
    const expected = createHmac("sha512", secret).update(raw).digest("hex");
    if (!signature || signature !== expected) {
      return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
    }
  }

  let event: {
    event?: string;
    data?: { reference?: string; status?: string };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  if (event.event === "charge.success" && event.data?.reference) {
    const order = await confirmPayment(event.data.reference);
    if (order) void orderStatusEmail(order);
  }

  return NextResponse.json({ received: true });
}
