"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import {
  FREE_DELIVERY_THRESHOLD,
  PROMOS,
  cartCount,
  cartDiscount,
  cartSubtotal,
  resolveProduct,
  useCart,
} from "@/lib/store";
import { money } from "@/lib/format";
import { ProductImage } from "@/components/product/ProductImage";

export function CartSheet() {
  const open = useCart((s) => s.open);
  const setOpen = useCart((s) => s.setOpen);
  const lines = useCart((s) => s.lines);
  const promo = useCart((s) => s.promo);
  const applyPromo = useCart((s) => s.applyPromo);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const reduce = useReducedMotion();

  const subtotal = cartSubtotal(lines);
  const discount = cartDiscount(lines, promo);
  const total = subtotal - discount;
  const count = cartCount(lines);
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const onPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = code.trim().toUpperCase();
    if (!entered) return;
    if (PROMOS[entered]) {
      applyPromo(entered);
      setCodeError(null);
      setCode("");
    } else {
      setCodeError("That code isn’t recognised.");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-50 bg-noir/45 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <motion.aside
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-sheet bg-ivory text-noir shadow-lift dark:bg-noir-soft dark:text-ivory"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38, mass: 0.9 }}
          >
            <header className="flex items-center justify-between px-5 pb-3 pt-4">
              <div className="flex items-baseline gap-3">
                <h2 className="font-display text-2xl">Your Bag</h2>
                <span className="label text-gold-deep dark:text-gold">
                  {count} {count === 1 ? "item" : "items"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close bag"
                className="rounded-full border border-noir/10 p-2 transition hover:bg-noir/5 dark:border-ivory/15 dark:hover:bg-ivory/10"
              >
                <X size={18} aria-hidden />
              </button>
            </header>

            <div className="hairline-soft mx-5" />

            {count > 0 && (
              <div className="px-5 pt-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="opacity-70">
                    {remaining > 0 ? (
                      <>
                        <strong className="font-semibold text-gold-deep dark:text-gold">
                          {money(remaining)}
                        </strong>{" "}
                        away from free delivery
                      </>
                    ) : (
                      <strong className="text-gold-deep dark:text-gold">
                        Free delivery unlocked
                      </strong>
                    )}
                  </span>
                  <span className="label text-[9px] opacity-50">
                    {money(FREE_DELIVERY_THRESHOLD)} threshold
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-noir/8 dark:bg-ivory/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-soft"
                    initial={false}
                    animate={{ width: `${progress}%` }}
                    transition={{ type: "spring", stiffness: 160, damping: 26 }}
                  />
                </div>
              </div>
            )}

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {lines.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-14 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full hairline-soft">
                    <ShoppingBag size={24} className="text-gold" aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-xl">Your bag is empty</p>
                    <p className="mt-1 text-sm opacity-60">
                      Save the ones that speak to you — they’ll wait here.
                    </p>
                  </div>
                  <Link
                    href="/quiz"
                    onClick={() => setOpen(false)}
                    className="mist rounded-full bg-noir px-6 py-3 text-sm font-medium text-ivory transition hover:opacity-90 dark:bg-gold dark:text-noir"
                  >
                    Find Your Signature Scent
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {lines.map((line) => {
                    const product = resolveProduct(line.slug);
                    const key = `${line.slug}::${line.size}`;
                    return (
                      <li key={key} className="flex gap-4">
                        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-card bg-ivory-deep dark:bg-noir-line">
                          {product && <ProductImage product={product} bare />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate font-display text-lg leading-tight">
                                {line.name}
                              </p>
                              <p className="label mt-1 text-[9px] opacity-50">
                                {line.brand} · {line.size}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => remove(line.slug, line.size)}
                              aria-label={`Remove ${line.name} from bag`}
                              className="rounded-full p-1.5 text-noir/40 transition hover:text-burgundy dark:text-ivory/40"
                            >
                              <Trash2 size={15} aria-hidden />
                            </button>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center gap-1 rounded-full border border-noir/10 px-1 py-0.5 dark:border-ivory/15">
                              <button
                                type="button"
                                onClick={() => setQty(line.slug, line.size, line.qty - 1)}
                                aria-label={`Decrease ${line.name} quantity`}
                                className="rounded-full p-1.5 transition hover:bg-noir/5 dark:hover:bg-ivory/10"
                              >
                                <Minus size={13} aria-hidden />
                              </button>
                              <span className="w-6 text-center text-sm font-medium tabular-nums">
                                {line.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQty(line.slug, line.size, Math.min(10, line.qty + 1))}
                                aria-label={`Increase ${line.name} quantity`}
                                className="rounded-full p-1.5 transition hover:bg-noir/5 dark:hover:bg-ivory/10"
                              >
                                <Plus size={13} aria-hidden />
                              </button>
                            </div>
                            <span className="text-sm font-semibold tabular-nums">
                              {money(line.price * line.qty)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {lines.length > 0 && (
              <footer className="border-t border-noir/8 px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-4 dark:border-ivory/10">
                <form onSubmit={onPromo} className="mb-3 flex gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-full border border-noir/12 px-4 py-2.5 dark:border-ivory/15">
                    <Tag size={14} className="text-gold" aria-hidden />
                    <input
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value);
                        setCodeError(null);
                      }}
                      placeholder="Promo code"
                      aria-label="Promo code"
                      className="w-full bg-transparent text-sm outline-none placeholder:text-noir/40 dark:placeholder:text-ivory/40"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full border border-gold/50 px-4 text-sm font-medium text-gold-deep transition hover:bg-gold/10 dark:text-gold"
                  >
                    Apply
                  </button>
                </form>
                {codeError && (
                  <p className="mb-2 text-xs text-burgundy dark:text-rose">{codeError}</p>
                )}
                {promo && PROMOS[promo] && (
                  <p className="mb-2 flex items-center justify-between text-xs text-gold-deep dark:text-gold">
                    <span>
                      {promo} — {PROMOS[promo].label}
                    </span>
                    <button
                      type="button"
                      onClick={() => applyPromo(null)}
                      className="underline underline-offset-2 opacity-70"
                    >
                      remove
                    </button>
                  </p>
                )}

                <dl className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="opacity-65">Subtotal</dt>
                    <dd className="tabular-nums">{money(subtotal)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-gold-deep dark:text-gold">
                      <dt>Discount</dt>
                      <dd className="tabular-nums">−{money(discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-noir/8 pt-2 text-base dark:border-ivory/10">
                    <dt className="font-display">Total</dt>
                    <dd className="font-semibold tabular-nums">{money(total)}</dd>
                  </div>
                </dl>

                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className="mist mt-4 flex items-center justify-center gap-2 rounded-full bg-noir px-6 py-3.5 text-sm font-semibold tracking-wide text-ivory transition hover:opacity-90 dark:bg-gold dark:text-noir"
                >
                  Checkout
                  <ArrowRight size={16} aria-hidden />
                </Link>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
