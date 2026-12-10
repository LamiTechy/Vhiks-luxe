"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/lib/types";

interface Props {
  title: string;
  subtitle?: string;
  href?: string;
  hrefLabel?: string;
  products: Product[];
}

export function Carousel({ title, subtitle, href, hrefLabel = "View all", products }: Props) {
  if (products.length === 0) return null;

  return (
    <section className="py-7">
      <div className="flex items-end justify-between gap-4 px-6 sm:px-10">
        <div className="min-w-0">
          <motion.h2
            className="font-display text-2xl leading-tight sm:text-3xl"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {title}
          </motion.h2>
          {subtitle && (
            <p className="label mt-2 text-[9px] opacity-50">{subtitle}</p>
          )}
        </div>
        {href && (
          <Link
            href={href}
            className="shrink-0 text-sm text-gold-deep underline-offset-4 transition hover:underline dark:text-gold"
          >
            {hrefLabel} →
          </Link>
        )}
      </div>

      <div className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-3 sm:px-10">
        {products.map((p, i) => (
          <motion.div
            key={p.slug}
            className="w-[57%] shrink-0 snap-start sm:w-[230px] lg:w-[252px]"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px -40px" }}
            transition={{
              duration: 0.5,
              delay: Math.min(i * 0.05, 0.3),
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <ProductCard product={p} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
