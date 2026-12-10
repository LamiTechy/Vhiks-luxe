"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog";
import { ProductImage } from "@/components/product/ProductImage";

const featured = PRODUCTS.find((p) => p.featured) ?? PRODUCTS[0];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bottleY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const bottleScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.06]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -40]);
  const copyFade = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);

  return (
    <section
      ref={ref}
      className="relative min-h-[92dvh] overflow-hidden bg-noir text-ivory"
      aria-label="Introduction"
    >
      <div className="grain absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(201,169,106,0.20),transparent_58%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-noir to-transparent"
        aria-hidden
      />

      {/* featured bottle */}
      <motion.div
        style={{ y: bottleY, scale: bottleScale }}
        className="absolute inset-y-0 right-0 w-[68%] sm:w-[54%] lg:w-[46%]"
        aria-hidden
      >
        <motion.div
          className="h-full w-full"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0.2 : 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative h-full w-full">
            <ProductImage product={featured} priority sizes="(max-width: 640px) 68vw, (max-width: 1024px) 54vw, 46vw" />
            <div className="absolute inset-0 bg-gradient-to-r from-noir via-noir/45 to-transparent sm:via-noir/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-noir/85 via-transparent to-noir/30" />
          </div>
        </motion.div>
      </motion.div>

      {/* copy */}
      <motion.div
        style={{ y: copyY, opacity: copyFade }}
        className="relative flex min-h-[92dvh] flex-col justify-end px-6 pb-28 pt-24 sm:px-10 lg:justify-center lg:pb-32"
      >
        <div className="max-w-xl">
          <motion.p
            className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-gold"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Vhiks Luxe · Lagos
          </motion.p>

          <motion.h1
            className="mt-5 font-display text-[13vw] leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            Leave a{" "}
            <span className="gold-text italic">lasting</span>
            <br />
            impression.
          </motion.h1>

          <motion.p
            className="mt-5 max-w-md text-[15px] leading-relaxed text-ivory/70"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            Original, sealed perfumes composed for the rooms you walk into last —
            signature blends, oud and discovery sets, delivered across Nigeria.
          </motion.p>

          <motion.div
            className="mt-8 flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              href="/shop"
              className="mist inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold tracking-wide text-noir transition hover:bg-gold-soft"
            >
              Shop the collection
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link
              href="/quiz"
              className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-7 py-3.5 text-sm font-medium text-ivory/85 transition hover:border-gold hover:text-gold"
            >
              <Sparkles size={15} aria-hidden />
              Find Your Signature Scent
            </Link>
          </motion.div>

          <motion.p
            className="label mt-8 text-[9px] text-ivory/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.9 }}
          >
            Free delivery over ₦60,000 · Authenticity guaranteed
          </motion.p>
        </div>
      </motion.div>
    </section>
  );
}
