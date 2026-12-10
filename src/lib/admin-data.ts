import { PRODUCTS } from "@/lib/catalog";
import { PROMOS } from "@/lib/promos";
import { readState, writeState } from "@/lib/appstate";
import { advanceOrder, listAllOrders } from "@/lib/orders";
import type { Order, OrderStatus, Product, Review } from "@/lib/types";

/**
 * Admin read model. Orders come from the same repository checkout writes
 * (Neon `orders` table in production, .data/orders.json in demo mode);
 * everything else lives in Neon `app_state` (KV) or .data/ files. Every
 * function is async so server components and actions can await it.
 */

function readJson<T>(file: string, fallback: T): Promise<T> {
  return readState(file, fallback);
}

function writeJson(file: string, value: unknown): Promise<void> {
  return writeState(file, value);
}

/* ---------------------------------- orders --------------------------------- */

export interface OrderRow extends Order {
  updatedAt: string;
}

export async function listOrders(
  status?: OrderStatus | "all"
): Promise<OrderRow[]> {
  let rows = (await listAllOrders()).map((o) => ({
    ...o,
    updatedAt: o.history[o.history.length - 1]?.at ?? o.createdAt,
  }));
  rows.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  if (status && status !== "all") rows = rows.filter((o) => o.status === status);
  return rows;
}

export async function getOrderRow(
  reference: string
): Promise<OrderRow | undefined> {
  const rows = await listOrders("all");
  return rows.find(
    (o) => o.reference.toUpperCase() === reference.toUpperCase()
  );
}

/** Status transition — same store checkout and getOrder read. */
export function setOrderStatus(
  reference: string,
  status: OrderStatus
): Promise<Order | undefined> {
  return advanceOrder(reference, status);
}

/* -------------------------------- analytics -------------------------------- */

export interface DashboardStats {
  revenue: number;
  orderCount: number;
  pendingCount: number;
  avgOrderValue: number;
  bestsellers: { name: string; slug: string; units: number; revenue: number }[];
  lowStock: { name: string; slug: string; size: string; stock: number }[];
  recentOrders: OrderRow[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const orders = await listOrders("all");
  const deliveredish = orders.filter((o) => o.status !== "cancelled");
  const revenue = deliveredish.reduce((sum, o) => sum + o.total, 0);

  const byProduct = new Map<
    string,
    { name: string; slug: string; units: number; revenue: number }
  >();
  for (const o of deliveredish) {
    for (const item of o.items) {
      const cur = byProduct.get(item.slug) ?? {
        name: item.name,
        slug: item.slug,
        units: 0,
        revenue: 0,
      };
      cur.units += item.qty;
      cur.revenue += item.price * item.qty;
      byProduct.set(item.slug, cur);
    }
  }

  const lowStock: DashboardStats["lowStock"] = [];
  for (const p of PRODUCTS) {
    for (const s of p.sizes) {
      if (s.stock <= 3) lowStock.push({ name: p.name, slug: p.slug, size: s.label, stock: s.stock });
    }
  }

  return {
    revenue,
    orderCount: orders.length,
    pendingCount: orders.filter((o) => o.status === "pending" || o.status === "confirmed").length,
    avgOrderValue: orders.length ? Math.round(revenue / deliveredish.length) || 0 : 0,
    bestsellers: [...byProduct.values()].sort((a, b) => b.units - a.units).slice(0, 5),
    lowStock: lowStock.sort((a, b) => a.stock - b.stock).slice(0, 8),
    recentOrders: orders.slice(0, 6),
  };
}

/* -------------------------------- products --------------------------------- */

interface ProductOverride {
  archived?: boolean;
  featured?: boolean;
  stock?: Record<string, number>;
}

type ProductOverrides = Record<string, ProductOverride>;

function loadOverrides(): Promise<ProductOverrides> {
  return readJson<ProductOverrides>("product-overrides.json", {});
}

function applyOverrides(p: Product, overrides: ProductOverrides): Product {
  const o = overrides[p.slug];
  if (!o) return p;
  return {
    ...p,
    featured: o.featured ?? p.featured,
    sizes: o.stock
      ? p.sizes.map((s) => ({ ...s, stock: o.stock![s.label] ?? s.stock }))
      : p.sizes,
  };
}

export async function listProducts(
  opts?: { includeArchived?: boolean }
): Promise<Product[]> {
  const overrides = await loadOverrides();
  let rows = PRODUCTS.map((p) => applyOverrides(p, overrides));
  if (!opts?.includeArchived) rows = rows.filter((p) => !overrides[p.slug]?.archived);
  return rows;
}

export async function setProductFlag(
  slug: string,
  flag: "archived" | "featured",
  value: boolean
): Promise<void> {
  const overrides = await loadOverrides();
  overrides[slug] = { ...(overrides[slug] ?? {}), [flag]: value };
  await writeJson("product-overrides.json", overrides);
}

export async function setProductStock(
  slug: string,
  size: string,
  stock: number
): Promise<void> {
  const overrides = await loadOverrides();
  const current = overrides[slug] ?? {};
  const product = PRODUCTS.find((p) => p.slug === slug);
  const base: Record<string, number> = {};
  for (const s of product?.sizes ?? []) {
    base[s.label] = current.stock?.[s.label] ?? s.stock;
  }
  base[size] = Math.max(0, stock);
  overrides[slug] = { ...current, stock: base };
  await writeJson("product-overrides.json", overrides);
}

/* --------------------------------- promos ---------------------------------- */

export interface PromoRow {
  code: string;
  percent: number;
  label: string;
  active: boolean;
}

export async function listPromos(): Promise<PromoRow[]> {
  const custom = await readJson<PromoRow[]>("promos.json", []);
  const rows: PromoRow[] = Object.entries(PROMOS).map(([code, v]) => ({
    code,
    percent: v.percent,
    label: v.label,
    active: custom.find((c) => c.code === code)?.active ?? true,
  }));
  for (const c of custom) {
    if (!rows.some((r) => r.code === c.code)) rows.push(c);
  }
  return rows;
}

export async function upsertPromo(promo: PromoRow): Promise<void> {
  const custom = await readJson<PromoRow[]>("promos.json", []);
  const idx = custom.findIndex((c) => c.code === promo.code);
  if (idx >= 0) custom[idx] = promo;
  else custom.push(promo);
  await writeJson("promos.json", custom);
}

export async function removePromo(code: string): Promise<void> {
  const custom = (await readJson<PromoRow[]>("promos.json", [])).filter(
    (c) => c.code !== code
  );
  await writeJson("promos.json", custom);
}

/* -------------------------------- customers -------------------------------- */

export interface CustomerRow {
  email: string;
  name: string;
  phone: string;
  orders: number;
  spent: number;
  lastOrderAt: string;
}

export async function listCustomers(): Promise<CustomerRow[]> {
  const map = new Map<string, CustomerRow>();
  for (const o of await listOrders("all")) {
    const key = o.email.toLowerCase();
    const cur = map.get(key) ?? {
      email: o.email,
      name: o.name,
      phone: o.phone,
      orders: 0,
      spent: 0,
      lastOrderAt: o.createdAt,
    };
    cur.orders += 1;
    if (o.status !== "cancelled") cur.spent += o.total;
    if (o.createdAt > cur.lastOrderAt) cur.lastOrderAt = o.createdAt;
    map.set(key, cur);
  }
  return [...map.values()].sort((a, b) => b.spent - a.spent);
}

/* --------------------------------- reviews --------------------------------- */

export interface ReviewRow extends Review {
  productSlug: string;
  productName: string;
}

export async function listReviews(
  filter?: "pending" | "all"
): Promise<ReviewRow[]> {
  const moderation = await readJson<Record<string, boolean>>(
    "review-moderation.json",
    {}
  );
  const rows: ReviewRow[] = [];
  for (const p of PRODUCTS) {
    for (const r of p.reviews) {
      rows.push({
        ...r,
        productSlug: p.slug,
        productName: p.name,
        verified: moderation[r.id] ?? r.verified,
      });
    }
  }
  // submitted reviews (POST /api/reviews) awaiting moderation
  const submitted = await readJson<
    (Review & { productSlug: string; productName: string })[]
  >("reviews-submitted.json", []);
  for (const r of submitted) {
    rows.push({
      ...r,
      verified: moderation[r.id] ?? false,
    });
  }
  rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  if (filter === "pending") return rows.filter((r) => !r.verified);
  return rows;
}

export async function moderateReview(
  id: string,
  approved: boolean
): Promise<void> {
  const moderation = await readJson<Record<string, boolean>>(
    "review-moderation.json",
    {}
  );
  moderation[id] = approved;
  await writeJson("review-moderation.json", moderation);
}

/* -------------------------------- delivery --------------------------------- */

export interface DeliveryZone {
  id: string;
  label: string;
  fee: number;
  hint: string;
  active: boolean;
}

const DEFAULT_ZONES: DeliveryZone[] = [
  { id: "lagos", label: "Lagos same-day", fee: 3000, hint: "Order before 2pm", active: true },
  { id: "nationwide", label: "Nationwide courier", fee: 4500, hint: "2–5 working days", active: true },
  { id: "pickup", label: "Studio pickup", fee: 0, hint: "Lekki Phase 1", active: true },
];

export async function listZones(): Promise<DeliveryZone[]> {
  const custom = await readJson<DeliveryZone[]>("zones.json", []);
  if (custom.length === 0) return DEFAULT_ZONES;
  return custom;
}

export async function saveZones(zones: DeliveryZone[]): Promise<void> {
  await writeJson("zones.json", zones);
}

/* ------------------------------- stock alerts ------------------------------ */

export interface StockAlertRow {
  slug: string;
  size: string;
  email: string;
  at: string;
  notified?: boolean;
}

export async function listStockAlerts(): Promise<StockAlertRow[]> {
  return readJson<StockAlertRow[]>("stock-alerts.json", []);
}

export async function markAlertsNotified(slugs: string[]): Promise<void> {
  const alerts = (await listStockAlerts()).map((a) =>
    slugs.includes(a.slug) ? { ...a, notified: true } : a
  );
  await writeJson("stock-alerts.json", alerts);
}

/* -------------------------------- newsletter ------------------------------- */

export async function listSubscribers(): Promise<
  { email: string; at: string }[]
> {
  return readJson<{ email: string; at: string }[]>("newsletter.json", []);
}
