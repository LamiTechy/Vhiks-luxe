"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, WifiOff } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog";
import { useCart, useFavourites } from "@/lib/store";
import { ProductCard } from "@/components/product/ProductCard";

const subscribe = () => () => {};

export function ScentListView() {
  const slugs = useFavourites((s) => s.slugs);
  const clear = useFavourites((s) => s.clear);
  const add = useCart((s) => s.add);

  // zustand persist rehydrates from localStorage — render the shell until
  // hydration is done so server markup and first client render agree
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const items = slugs
    .map((slug) => PRODUCTS.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const moveAllToBag = () => {
    for (const p of items) {
      const size = p.sizes.find((s) => s.stock > 0) ?? p.sizes[0];
      if (size) add(p, size.label, 1);
    }
    clear();
  };

  if (!ready) {
    return (
      <div className="px-6 pb-24 pt-8 sm:px-10">
        <div className="shimmer h-9 w-56 rounded-full" />
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="shimmer aspect-[3/4] rounded-card" />
              <div className="shimmer h-4 w-2/3 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-[10px] text-gold-deep dark:text-gold">Saved on this device</p>
          <h1 className="mt-2.5 font-display text-4xl sm:text-5xl">My Scent List</h1>
          <p className="mt-2 text-sm opacity-60">
            {items.length} {items.length === 1 ? "scent" : "scents"} · works offline
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={moveAllToBag}
            className="mist flex items-center gap-2 rounded-full bg-noir px-6 py-3.5 text-sm font-semibold text-ivory transition hover:opacity-90 dark:bg-gold dark:text-noir"
          >
            <ShoppingBag size={16} aria-hidden />
            Move all to bag
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-24 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full hairline-soft">
            <Heart size={24} className="text-gold" aria-hidden />
          </span>
          <div>
            <p className="font-display text-2xl">Nothing saved yet</p>
            <p className="mt-2 text-sm opacity-60">
              Tap the heart on any scent — it waits here, even offline.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="mist rounded-full bg-noir px-6 py-3 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
            >
              Browse the shop
            </Link>
            <Link
              href="/quiz"
              className="rounded-full border border-noir/15 px-6 py-3 text-sm font-medium transition hover:border-gold dark:border-ivory/20"
            >
              Find Your Signature Scent
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-6 flex items-center gap-2 text-[13px] opacity-55">
            <WifiOff size={14} aria-hidden />
            Saved on this device — your list stays with you without a connection.
          </p>

          <motion.div
            className="mt-7 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:grid-cols-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {items.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}
