import { NextResponse } from "next/server";
import { z } from "zod";
import { PRODUCTS } from "@/lib/catalog";
import { saveStockAlert } from "@/lib/orders";
import { stockAlertEmail } from "@/lib/email";

const bodySchema = z.object({
  slug: z.string().min(1),
  size: z.string().min(1),
  email: z.email("Enter a valid email address."),
});

/** "Notify me when back in stock" — stores the request, emails if configured. */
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
      { error: parsed.error.issues[0]?.message ?? "Please check your details." },
      { status: 400 }
    );
  }

  const product = PRODUCTS.find((p) => p.slug === parsed.data.slug);
  if (!product) {
    return NextResponse.json({ error: "Unknown scent." }, { status: 404 });
  }
  const size = product.sizes.find((s) => s.label === parsed.data.size);
  if (!size) {
    return NextResponse.json({ error: "Unknown size." }, { status: 404 });
  }

  await saveStockAlert({
    slug: product.slug,
    size: size.label,
    email: parsed.data.email,
    at: new Date().toISOString(),
  });

  // demo mode: no key → logged no-op, but the alert is stored either way
  void stockAlertEmail(parsed.data.email, product.name, size.label);

  return NextResponse.json({ ok: true });
}
