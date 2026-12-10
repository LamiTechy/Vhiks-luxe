import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";

export const metadata: Metadata = {
  title: "Discovery Sets",
  description:
    "Try before you commit. Vhiks discovery sets, travel minis and decants — find your signature scent in small sizes.",
};

export default function DiscoveryPage() {
  const items = PRODUCTS.filter(
    (p) => p.collections.includes("discovery") || p.line === "Discovery"
  );

  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-5xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">Try first</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Discovery</h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed opacity-70">
          Small sizes, full impressions. Sample sets and travel sprays for the scents
          you’re not ready to commit to — yet.
        </p>

        <div className="mt-9 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>

        <div className="mt-14 rounded-card border border-gold/40 bg-gradient-to-br from-ivory-deep to-ivory px-6 py-9 text-center dark:from-noir-soft dark:to-noir">
          <p className="font-display text-2xl italic sm:text-3xl">
            Still deciding?
          </p>
          <Link
            href="/quiz"
            className="mt-4 inline-block text-sm text-gold-deep underline-offset-4 hover:underline dark:text-gold"
          >
            Take the signature scent quiz →
          </Link>
        </div>
      </div>
    </div>
  );
}
