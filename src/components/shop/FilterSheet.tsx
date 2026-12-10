"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog";
import {
  FAMILY_LABELS,
  GENDER_LABELS,
  INTENSITY_LABELS,
  OCCASION_LABELS,
  filterProducts,
  uniqueLines,
  uniqueNotes,
  uniqueSizes,
} from "@/lib/search";
import type { ShopFilters } from "@/lib/search";
import type { Gender, Intensity, Occasion, ScentFamily } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  filters: ShopFilters;
  onChange: (next: ShopFilters) => void;
}

function toggle<T extends string>(arr: T[] | undefined, v: T): T[] | undefined {
  const cur = arr ?? [];
  const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
  return next.length ? next : undefined;
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-noir/8 py-5 dark:border-ivory/10">
      <p className="label text-[9px] opacity-55">{label}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-2 text-[13px] transition ${
        active
          ? "border-gold bg-gold font-medium text-noir"
          : "border-noir/15 text-noir/75 hover:border-gold/60 dark:border-ivory/15 dark:text-ivory/75"
      }`}
    >
      {children}
    </button>
  );
}

export function FilterSheet({ open, onClose, filters, onChange }: Props) {
  const reduce = useReducedMotion();
  const notes = uniqueNotes(PRODUCTS);
  const sizes = uniqueSizes(PRODUCTS);
  const lines = uniqueLines(PRODUCTS);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const count = filterProducts(PRODUCTS, filters).length;

  const clearAll = () =>
    onChange({
      q: filters.q,
      minPrice: null,
      maxPrice: null,
      inStock: false,
      collection: null,
    });

  const setPrice = (key: "minPrice" | "maxPrice", raw: string) => {
    const n = raw === "" ? null : Math.max(0, Number(raw));
    onChange({ ...filters, [key]: Number.isFinite(n as number) ? n : null });
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-noir/45 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-sheet bg-ivory text-noir shadow-lift dark:bg-noir-soft dark:text-ivory"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <header className="flex items-center justify-between px-5 pb-3 pt-4">
              <h2 className="font-display text-2xl">Filters</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close filters"
                className="rounded-full border border-noir/10 p-2 transition hover:bg-noir/5 dark:border-ivory/15 dark:hover:bg-ivory/10"
              >
                <X size={18} aria-hidden />
              </button>
            </header>
            <div className="hairline-soft mx-5" />

            <div className="min-h-0 flex-1 overflow-y-auto px-5">
              <Group label="For">
                {(Object.keys(GENDER_LABELS) as Gender[]).map((g) => (
                  <Chip
                    key={g}
                    active={filters.gender?.includes(g) ?? false}
                    onClick={() => onChange({ ...filters, gender: toggle(filters.gender, g) })}
                  >
                    {GENDER_LABELS[g]}
                  </Chip>
                ))}
              </Group>

              <Group label="Scent family">
                {(Object.keys(FAMILY_LABELS) as ScentFamily[]).map((f) => (
                  <Chip
                    key={f}
                    active={filters.family?.includes(f) ?? false}
                    onClick={() => onChange({ ...filters, family: toggle(filters.family, f) })}
                  >
                    {FAMILY_LABELS[f]}
                  </Chip>
                ))}
              </Group>

              <Group label="Occasion">
                {(Object.keys(OCCASION_LABELS) as Occasion[]).map((o) => (
                  <Chip
                    key={o}
                    active={filters.occasion?.includes(o) ?? false}
                    onClick={() =>
                      onChange({ ...filters, occasion: toggle(filters.occasion, o) })
                    }
                  >
                    {OCCASION_LABELS[o]}
                  </Chip>
                ))}
              </Group>

              <Group label="Longevity">
                {(Object.keys(INTENSITY_LABELS) as Intensity[]).map((i) => (
                  <Chip
                    key={i}
                    active={filters.longevity?.includes(i) ?? false}
                    onClick={() =>
                      onChange({ ...filters, longevity: toggle(filters.longevity, i) })
                    }
                  >
                    {INTENSITY_LABELS[i]}
                  </Chip>
                ))}
              </Group>

              <Group label="Projection">
                {(Object.keys(INTENSITY_LABELS) as Intensity[]).map((i) => (
                  <Chip
                    key={i}
                    active={filters.projection?.includes(i) ?? false}
                    onClick={() =>
                      onChange({ ...filters, projection: toggle(filters.projection, i) })
                    }
                  >
                    {INTENSITY_LABELS[i]}
                  </Chip>
                ))}
              </Group>

              <Group label="Size">
                {sizes.map((s) => (
                  <Chip
                    key={s}
                    active={filters.size?.includes(s) ?? false}
                    onClick={() => onChange({ ...filters, size: toggle(filters.size, s) })}
                  >
                    {s}
                  </Chip>
                ))}
              </Group>

              <Group label="Line">
                {lines.map((l) => (
                  <Chip
                    key={l.value}
                    active={filters.line?.includes(l.value) ?? false}
                    onClick={() =>
                      onChange({ ...filters, line: toggle(filters.line, l.value) })
                    }
                  >
                    {l.label}
                  </Chip>
                ))}
              </Group>

              <Group label="Notes">
                {notes.map((n) => (
                  <Chip
                    key={n}
                    active={filters.note?.includes(n) ?? false}
                    onClick={() => onChange({ ...filters, note: toggle(filters.note, n) })}
                  >
                    {n}
                  </Chip>
                ))}
              </Group>

              <div className="border-b border-noir/8 py-5 dark:border-ivory/10">
                <p className="label text-[9px] opacity-55">Price (from)</p>
                <div className="mt-3 flex items-center gap-3">
                  <label className="flex flex-1 items-center gap-2 rounded-full border border-noir/15 px-4 py-2.5 dark:border-ivory/15">
                    <span className="text-sm opacity-50">₦</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1000}
                      value={filters.minPrice ?? ""}
                      onChange={(e) => setPrice("minPrice", e.target.value)}
                      placeholder="Min"
                      aria-label="Minimum price"
                      className="w-full bg-transparent text-sm outline-none placeholder:text-noir/40 dark:placeholder:text-ivory/40"
                    />
                  </label>
                  <span className="opacity-30">—</span>
                  <label className="flex flex-1 items-center gap-2 rounded-full border border-noir/15 px-4 py-2.5 dark:border-ivory/15">
                    <span className="text-sm opacity-50">₦</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1000}
                      value={filters.maxPrice ?? ""}
                      onChange={(e) => setPrice("maxPrice", e.target.value)}
                      placeholder="Max"
                      aria-label="Maximum price"
                      className="w-full bg-transparent text-sm outline-none placeholder:text-noir/40 dark:placeholder:text-ivory/40"
                    />
                  </label>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Chip
                    active={filters.maxPrice === 30000 && filters.minPrice == null}
                    onClick={() =>
                      onChange({
                        ...filters,
                        minPrice: null,
                        maxPrice: filters.maxPrice === 30000 ? null : 30000,
                      })
                    }
                  >
                    Under ₦30,000
                  </Chip>
                  <Chip
                    active={filters.inStock ?? false}
                    onClick={() => onChange({ ...filters, inStock: !filters.inStock })}
                  >
                    In stock only
                  </Chip>
                </div>
              </div>
            </div>

            <footer className="flex gap-3 border-t border-noir/8 px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-4 dark:border-ivory/10">
              <button
                type="button"
                onClick={clearAll}
                className="rounded-full border border-noir/15 px-5 py-3.5 text-sm font-medium transition hover:border-noir/35 dark:border-ivory/20"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mist flex-1 rounded-full bg-noir px-6 py-3.5 text-sm font-semibold text-ivory transition hover:opacity-90 dark:bg-gold dark:text-noir"
              >
                Show {count} {count === 1 ? "scent" : "scents"}
              </button>
            </footer>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
