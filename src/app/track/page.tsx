import type { Metadata } from "next";
import { TrackView } from "@/components/order/TrackView";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Look up a Vhiks Luxe order by reference — confirmed, packed, out, delivered.",
};

export default function TrackPage() {
  return <TrackView />;
}
