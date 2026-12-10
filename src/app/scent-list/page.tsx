import type { Metadata } from "next";
import { ScentListView } from "@/components/scent-list/ScentListView";

export const metadata: Metadata = {
  title: "My Scent List",
  description:
    "Your saved Vhiks Luxe fragrances — kept on this device, available offline.",
};

export default function ScentListPage() {
  return <ScentListView />;
}
