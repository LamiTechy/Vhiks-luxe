"use client";

import type { Product } from "@/lib/types";
import { money } from "@/lib/format";

interface Props {
  product: Product;
  selected: string;
  onSelect: (label: string) => void;
}

export function SizeSelector({ product, selected, onSelect }: Props) {
  return (
    <fieldset>
      <legend className="label text-[9px] opacity-55">Size</legend>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {product.sizes.map((size) => {
          const active = size.label === selected;
          const soldOut = size.stock === 0;
          const low = !soldOut && size.stock <= 3;
          return (
            <button
              key={size.label}
              type="button"
              disabled={soldOut}
              onClick={() => onSelect(size.label)}
              aria-pressed={active}
              className={`relative min-w-[7.5rem] rounded-card border px-4 py-3 text-left transition ${
                active
                  ? "border-gold bg-gold/12 shadow-glow"
                  : "border-noir/12 hover:border-gold/55 dark:border-ivory/15"
              } ${soldOut ? "cursor-not-allowed opacity-40" : ""}`}
            >
              <span className="block text-sm font-semibold">{size.label}</span>
              <span className="mt-0.5 block text-[13px] tabular-nums opacity-70">
                {money(size.price)}
              </span>
              <span
                className={`mt-1 block text-[10px] ${
                  soldOut ? "opacity-70" : low ? "text-burgundy dark:text-rose" : "opacity-45"
                }`}
              >
                {soldOut ? "Sold out" : low ? `Only ${size.stock} left` : "In stock"}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
