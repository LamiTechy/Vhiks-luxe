import type { Metadata } from "next";
import { OrderView } from "@/components/order/OrderView";

// order references are runtime data — render at request time instead of
// attempting to prerender the dynamic segment at build
export const instant = false;

export const metadata: Metadata = {
  title: "Your order",
  description: "Track your Vhiks Luxe order from confirmation to delivery.",
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  return <OrderView reference={decodeURIComponent(reference)} />;
}
