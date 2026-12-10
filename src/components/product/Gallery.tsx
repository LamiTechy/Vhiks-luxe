"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, ZoomIn } from "lucide-react";
import { ProductImage } from "@/components/product/ProductImage";
import type { Product } from "@/lib/types";

interface Props {
  product: Product;
}

export function Gallery({ product }: Props) {
  const [zoom, setZoom] = useState(false);
  const reduce = useReducedMotion();

  return (
    <>
      <div className="relative aspect-[4/5] overflow-hidden rounded-sheet bg-ivory-deep dark:bg-noir-line lg:aspect-[4/4.4]">
        <ProductImage product={product} priority />
        <button
          type="button"
          onClick={() => setZoom(true)}
          aria-label="Zoom the bottle"
          className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-full bg-ivory/85 px-3.5 py-2 text-[12px] font-medium text-noir shadow-sm backdrop-blur transition hover:bg-ivory dark:bg-noir/75 dark:text-ivory"
        >
          <ZoomIn size={14} aria-hidden />
          Zoom
        </button>
      </div>

      <AnimatePresence>
        {zoom && (
          <motion.div
            className="fixed inset-0 z-[60] flex cursor-zoom-out items-center justify-center bg-noir/95 p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.25 }}
            onClick={() => setZoom(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} enlarged`}
          >
            <motion.div
              className="aspect-[4/5] w-full max-w-2xl overflow-hidden rounded-sheet"
              initial={{ scale: reduce ? 1 : 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: reduce ? 1 : 0.95 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            >
              <ProductImage product={product} />
            </motion.div>
            <button
              type="button"
              onClick={() => setZoom(false)}
              aria-label="Close zoom"
              className="absolute right-5 top-5 rounded-full border border-ivory/25 p-2.5 text-ivory transition hover:bg-ivory/10"
            >
              <X size={18} aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
