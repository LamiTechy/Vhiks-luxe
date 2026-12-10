import type { Metadata } from "next";
import { safeAuth } from "@/auth";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Secure checkout — card, bank transfer or pay on delivery in Lagos.",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function CheckoutPage() {
  const session = await safeAuth();
  return <CheckoutView accountEmail={session?.user?.email ?? null} />;
}
