"use client";

import { motion } from "framer-motion";
import { Moon, Sun, Sunrise } from "lucide-react";
import type { Intensity, Product, Season } from "@/lib/types";
import { INTENSITY_LABELS } from "@/lib/search";

const LEVEL: Record<Intensity, number> = { light: 1, moderate: 2, strong: 3 };

const SEASON_META: Record<Season, { label: string; Icon: typeof Sun }> = {
  day: { label: "Daytime", Icon: Sunrise },
  night: { label: "After dark", Icon: Moon },
  all: { label: "Any hour", Icon: Sun },
};

function Meter({ label, value }: { label: string; value: Intensity }) {
  const level = LEVEL[value];
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="label text-[9px] opacity-55">{label}</span>
        <span className="text-[13px] font-medium">{INTENSITY_LABELS[value]}</span>
      </div>
      <div className="mt-2 flex gap-1.5" role="img" aria-label={`${label}: ${INTENSITY_LABELS[value]}`}>
        {[1, 2, 3].map((seg) => (
          <motion.span
            key={seg}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 * seg, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "left" }}
            className={`h-1.5 flex-1 rounded-full ${
              seg <= level ? "bg-gradient-to-r from-gold-deep to-gold" : "bg-noir/10 dark:bg-ivory/12"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function PerformanceMeters({ product }: { product: Product }) {
  const season = SEASON_META[product.season];
  const SeasonIcon = season.Icon;

  return (
    <section aria-label="Performance" className="rounded-card border border-noir/8 bg-ivory-deep/50 p-5 dark:border-ivory/10 dark:bg-noir-soft">
      <div className="grid gap-5 sm:grid-cols-2">
        <Meter label="Longevity" value={product.longevity} />
        <Meter label="Projection" value={product.projection} />
      </div>
      <div className="mt-5 flex items-center gap-2.5 border-t border-noir/8 pt-4 dark:border-ivory/10">
        <SeasonIcon size={16} className="text-gold" aria-hidden />
        <span className="label text-[9px] opacity-55">Best worn</span>
        <span className="text-[13px] font-medium">{season.label}</span>
        <span className="ml-auto flex gap-1.5">
          {product.occasions.slice(0, 3).map((o) => (
            <span
              key={o}
              className="rounded-full border border-gold/35 px-2.5 py-1 text-[11px] text-gold-deep dark:text-gold"
            >
              {o}
            </span>
          ))}
        </span>
      </div>
    </section>
  );
}
