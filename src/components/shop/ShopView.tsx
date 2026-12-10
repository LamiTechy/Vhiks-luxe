"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog";
import {
  GENDER_LABELS,
  FAMILY_LABELS,
  OCCASION_LABELS,
  SORT_LABELS,
  applyShop,
  countActiveFilters,
} from "@/lib/search";
import type { ShopFilters, SortKey } from "@/lib/search";
import type { CollectionKey, Gender, Occasion, ScentFamily } from "@/lib/types";
import { ProductCard } from "@/components/product/ProductCard";
import { FilterSheet } from "./FilterSheet";

const PAGE = 12;

function list(sp: URLSearchParams, key: string): string[] | undefined {
  const v = sp.get(key);
  if (!v) return undefined;
  const items = v.split(",").filter(Boolean);
  return items.length ? items : undefined;
}

function fromParams(sp: URLSearchParams): ShopFilters {
  const min = sp.get("minPrice");
  const max = sp.get("maxPrice");
  return {
    q: sp.get("q") ?? undefined,
    gender: list(sp, "gender") as Gender[] | undefined,
    family: list(sp, "family") as ScentFamily[] | undefined,
    occasion: list(sp, "occasion") as Occasion[] | undefined,
    note: list(sp, "note"),
    longevity: list(sp, "longevity") as ShopFilters["longevity"],
    projection: list(sp, "projection") as ShopFilters["projection"],
    size: list(sp, "size"),
    line: list(sp, "line"),
    minPrice: min != null && min !== "" ? Number(min) : null,
    maxPrice: max != null && max !== "" ? Number(max) : null,
    inStock: sp.get("inStock") === "1",
    collection: (sp.get("collection") as CollectionKey | null) ?? null,
  };
}

/**
 * Remounts the shop whenever the query string changes, so URL params
 * (home carousels, gift-finder links) always seed fresh filter state.
 */
export function ShopShell() {
  const sp = useSearchParams();
  return <ShopView key={sp.toString()} />;
}

export function ShopView() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const spKey = sp.toString();

  const [filters, setFilters] = useState<ShopFilters>(() => fromParams(new URLSearchParams(spKey)));
  const [term, setTerm] = useState(() => new URLSearchParams(spKey).get("q") ?? "");
  const [sort, setSort] = useState<SortKey>("featured");
  const [visible, setVisible] = useState(PAGE);
  const [sheet, setSheet] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  // debounced search
  useEffect(() => {
    const t = window.setTimeout(() => {
      const q = term.trim() || undefined;
      setFilters((prev) => (prev.q === q ? prev : { ...prev, q }));
      setVisible(PAGE);
    }, 250);
    return () => window.clearTimeout(t);
  }, [term]);

  const results = useMemo(() => applyShop(PRODUCTS, filters, sort), [filters, sort]);
  const shown = results.slice(0, visible);
  const active = countActiveFilters(filters);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || visible >= results.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible((v) => Math.min(v + PAGE, results.length));
        }
      },
      { rootMargin: "500px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible, results.length]);

  const clearAll = () => {
    setTerm("");
    setFilters({ minPrice: null, maxPrice: null });
    setVisible(PAGE);
    router.replace(pathname);
  };

  type ChipDef = { key: string; label: string; remove: () => void };
  const chips: ChipDef[] = [];
  const drop = (patch: Partial<ShopFilters>) => {
    setVisible(PAGE);
    setFilters((f) => ({ ...f, ...patch }));
  };

  if (filters.q) {
    chips.push({
      key: "q",
      label: `“${filters.q}”`,
      remove: () => {
        setTerm("");
        drop({ q: undefined });
      },
    });
  }
  for (const g of filters.gender ?? []) {
    chips.push({
      key: `g-${g}`,
      label: GENDER_LABELS[g],
      remove: () =>
        drop({ gender: filters.gender?.filter((x) => x !== g) }),
    });
  }
  for (const f of filters.family ?? []) {
    chips.push({
      key: `f-${f}`,
      label: FAMILY_LABELS[f],
      remove: () => drop({ family: filters.family?.filter((x) => x !== f) }),
    });
  }
  for (const o of filters.occasion ?? []) {
    chips.push({
      key: `o-${o}`,
      label: OCCASION_LABELS[o],
      remove: () => drop({ occasion: filters.occasion?.filter((x) => x !== o) }),
    });
  }
  for (const n of filters.note ?? []) {
    chips.push({
      key: `n-${n}`,
      label: n,
      remove: () => drop({ note: filters.note?.filter((x) => x !== n) }),
    });
  }
  for (const l of filters.line ?? []) {
    chips.push({
      key: `l-${l}`,
      label: l,
      remove: () => drop({ line: filters.line?.filter((x) => x !== l) }),
    });
  }
  for (const s of filters.size ?? []) {
    chips.push({
      key: `s-${s}`,
      label: s,
      remove: () => drop({ size: filters.size?.filter((x) => x !== s) }),
    });
  }
  for (const i of filters.longevity ?? []) {
    chips.push({
      key: `lo-${i}`,
      label: `Longevity: ${i}`,
      remove: () => drop({ longevity: filters.longevity?.filter((x) => x !== i) }),
    });
  }
  for (const i of filters.projection ?? []) {
    chips.push({
      key: `pr-${i}`,
      label: `Projection: ${i}`,
      remove: () => drop({ projection: filters.projection?.filter((x) => x !== i) }),
    });
  }
  if (filters.collection) {
    const c = filters.collection;
    chips.push({
      key: "c",
      label: c === "new" ? "New arrivals" : c === "gift-sets" ? "Gift sets" : c,
      remove: () => drop({ collection: null }),
    });
  }
  if (filters.minPrice != null || filters.maxPrice != null) {
    chips.push({
      key: "price",
      label:
        filters.maxPrice != null && filters.minPrice == null
          ? `Under ₦${filters.maxPrice.toLocaleString("en-NG")}`
          : filters.minPrice != null && filters.maxPrice != null
            ? `₦${filters.minPrice.toLocaleString("en-NG")} – ₦${filters.maxPrice.toLocaleString("en-NG")}`
            : `From ₦${(filters.minPrice ?? 0).toLocaleString("en-NG")}`,
      remove: () => drop({ minPrice: null, maxPrice: null }),
    });
  }
  if (filters.inStock) {
    chips.push({
      key: "stock",
      label: "In stock",
      remove: () => drop({ inStock: false }),
    });
  }

  return (
    <div className="pb-24">
      <header className="px-6 pb-1 pt-6 sm:px-10">
        <p className="label text-[10px] text-gold-deep dark:text-gold">Catalogue</p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-4xl sm:text-5xl">Shop all scents</h1>
          <p className="text-sm opacity-60">
            {results.length} {results.length === 1 ? "scent" : "scents"}
          </p>
        </div>
      </header>

      <div className="sticky top-0 z-30 glass border-b border-noir/8 dark:border-ivory/10">
        <div className="px-6 pb-3 pt-3 sm:px-10">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 opacity-45"
                aria-hidden
              />
              <input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search scents, notes, moods…"
                aria-label="Search scents"
                className="w-full rounded-full border border-noir/12 bg-ivory-soft/80 py-3 pl-11 pr-10 text-sm outline-none transition placeholder:text-noir/40 focus:border-gold/60 dark:border-ivory/15 dark:bg-noir/50 dark:placeholder:text-ivory/40"
              />
              {term && (
                <button
                  type="button"
                  onClick={() => setTerm("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 opacity-50 transition hover:opacity-100"
                >
                  <X size={14} aria-hidden />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <label className="relative flex-1 sm:flex-none">
                <span className="sr-only">Sort by</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as SortKey);
                    setVisible(PAGE);
                  }}
                  className="w-full appearance-none rounded-full border border-noir/12 bg-ivory-soft/80 py-3 pl-4 pr-9 text-[13px] outline-none transition focus:border-gold/60 dark:border-ivory/15 dark:bg-noir/50 sm:w-auto"
                >
                  {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                    <option key={k} value={k}>
                      {SORT_LABELS[k]}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 opacity-55"
                  aria-hidden
                />
              </label>

              <button
                type="button"
                onClick={() => setSheet(true)}
                className="relative flex flex-1 items-center justify-center gap-2 rounded-full border border-noir/12 bg-ivory-soft/80 px-5 py-3 text-[13px] transition hover:border-gold/60 dark:border-ivory/15 dark:bg-noir/50 sm:flex-none"
              >
                <SlidersHorizontal size={15} aria-hidden />
                Filters
                {active > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-noir">
                    {active}
                  </span>
                )}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {chips.length > 0 && (
              <motion.div
                key="chips"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
                  {chips.map((c) => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={c.remove}
                      className="flex shrink-0 items-center gap-1.5 rounded-full border border-gold/45 bg-gold/10 px-3 py-1.5 text-[12px] text-gold-deep transition hover:bg-gold/20 dark:text-gold"
                    >
                      {c.label}
                      <X size={12} aria-hidden />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={clearAll}
                    className="shrink-0 px-2 py-1.5 text-[12px] opacity-55 underline underline-offset-2"
                  >
                    Clear all
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="px-6 pt-7 sm:px-10">
        {results.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
            <p className="font-display text-2xl">Nothing matches — yet</p>
            <p className="text-sm opacity-60">
              Loosen a filter or two. The right scent is in here somewhere.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={clearAll}
                className="rounded-full border border-noir/15 px-6 py-3 text-sm font-medium transition hover:border-gold dark:border-ivory/20"
              >
                Clear filters
              </button>
              <a
                href="/quiz"
                className="mist rounded-full bg-noir px-6 py-3 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
              >
                Find Your Signature Scent
              </a>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
              {shown.map((p, i) => (
                <ProductCard key={p.slug} product={p} priority={i < 4} />
              ))}
            </div>

            {visible < results.length && (
              <div ref={sentinel} className="py-10 text-center">
                <span className="label text-[9px] opacity-45">Pouring more…</span>
              </div>
            )}

            {visible >= results.length && results.length > PAGE && (
              <p className="py-10 text-center text-sm opacity-45">
                You’ve seen all {results.length} scents.
              </p>
            )}
          </>
        )}
      </div>

      <FilterSheet
        open={sheet}
        onClose={() => setSheet(false)}
        filters={filters}
        onChange={(next) => {
          setFilters(next);
          setVisible(PAGE);
        }}
      />
    </div>
  );
}
