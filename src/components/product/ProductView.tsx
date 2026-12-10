"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  ChevronRight,
  Heart,
  MessageCircle,
  RotateCcw,
  Share2,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { PRODUCTS } from "@/lib/catalog";
import { money, formatDate } from "@/lib/format";
import { useCart, useFavourites } from "@/lib/store";
import { waLink } from "@/lib/site";
import type { Product } from "@/lib/types";
import { Gallery } from "./Gallery";
import { ScentPyramid } from "./ScentPyramid";
import { PerformanceMeters } from "./PerformanceMeters";
import { SizeSelector } from "./SizeSelector";
import { NotifyMe } from "./NotifyMe";
import { Carousel } from "@/components/home/Carousel";

function Stars({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(value) ? "fill-gold text-gold" : "text-gold/30"}
          aria-hidden
        />
      ))}
    </span>
  );
}

const GUARANTEES = [
  { icon: ShieldCheck, title: "100% authentic", copy: "Sealed stock, batch codes intact" },
  { icon: RotateCcw, title: "7-day returns", copy: "On unopened bottles" },
  { icon: Truck, title: "Free delivery", copy: "On orders over ₦60,000" },
] as const;

export function ProductView({ product }: { product: Product }) {
  const firstInStock = product.sizes.find((s) => s.stock > 0) ?? product.sizes[0];
  const [size, setSize] = useState(firstInStock.label);
  const [toast, setToast] = useState<string | null>(null);

  const add = useCart((s) => s.add);
  const favHas = useFavourites((s) => s.slugs.includes(product.slug));
  const favToggle = useFavourites((s) => s.toggle);

  const selected = product.sizes.find((s) => s.label === size) ?? product.sizes[0];
  const price = selected.price;

  const pairs = useMemo(
    () =>
      product.layering
        .map((slug) => PRODUCTS.find((p) => p.slug === slug))
        .filter((p): p is Product => Boolean(p)),
    [product.layering]
  );

  const similar = useMemo(
    () =>
      PRODUCTS.filter(
        (p) =>
          p.slug !== product.slug &&
          (p.family === product.family || p.gender === product.gender)
      ).slice(0, 8),
    [product.slug, product.family, product.gender]
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${product.name} · Vhiks Luxe`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setToast("Link copied");
    } catch {
      /* share dismissed */
    }
  };

  const waHref = waLink(
    `Hi Vhiks Luxe! I'd like to order: ${product.name} (${selected.label}). Is it available?`
  );

  const reviews = product.reviews;

  return (
    <div className="pb-44 lg:pb-24">
      {/* breadcrumb */}
      <nav aria-label="Breadcrumb" className="px-6 pt-5 sm:px-10">
        <ol className="flex items-center gap-1.5 text-[12px] opacity-55">
          <li>
            <Link href="/shop" className="hover:text-gold-deep dark:hover:text-gold">
              Shop
            </Link>
          </li>
          <ChevronRight size={12} aria-hidden />
          <li>
            <Link href={`/shop?line=${encodeURIComponent(product.line)}`} className="hover:text-gold-deep dark:hover:text-gold">
              {product.line}
            </Link>
          </li>
          <ChevronRight size={12} aria-hidden />
          <li className="opacity-80">{product.name}</li>
        </ol>
      </nav>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-6 sm:px-10 lg:grid-cols-2 lg:gap-14">
        {/* gallery */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <Gallery product={product} />
        </div>

        {/* details */}
        <div>
          <p className="label text-[9px] text-gold-deep dark:text-gold">
            {product.brand} · {product.line}
          </p>
          <h1 className="mt-2.5 font-display text-4xl leading-tight sm:text-5xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px]">
            <Stars value={product.rating} />
            <span className="opacity-65">
              {product.rating.toFixed(1)} ·{" "}
              <a href="#reviews" className="underline underline-offset-2">
                {product.reviewCount} reviews
              </a>
            </span>
            <span className="rounded-full border border-noir/10 px-2.5 py-1 text-[11px] uppercase tracking-wider opacity-60 dark:border-ivory/15">
              {product.gender}
            </span>
          </div>

          <p className="mt-5 font-display text-3xl tabular-nums">{money(price)}</p>

          <p className="mt-4 max-w-md text-[15px] italic leading-relaxed opacity-75">
            “{product.story}”
          </p>

          <div className="mt-7">
            <SizeSelector product={product} selected={size} onSelect={setSize} />
          </div>

          {selected.stock === 0 && (
            <div className="mt-5">
              <NotifyMe slug={product.slug} size={selected.label} productName={product.name} />
            </div>
          )}

          {/* desktop CTAs */}
          <div className="mt-7 hidden lg:block">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => add(product, selected.label)}
                disabled={selected.stock === 0}
                className="mist flex-1 rounded-full bg-noir px-7 py-4 text-sm font-semibold tracking-wide text-ivory transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-gold dark:text-noir"
              >
                {selected.stock === 0 ? "Sold out" : "Add to Bag"}
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full border border-noir/15 px-6 py-4 text-sm font-medium transition hover:border-gold hover:text-gold-deep dark:border-ivory/20 dark:hover:text-gold"
              >
                <MessageCircle size={16} aria-hidden />
                Order on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => favToggle(product.slug)}
                aria-pressed={favHas}
                aria-label={favHas ? "Remove from My Scent List" : "Save to My Scent List"}
                className="rounded-full border border-noir/15 p-4 transition hover:border-gold dark:border-ivory/20"
              >
                <Heart
                  size={17}
                  className={favHas ? "fill-burgundy text-burgundy" : ""}
                  aria-hidden
                />
              </button>
              <button
                type="button"
                onClick={share}
                aria-label="Share this scent"
                className="rounded-full border border-noir/15 p-4 transition hover:border-gold dark:border-ivory/20"
              >
                <Share2 size={17} aria-hidden />
              </button>
            </div>
          </div>

          {/* guarantees */}
          <div className="mt-8 grid gap-3 border-t border-noir/8 pt-6 dark:border-ivory/10 sm:grid-cols-3">
            {GUARANTEES.map((g) => (
              <div key={g.title} className="flex gap-2.5">
                <g.icon size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                <div>
                  <p className="text-[13px] font-medium">{g.title}</p>
                  <p className="text-[11px] opacity-55">{g.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* body sections */}
      <div className="mx-auto mt-14 max-w-6xl space-y-14 px-6 sm:px-10">
        <ScentPyramid product={product} />

        <PerformanceMeters product={product} />

        <section>
          <h2 className="font-display text-2xl">The story</h2>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed opacity-75">
            {product.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {product.tags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-noir/5 px-3 py-1.5 text-[12px] opacity-70 dark:bg-ivory/10"
              >
                {t}
              </span>
            ))}
          </div>
        </section>

        {pairs.length > 0 && (
          <div className="-mx-6 sm:-mx-10">
            <Carousel title="Pairs well with" products={pairs} />
          </div>
        )}

        <section id="reviews" className="scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-2xl">Reviews</h2>
            <div className="flex items-center gap-3">
              <span className="font-display text-4xl">{product.rating.toFixed(1)}</span>
              <div>
                <Stars value={product.rating} size={15} />
                <p className="text-[12px] opacity-55">{product.reviewCount} reviews</p>
              </div>
            </div>
          </div>

          {reviews.length === 0 ? (
            <p className="mt-6 rounded-card border border-dashed border-noir/15 px-5 py-8 text-center text-sm opacity-55 dark:border-ivory/15">
              No reviews yet — yours could be the first impression.
            </p>
          ) : (
            <ul className="mt-6 space-y-5">
              {reviews.map((r) => (
                <li
                  key={r.id}
                  className="rounded-card border border-noir/8 bg-ivory-deep/40 p-5 dark:border-ivory/10 dark:bg-noir-soft"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/20 font-display text-lg text-gold-deep dark:text-gold">
                        {r.author.charAt(0)}
                      </span>
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-medium">
                          {r.author}
                          {r.verified && (
                            <span className="flex items-center gap-1 text-[11px] font-normal text-gold-deep dark:text-gold">
                              <BadgeCheck size={13} aria-hidden />
                              Verified
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] opacity-50">{formatDate(r.date)}</p>
                      </div>
                    </div>
                    <Stars value={r.rating} size={12} />
                  </div>
                  <p className="mt-3 font-display text-lg">{r.title}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed opacity-75">{r.body}</p>
                  {r.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.photo}
                      alt={`Photo from ${r.author}`}
                      className="mt-3 h-40 w-40 rounded-card object-cover"
                      loading="lazy"
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {similar.length > 0 && (
          <div className="-mx-6 sm:-mx-10">
            <Carousel title="More like this" products={similar} href="/shop" />
          </div>
        )}
      </div>

      {/* mobile sticky action bar */}
      <div className="fixed inset-x-0 z-30 bottom-[calc(max(env(safe-area-inset-bottom),10px)+60px)] px-3 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2 rounded-full border border-gold/35 bg-ivory px-3 py-2 shadow-lift dark:bg-noir">
          <div className="min-w-0 flex-1 pl-2">
            <p className="truncate text-[13px] font-semibold tabular-nums">{money(price)}</p>
            <p className="truncate text-[10px] opacity-55">
              {selected.label} · {selected.stock === 0 ? "sold out" : `in stock`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => favToggle(product.slug)}
            aria-pressed={favHas}
            aria-label={favHas ? "Remove from My Scent List" : "Save to My Scent List"}
            className="rounded-full border border-noir/12 p-2.5 dark:border-ivory/15"
          >
            <Heart
              size={16}
              className={favHas ? "fill-burgundy text-burgundy" : ""}
              aria-hidden
            />
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Order on WhatsApp"
            className="rounded-full border border-noir/12 p-2.5 dark:border-ivory/15"
          >
            <MessageCircle size={16} aria-hidden />
          </a>
          <button
            type="button"
            onClick={() => add(product, selected.label)}
            disabled={selected.stock === 0}
            className="mist shrink-0 rounded-full bg-noir px-5 py-2.5 text-[13px] font-semibold text-ivory disabled:opacity-40 dark:bg-gold dark:text-noir"
          >
            {selected.stock === 0 ? "Sold out" : "Add to Bag"}
          </button>
        </div>
      </div>

      {/* share toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed inset-x-0 bottom-40 z-50 mx-auto w-fit rounded-full bg-noir px-5 py-2.5 text-[13px] text-ivory shadow-lift lg:bottom-28"
          role="status"
        >
          {toast}
        </motion.div>
      )}
    </div>
  );
}
