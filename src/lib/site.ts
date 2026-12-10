export const SITE = {
  name: "Vhiks Luxe",
  tagline: "Leave a lasting impression.",
  phone: "+234 801 234 5678",
  /** digits only, country code included — for wa.me links */
  whatsapp: "2348012345678",
  email: "hello@vhiksluxe.com",
  street: "14 Admiralty Way, Lekki Phase 1",
  city: "Lagos",
  get url(): string {
    return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  },
} as const;

export function waLink(message: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function orderWaMessage(input: {
  name: string;
  items: { name: string; size: string; qty: number }[];
  total: number;
}): string {
  const lines = input.items.map((i) => `• ${i.name} (${i.size}) × ${i.qty}`);
  return [
    "Hello Vhiks Luxe 👋",
    "",
    `I'd like to order:${lines.length ? "\n" + lines.join("\n") : ""}`,
    "",
    `Estimated total: ₦${input.total.toLocaleString("en-NG")}`,
    input.name ? `\nName: ${input.name}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
