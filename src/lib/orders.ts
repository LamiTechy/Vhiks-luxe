import { PRODUCTS } from "./catalog";
import { PROMOS } from "./promos";
import { deliveryFee, type OrderInput } from "./checkout";
import type { Order, OrderStatus } from "./types";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db, schema } from "./db";
import { readState, writeState } from "./appstate";

/**
 * Server-side order repository. Dual-mode:
 *  - Neon (`orders` + `stock` tables) when DATABASE_URL is present — the
 *    production path (Vercel's filesystem is read-only).
 *  - `.data/orders.json` + in-memory stock ledger otherwise (demo mode).
 * Stock decrements are atomic per row (`WHERE qty >= n`) with compensation
 * on partial failure, so oversell is impossible in either mode.
 * Only import from route handlers, server actions and server components.
 */

const DATA_DIR = path.join(process.cwd(), ".data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function stockKey(slug: string, size: string): string {
  return `${slug}::${size}`;
}

function seedStock(): Record<string, number> {
  const stock: Record<string, number> = {};
  for (const p of PRODUCTS) {
    for (const s of p.sizes) stock[stockKey(p.slug, s.label)] = s.stock;
  }
  return stock;
}

/* ------------------------------ file mode ------------------------------- */

function loadOrdersFile(): Record<string, Order> {
  try {
    const raw = fs.readFileSync(ORDERS_FILE, "utf8");
    return (JSON.parse(raw) as { orders?: Record<string, Order> }).orders ?? {};
  } catch {
    return {};
  }
}

function saveOrdersFile(orders: Record<string, Order>): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(ORDERS_FILE, JSON.stringify({ orders }, null, 2), "utf8");
  } catch (err) {
    console.error("[orders] failed to persist:", err);
  }
}

const globalStore = globalThis as typeof globalThis & {
  __vhiksStock?: Record<string, number>;
};
/** Session stock ledger (demo mode only — DB mode uses the stock table). */
const stockLedger = (globalStore.__vhiksStock ??= seedStock());

/* --------------------------- shared helpers ---------------------------- */

function makeReference(): string {
  const bytes = randomBytes(6);
  let out = "";
  for (let i = 0; i < 6; i++) out += REF_ALPHABET[bytes[i] % REF_ALPHABET.length];
  return `VK-${out}`;
}

interface Priced {
  items: Order["items"];
  subtotal: number;
  discount: number;
  fee: number;
  total: number;
  promo: string | null;
}

/** Validate against the catalog + recompute money server-side. */
function validateAndPrice(input: OrderInput): Priced | { error: string } {
  const items: Order["items"] = [];
  for (const line of input.items) {
    const product = PRODUCTS.find((p) => p.slug === line.slug);
    if (!product) return { error: "A scent in your bag is no longer available." };
    const size = product.sizes.find((s) => s.label === line.size);
    if (!size) return { error: `${product.name} is not offered in ${line.size}.` };
    items.push({
      slug: product.slug,
      name: product.name,
      size: size.label,
      qty: line.qty,
      price: size.price,
    });
  }
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const promo = input.promo && PROMOS[input.promo] ? input.promo : null;
  const discount = promo ? Math.round(subtotal * (PROMOS[promo].percent / 100)) : 0;
  const fee = deliveryFee(input.method, subtotal);
  const total = subtotal - discount + fee;
  return { items, subtotal, discount, fee, total, promo };
}

function buildOrder(input: OrderInput, priced: Priced): Order {
  const now = new Date().toISOString();
  const status: OrderStatus = input.payment === "delivery" ? "confirmed" : "pending";
  const reference = makeReference();
  const order: Order = {
    id: reference,
    reference,
    email: input.email,
    phone: input.phone,
    name: input.name,
    address: input.address,
    city: input.city,
    state: input.state,
    method: input.method,
    payment: input.payment,
    items: priced.items,
    subtotal: priced.subtotal,
    deliveryFee: priced.fee,
    discount: priced.discount,
    total: priced.total,
    promo: priced.promo ?? undefined,
    status,
    giftWrap: false,
    createdAt: now,
    history: [{ status, at: now }],
  };
  if (input.notes) {
    (order as Order & { notes?: string }).notes = input.notes;
  }
  return order;
}

function insufficient(item: Order["items"][number], available: number): string {
  return available === 0
    ? `${item.name} (${item.size}) just sold out.`
    : `Only ${available} left of ${item.name} (${item.size}).`;
}

/* ------------------------------ DB helpers ----------------------------- */

async function ensureStockSeeded(): Promise<void> {
  if (!db) return;
  try {
    const rows = await db
      .select({ c: sql<string>`count(*)` })
      .from(schema.stock);
    if (Number(rows[0]?.c ?? 0) > 0) return;
    const values = [];
    for (const p of PRODUCTS) {
      for (const s of p.sizes) {
        values.push({
          id: stockKey(p.slug, s.label),
          slug: p.slug,
          size: s.label,
          qty: s.stock,
        });
      }
    }
    await db.insert(schema.stock).values(values).onConflictDoNothing();
  } catch (err) {
    console.error("[orders] stock seed failed:", err);
  }
}

async function restockDb(items: Order["items"]): Promise<void> {
  if (!db) return;
  for (const item of items) {
    try {
      await db
        .update(schema.stock)
        .set({ qty: sql`${schema.stock.qty} + ${item.qty}` })
        .where(eq(schema.stock.id, stockKey(item.slug, item.size)));
    } catch (err) {
      console.error("[orders] restock compensation failed:", err);
    }
  }
}

/**
 * Atomically reserve each line (`WHERE qty >= n` makes each decrement
 * all-or-nothing). On any shortfall, compensates the decrements already
 * made and returns the user-facing error.
 */
async function reserveStockDb(items: Order["items"]): Promise<string | null> {
  if (!db) return null;
  const done: Order["items"] = [];
  for (const item of items) {
    const id = stockKey(item.slug, item.size);
    try {
      const rows = await db
        .update(schema.stock)
        .set({ qty: sql`${schema.stock.qty} - ${item.qty}` })
        .where(and(eq(schema.stock.id, id), gte(schema.stock.qty, item.qty)))
        .returning({ qty: schema.stock.qty });
      if (rows.length === 0) {
        const cur = await db
          .select({ qty: schema.stock.qty })
          .from(schema.stock)
          .where(eq(schema.stock.id, id))
          .limit(1);
        await restockDb(done);
        return insufficient(item, cur[0]?.qty ?? 0);
      }
      done.push(item);
    } catch (err) {
      console.error("[orders] stock reservation failed:", err);
      await restockDb(done);
      return "Could not reserve stock. Please try again.";
    }
  }
  return null;
}

function rowToOrder(r: typeof schema.orders.$inferSelect): Order {
  const order: Order = {
    id: r.id,
    reference: r.reference,
    email: r.email,
    phone: r.phone,
    name: r.name,
    address: r.address,
    city: r.city,
    state: r.state,
    method: r.method as Order["method"],
    payment: r.payment as Order["payment"],
    items: r.items,
    subtotal: r.subtotal,
    deliveryFee: r.deliveryFee,
    discount: r.discount,
    total: r.total,
    promo: r.promo ?? undefined,
    status: r.status as OrderStatus,
    giftWrap: r.giftWrap,
    giftMessage: r.giftMessage ?? undefined,
    createdAt: r.createdAt.toISOString(),
    history: r.history as Order["history"],
  };
  if (r.notes) (order as Order & { notes?: string }).notes = r.notes;
  return order;
}

function orderToRow(order: Order) {
  return {
    id: order.id,
    reference: order.reference,
    userId: null,
    name: order.name,
    email: order.email,
    phone: order.phone,
    address: order.address,
    city: order.city,
    state: order.state,
    notes: (order as Order & { notes?: string }).notes ?? null,
    method: order.method,
    payment: order.payment,
    items: order.items,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    discount: order.discount,
    total: order.total,
    promo: order.promo ?? null,
    status: order.status,
    giftWrap: order.giftWrap,
    giftMessage: order.giftMessage ?? null,
    history: order.history,
    createdAt: new Date(order.createdAt),
  };
}

/* ------------------------------ public API ----------------------------- */

export interface CreateOrderResult {
  ok: true;
  order: Order;
}
export interface CreateOrderError {
  ok: false;
  error: string;
}

export async function createOrder(
  input: OrderInput
): Promise<CreateOrderResult | CreateOrderError> {
  const priced = validateAndPrice(input);
  if ("error" in priced) return { ok: false, error: priced.error };
  const order = buildOrder(input, priced);

  if (db) {
    await ensureStockSeeded();
    const stockError = await reserveStockDb(priced.items);
    if (stockError) return { ok: false, error: stockError };
    try {
      await db.insert(schema.orders).values(orderToRow(order));
    } catch (err) {
      console.error("[orders] insert failed:", err);
      await restockDb(priced.items);
      return { ok: false, error: "Could not save your order. Please try again." };
    }
    return { ok: true, order };
  }

  // demo mode — validate against the session ledger, then persist
  for (const item of priced.items) {
    const key = stockKey(item.slug, item.size);
    const available = stockLedger[key] ?? 0;
    if (available < item.qty) return { ok: false, error: insufficient(item, available) };
  }
  for (const item of priced.items) {
    const key = stockKey(item.slug, item.size);
    stockLedger[key] = (stockLedger[key] ?? 0) - item.qty;
  }
  const orders = loadOrdersFile();
  orders[order.reference] = order;
  saveOrdersFile(orders);
  return { ok: true, order };
}

export async function getOrder(reference: string): Promise<Order | undefined> {
  if (db) {
    try {
      const rows = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.reference, reference.toUpperCase()))
        .limit(1);
      return rows[0] ? rowToOrder(rows[0]) : undefined;
    } catch (err) {
      console.error("[orders] getOrder failed:", err);
      return undefined;
    }
  }
  return loadOrdersFile()[reference.toUpperCase()];
}

/** All orders placed with this email, newest first — powers account history. */
export async function getOrdersByEmail(email: string): Promise<Order[]> {
  const needle = email.trim().toLowerCase();
  if (db) {
    try {
      const rows = await db
        .select()
        .from(schema.orders)
        .where(sql`lower(${schema.orders.email}) = ${needle}`)
        .orderBy(desc(schema.orders.createdAt));
      return rows.map(rowToOrder);
    } catch (err) {
      console.error("[orders] getOrdersByEmail failed:", err);
      return [];
    }
  }
  return Object.values(loadOrdersFile())
    .filter((o) => o.email.trim().toLowerCase() === needle)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** All orders, newest first — powers admin lists and the dashboard. */
export async function listAllOrders(): Promise<Order[]> {
  if (db) {
    try {
      const rows = await db
        .select()
        .from(schema.orders)
        .orderBy(desc(schema.orders.createdAt));
      return rows.map(rowToOrder);
    } catch (err) {
      console.error("[orders] listAllOrders failed:", err);
      return [];
    }
  }
  return Object.values(loadOrdersFile());
}

export async function confirmPayment(
  reference: string
): Promise<Order | undefined> {
  const ref = reference.toUpperCase();
  if (db) {
    try {
      const rows = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.reference, ref))
        .limit(1);
      const row = rows[0];
      if (!row) return undefined;
      if (row.status === "pending") {
        const history = [
          ...row.history,
          { status: "confirmed", at: new Date().toISOString() },
        ];
        await db
          .update(schema.orders)
          .set({ status: "confirmed", history })
          .where(eq(schema.orders.reference, ref));
        return rowToOrder({ ...row, status: "confirmed", history });
      }
      return rowToOrder(row);
    } catch (err) {
      console.error("[orders] confirmPayment failed:", err);
      return undefined;
    }
  }
  const orders = loadOrdersFile();
  const order = orders[ref];
  if (!order) return undefined;
  if (order.status === "pending") {
    order.status = "confirmed";
    order.history.push({ status: "confirmed", at: new Date().toISOString() });
    saveOrdersFile(orders);
  }
  return order;
}

export async function advanceOrder(
  reference: string,
  status: OrderStatus
): Promise<Order | undefined> {
  const ref = reference.toUpperCase();
  if (db) {
    try {
      const rows = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.reference, ref))
        .limit(1);
      const row = rows[0];
      if (!row) return undefined;
      const history = [...row.history, { status, at: new Date().toISOString() }];
      await db
        .update(schema.orders)
        .set({ status, history })
        .where(eq(schema.orders.reference, ref));
      return rowToOrder({ ...row, status, history });
    } catch (err) {
      console.error("[orders] advanceOrder failed:", err);
      return undefined;
    }
  }
  const orders = loadOrdersFile();
  const order = orders[ref];
  if (!order) return undefined;
  order.status = status;
  order.history.push({ status, at: new Date().toISOString() });
  saveOrdersFile(orders);
  return order;
}

/* --------------------------- alerts + newsletter ------------------------ */

export interface StockAlert {
  slug: string;
  size: string;
  email: string;
  at: string;
}

export async function saveStockAlert(alert: StockAlert): Promise<void> {
  const list = await readState<StockAlert[]>("stock-alerts.json", []);
  list.unshift(alert);
  await writeState("stock-alerts.json", list.slice(0, 500));
}

export async function saveSubscriber(email: string): Promise<void> {
  const list = await readState<{ email: string; at: string }[]>(
    "newsletter.json",
    []
  );
  if (!list.some((s) => s.email.toLowerCase() === email.toLowerCase())) {
    list.unshift({ email, at: new Date().toISOString() });
    await writeState("newsletter.json", list.slice(0, 2000));
  }
}
