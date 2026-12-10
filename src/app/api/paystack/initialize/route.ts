import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  email: z.email(),
  amount: z.number().int().positive(),
  reference: z.string().min(6).max(40),
});

/**
 * Initializes a Paystack transaction. Uses PAYSTACK_SECRET_KEY when present;
 * otherwise returns demo mode so checkout completes without keys.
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
    return NextResponse.json({ error: "Invalid payment request." }, { status: 400 });
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({
      demo: true,
      reference: parsed.data.reference,
      authorization_url: null,
    });
  }

  try {
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: parsed.data.email,
        amount: parsed.data.amount, // kobo
        reference: parsed.data.reference,
        callback_url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/checkout?paid=1`,
      }),
    });
    const data = (await res.json()) as {
      status: boolean;
      message?: string;
      data?: { authorization_url?: string; access_code?: string };
    };
    if (!data.status || !data.data?.authorization_url) {
      return NextResponse.json(
        { error: data.message ?? "Could not start payment." },
        { status: 502 }
      );
    }
    return NextResponse.json({
      demo: false,
      reference: parsed.data.reference,
      authorization_url: data.data.authorization_url,
    });
  } catch (err) {
    console.error("[paystack] initialize failed:", err);
    return NextResponse.json({ error: "Payment service unreachable." }, { status: 502 });
  }
}
