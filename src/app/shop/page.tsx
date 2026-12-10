import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopShell } from "@/components/shop/ShopView";
import { ShopSkeleton } from "@/components/shop/Skeleton";

export const metadata: Metadata = {
  title: "Shop All Scents",
  description:
    "Browse every Vhiks Luxe fragrance — filter by mood, family, occasion, size and budget. Original, sealed perfumes delivered across Nigeria.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopShell />
    </Suspense>
  );
}
