"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine, Product } from "@/lib/types";
import { PRODUCTS } from "@/lib/catalog";
import { PROMOS, FREE_DELIVERY_THRESHOLD } from "@/lib/promos";

export { PROMOS, FREE_DELIVERY_THRESHOLD };

export interface CartEntry extends CartLine {
  name: string;
  brand: string;
  price: number;
  accent: string;
}

interface CartState {
  lines: CartEntry[];
  open: boolean;
  promo: string | null;
  add: (product: Product, size: string, qty?: number) => void;
  remove: (slug: string, size: string) => void;
  setQty: (slug: string, size: string, qty: number) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
  applyPromo: (code: string | null) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      open: false,
      promo: null,
      add: (product, size, qty = 1) => {
        const found = product.sizes.find((s) => s.label === size);
        if (!found) return;
        const lines = [...get().lines];
        const idx = lines.findIndex((l) => l.slug === product.slug && l.size === size);
        if (idx >= 0) {
          lines[idx] = { ...lines[idx], qty: Math.min(lines[idx].qty + qty, 10) };
        } else {
          lines.push({
            slug: product.slug,
            size,
            qty,
            name: product.name,
            brand: product.brand,
            price: found.price,
            accent: product.accent,
          });
        }
        set({ lines, open: true });
      },
      remove: (slug, size) =>
        set({ lines: get().lines.filter((l) => !(l.slug === slug && l.size === size)) }),
      setQty: (slug, size, qty) =>
        set({
          lines:
            qty <= 0
              ? get().lines.filter((l) => !(l.slug === slug && l.size === size))
              : get().lines.map((l) =>
                  l.slug === slug && l.size === size ? { ...l, qty } : l
                ),
        }),
      clear: () => set({ lines: [], promo: null }),
      setOpen: (open) => set({ open }),
      applyPromo: (code) => set({ promo: code }),
    }),
    { name: "vhiks-bag", partialize: (s) => ({ lines: s.lines, promo: s.promo }) }
  )
);

export function cartSubtotal(lines: CartEntry[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.qty, 0);
}

export function cartDiscount(lines: CartEntry[], promo: string | null): number {
  if (!promo || !PROMOS[promo]) return 0;
  return Math.round(cartSubtotal(lines) * (PROMOS[promo].percent / 100));
}

export function cartCount(lines: CartEntry[]): number {
  return lines.reduce((sum, l) => sum + l.qty, 0);
}

export function resolveProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

interface FavouritesState {
  slugs: string[];
  toggle: (slug: string) => void;
  has: (slug: string) => boolean;
  clear: () => void;
}

export const useFavourites = create<FavouritesState>()(
  persist(
    (set, get) => ({
      slugs: [],
      toggle: (slug) =>
        set({
          slugs: get().slugs.includes(slug)
            ? get().slugs.filter((s) => s !== slug)
            : [slug, ...get().slugs],
        }),
      has: (slug) => get().slugs.includes(slug),
      clear: () => set({ slugs: [] }),
    }),
    { name: "vhiks-scent-list" }
  )
);

interface UiState {
  theme: "light" | "night";
  toggleTheme: () => void;
}

export const useUi = create<UiState>()(
  persist(
    (set, get) => ({
      theme: "light",
      toggleTheme: () => set({ theme: get().theme === "light" ? "night" : "light" }),
    }),
    { name: "vhiks-theme" }
  )
);
