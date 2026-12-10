import { NextResponse } from "next/server";
import { z } from "zod";
import { confirmPayment, getOrder } from "@/lib/orders";
import { orderStatusEmail } from "@/lib/email";

const bodySchema = z.object({ reference: z.string().min(6).max(40) });

/**
 * Confirms a Paystack payment. Verifies with Paystack's verify API when
 * PAYSTACK_SECRET_KEY is present; demo mode (no keys) confirms directly —
 * this is what the checkout popup calls onSuccess.
 */
export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reference." }, { status: 400 });
  }

  const reference = parsed.data.reference.toUpperCase();
  const order = await getOrder(reference);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (secret) {
    try {
      const res = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: { Authorization: `Bearer ${secret}` },
          signal: AbortSignal.timeout(15_000),
        }
      );
      const data = (await res.json()) as {
        status: boolean;
        data?: { status?: string };
      };
      if (!data.status || data.data?.status !== "success") {
        return NextResponse.json({ error: "Payment not successful yet." }, { status: 409 });
      }
    } catch (err) {
      console.error("[paystack] verify failed:", err);
      return NextResponse.json({ error: "Payment service unreachable." }, { status: 502 });
    }
  }

  const confirmed = await confirmPayment(reference);
  if (confirmed) void orderStatusEmail(confirmed);
  return NextResponse.json({ order: confirmed ?? order });
}
