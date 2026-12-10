import type {
  CollectionKey,
  Gender,
  Intensity,
  Occasion,
  Product,
  ScentFamily,
} from "./types";

export type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "newest";

export const GENDER_LABELS: Record<Gender, string> = {
  him: "For Him",
  her: "For Her",
  unisex: "Unisex",
};

export const FAMILY_LABELS: Record<ScentFamily, string> = {
  floral: "Floral",
  woody: "Woody",
  oriental: "Oriental",
  fresh: "Fresh",
  gourmand: "Gourmand",
  aquatic: "Aquatic",
  oud: "Oud",
};

export const OCCASION_LABELS: Record<Occasion, string> = {
  daily: "Daily",
  office: "Office",
  date: "Date night",
  night: "Evening",
  wedding: "Wedding",
  owambe: "Owambe",
  gifting: "Gifting",
};

export const INTENSITY_LABELS: Record<Intensity, string> = {
  light: "Light",
  moderate: "Moderate",
  strong: "Strong",
};

export const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  rating: "Top rated",
  newest: "Newest",
};

export interface ShopFilters {
  q?: string;
  gender?: Gender[];
  family?: ScentFamily[];
  occasion?: Occasion[];
  note?: string[];
  longevity?: Intensity[];
  projection?: Intensity[];
  size?: string[];
  line?: string[];
  minPrice?: number | null;
  maxPrice?: number | null;
  inStock?: boolean;
  collection?: CollectionKey | null;
}

export function lowestPrice(p: Product): number {
  return p.sizes.reduce((min, s) => Math.min(min, s.price), Infinity);
}

export function highestPrice(p: Product): number {
  return p.sizes.reduce((max, s) => Math.max(max, s.price), 0);
}

export function totalStock(p: Product): number {
  return p.sizes.reduce((sum, s) => sum + s.stock, 0);
}

export function isLowStock(p: Product): boolean {
  const inStock = p.sizes.filter((s) => s.stock > 0);
  if (inStock.length === 0) return false;
  return inStock.some((s) => s.stock <= 2) || totalStock(p) <= 5;
}

export function inStock(p: Product): boolean {
  return totalStock(p) > 0;
}

function haystack(p: Product): string {
  return [
    p.name,
    p.brand,
    p.line,
    p.gender,
    p.family,
    ...p.tags,
    ...p.occasions,
    ...p.notes.top,
    ...p.notes.heart,
    ...p.notes.base,
    p.story,
    p.description,
  ]
    .join(" ")
    .toLowerCase();
}

export function matchesQuery(p: Product, q: string): boolean {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  if (haystack(p).includes(needle)) return true;
  // multi-word: every word must appear somewhere
  const words = needle.split(/\s+/).filter(Boolean);
  if (words.length > 1) {
    const hay = haystack(p);
    return words.every((w) => hay.includes(w));
  }
  return false;
}

export function filterProducts(products: Product[], f: ShopFilters): Product[] {
  return products.filter((p) => {
    if (f.q && !matchesQuery(p, f.q)) return false;

    if (f.gender?.length && !f.gender.includes(p.gender)) return false;
    if (f.family?.length && !f.family.includes(p.family)) return false;
    if (f.occasion?.length && !f.occasion.some((o) => p.occasions.includes(o))) {
      return false;
    }
    if (f.longevity?.length && !f.longevity.includes(p.longevity)) return false;
    if (f.projection?.length && !f.projection.includes(p.projection)) return false;

    if (f.note?.length) {
      const notes = [...p.notes.top, ...p.notes.heart, ...p.notes.base].map((n) =>
        n.toLowerCase()
      );
      const hit = f.note.some((sel) =>
        notes.some((n) => n.includes(sel.toLowerCase()))
      );
      if (!hit) return false;
    }

    if (f.size?.length && !f.size.some((s) => p.sizes.some((z) => z.label === s))) {
      return false;
    }

    if (f.line?.length) {
      const hit = f.line.some((l) => p.line === l || p.brand === l);
      if (!hit) return false;
    }

    if (f.collection && !p.collections.includes(f.collection)) return false;

    if (f.inStock && !inStock(p)) return false;

    const low = lowestPrice(p);
    if (f.minPrice != null && low < f.minPrice) return false;
    if (f.maxPrice != null && low > f.maxPrice) return false;

    return true;
  });
}

export function sortProducts(products: Product[], sort: SortKey): Product[] {
  const list = [...products];
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => lowestPrice(a) - lowestPrice(b));
    case "price-desc":
      return list.sort((a, b) => lowestPrice(b) - lowestPrice(a));
    case "rating":
      return list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "newest":
      return list.sort(
        (a, b) =>
          Number(b.collections.includes("new")) - Number(a.collections.includes("new"))
      );
    case "featured":
    default:
      return list.sort(
        (a, b) =>
          Number(!!b.featured) - Number(!!a.featured) ||
          b.rating - a.rating ||
          b.reviewCount - a.reviewCount
      );
  }
}

export function applyShop(
  products: Product[],
  filters: ShopFilters,
  sort: SortKey
): Product[] {
  return sortProducts(filterProducts(products, filters), sort);
}

export function priceBounds(products: Product[]): { min: number; max: number } {
  let min = Infinity;
  let max = 0;
  for (const p of products) {
    min = Math.min(min, lowestPrice(p));
    max = Math.max(max, highestPrice(p));
  }
  return { min: min === Infinity ? 0 : min, max };
}

export function uniqueNotes(products: Product[]): string[] {
  const set = new Set<string>();
  for (const p of products) {
    for (const n of [...p.notes.top, ...p.notes.heart, ...p.notes.base]) set.add(n);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

export function uniqueSizes(products: Product[]): string[] {
  const set = new Set<string>();
  for (const p of products) for (const s of p.sizes) set.add(s.label);
  return [...set].sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));
}

export function uniqueLines(products: Product[]): { value: string; label: string }[] {
  const set = new Set<string>();
  for (const p of products) set.add(p.line);
  return [...set]
    .sort((a, b) => a.localeCompare(b))
    .map((value) => ({ value, label: value }));
}

export function countActiveFilters(f: ShopFilters): number {
  let n = 0;
  if (f.q?.trim()) n++;
  if (f.gender?.length) n++;
  if (f.family?.length) n++;
  if (f.occasion?.length) n++;
  if (f.note?.length) n++;
  if (f.longevity?.length) n++;
  if (f.projection?.length) n++;
  if (f.size?.length) n++;
  if (f.line?.length) n++;
  if (f.collection) n++;
  if (f.inStock) n++;
  if (f.minPrice != null || f.maxPrice != null) n++;
  return n;
}
