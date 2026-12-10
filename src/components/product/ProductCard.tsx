"use client";

import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { useFavourites } from "@/lib/store";
import { money } from "@/lib/format";
import { isLowStock, lowestPrice, totalStock } from "@/lib/search";
import { ProductImage } from "@/components/product/ProductImage";
import type { Product } from "@/lib/types";

interface Props {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: Props) {
  const has = useFavourites((s) => s.slugs.includes(product.slug));
  const toggle = useFavourites((s) => s.toggle);
  const price = lowestPrice(product);
  const soldOut = totalStock(product) === 0;
  const low = isLowStock(product);

  return (
    <div className="group relative">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-card bg-ivory-deep dark:bg-noir-line">
          <ProductImage
            product={product}
            priority={priority}
            sizes="(max-width: 640px) 57vw, (max-width: 1024px) 230px, 252px"
            className="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />

          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-noir/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          {soldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-noir/55 backdrop-blur-[1px]">
              <span className="label rounded-full border border-ivory/40 px-3 py-1.5 text-[9px] text-ivory">
                Sold out
              </span>
            </div>
          )}
          {!soldOut && low && (
            <span className="label absolute left-2.5 top-2.5 rounded-full bg-burgundy px-2.5 py-1 text-[8px] text-ivory">
              Low stock
            </span>
          )}
        </div>

        <div className="mt-3">
          <p className="label text-[8px] text-gold-deep dark:text-gold">{product.line}</p>
          <h3 className="mt-1.5 truncate font-display text-lg leading-tight transition-colors group-hover:text-gold-deep dark:group-hover:text-gold">
            {product.name}
          </h3>

          <div className="mt-1.5 flex items-center justify-between gap-2">
            <p className="text-[13px] font-medium tabular-nums">
              {product.sizes.length > 1 && (
                <span className="mr-1 text-[11px] font-normal opacity-55">from</span>
              )}
              {money(price)}
            </p>
            <span className="flex items-center gap-1 text-[11px] opacity-65">
              <Star size={11} className="fill-gold text-gold" aria-hidden />
              {product.rating.toFixed(1)}
            </span>
          </div>

          {product.tags.length > 0 && (
            <p className="mt-1.5 truncate text-[11px] opacity-45">
              {product.tags.slice(0, 2).join(" · ")}
            </p>
          )}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggle(product.slug)}
        aria-pressed={has}
        aria-label={has ? `Remove ${product.name} from My Scent List` : `Save ${product.name} to My Scent List`}
        className="absolute right-2 top-2 z-20 rounded-full bg-ivory/85 p-2 text-noir shadow-sm backdrop-blur transition hover:scale-110 dark:bg-noir/75 dark:text-ivory"
      >
        <Heart
          size={15}
          className={has ? "fill-burgundy text-burgundy" : "opacity-70"}
          aria-hidden
        />
      </button>
    </div>
  );
}
