"use client";

import { motion } from "framer-motion";
import { Flower2, Leaf, Wind } from "lucide-react";
import type { Product } from "@/lib/types";

const ICONS = { top: Wind, heart: Flower2, base: Leaf } as const;
const CAPTIONS = {
  top: "The first impression",
  heart: "The character",
  base: "What lingers",
} as const;

export function ScentPyramid({ product }: { product: Product }) {
  const tiers = (["top", "heart", "base"] as const).map((key) => ({
    key,
    label: key === "top" ? "Top notes" : key === "heart" ? "Heart notes" : "Base notes",
    caption: CAPTIONS[key],
    notes: product.notes[key],
    Icon: ICONS[key],
  }));

  return (
    <section aria-label="Scent pyramid">
      <h2 className="font-display text-2xl">The pyramid</h2>
      <div className="mt-5 space-y-0">
        {tiers.map((tier, i) => (
          <motion.div
            key={tier.key}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.12, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex gap-4 pb-7 last:pb-0"
          >
            {i < tiers.length - 1 && (
              <span
                className="absolute left-[17px] top-10 h-[calc(100%-2.5rem)] w-px bg-gradient-to-b from-gold/50 to-gold/10"
                aria-hidden
              />
            )}
            <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-ivory text-gold-deep dark:bg-noir-soft dark:text-gold">
              <tier.Icon size={15} aria-hidden />
            </span>
            <div className="min-w-0 pt-1">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <p className="label text-[9px] text-gold-deep dark:text-gold">{tier.label}</p>
                <p className="text-[12px] italic opacity-50">{tier.caption}</p>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {tier.notes.map((n) => (
                  <span
                    key={n}
                    className="rounded-full border border-noir/10 bg-ivory-deep/70 px-3 py-1.5 text-[13px] dark:border-ivory/12 dark:bg-noir-line/70"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
