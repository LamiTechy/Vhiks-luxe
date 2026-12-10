// One-off: import .data/*.json into Neon (app_state KV) and orders into the
// orders table. Idempotent — safe to re-run. Usage: node --env-file=.env.local migrate-data.mjs
import { neon } from "@neondatabase/serverless";
import fs from "node:fs";
import path from "node:path";

const sql = neon(process.env.DATABASE_URL);
const DATA = path.join(process.cwd(), ".data");

if (!fs.existsSync(DATA)) {
  console.log("no .data directory — nothing to migrate");
  process.exit(0);
}

// 1. every JSON store except orders.json → app_state KV
const files = fs
  .readdirSync(DATA)
  .filter((f) => f.endsWith(".json") && f !== "orders.json");
for (const f of files) {
  const value = JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));
  await sql`
    INSERT INTO app_state (key, value, updated_at)
    VALUES (${f}, ${JSON.stringify(value)}::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
  console.log("kv    ", f);
}

// 2. orders.json → orders table
const ordersPath = path.join(DATA, "orders.json");
if (fs.existsSync(ordersPath)) {
  const { orders } = JSON.parse(fs.readFileSync(ordersPath, "utf8"));
  for (const o of Object.values(orders)) {
    await sql`
      INSERT INTO orders (
        id, reference, user_id, name, email, phone, address, city, state,
        notes, method, payment, items, subtotal, delivery_fee, discount,
        total, promo, status, gift_wrap, gift_message, history, created_at
      ) VALUES (
        ${o.id}, ${o.reference}, NULL, ${o.name}, ${o.email}, ${o.phone},
        ${o.address ?? ""}, ${o.city ?? ""}, ${o.state ?? ""}, ${o.notes ?? null},
        ${o.method}, ${o.payment}, ${JSON.stringify(o.items)}::jsonb,
        ${o.subtotal}, ${o.deliveryFee ?? 0}, ${o.discount ?? 0}, ${o.total},
        ${o.promo ?? null}, ${o.status}, ${o.giftWrap ?? false},
        ${o.giftMessage ?? null}, ${JSON.stringify(o.history)}::jsonb,
        ${new Date(o.createdAt)}
      )
      ON CONFLICT (reference) DO UPDATE
      SET status = EXCLUDED.status, history = EXCLUDED.history`;
    console.log("order ", o.reference);
  }
}

const c = await sql`SELECT count(*)::int AS n FROM orders`;
const k = await sql`SELECT count(*)::int AS n FROM app_state`;
console.log(`done — orders: ${c[0].n}, app_state keys: ${k[0].n}`);
