import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Neon pooled driver. Exports `null` when DATABASE_URL is missing so every
 * repository can fall back to seed JSON + .data/ files (demo mode).
 * The app must build and run with an empty .env.
 */

export type Db = NeonHttpDatabase<typeof schema>;

function connect(): Db | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  try {
    const sql = neon(url);
    return drizzle(sql, { schema });
  } catch (err) {
    console.error("[db] connection failed, running in demo mode:", err);
    return null;
  }
}

const globalStore = globalThis as typeof globalThis & { __vhiksDb?: Db | null };

/** Null in demo mode (no DATABASE_URL) — check before querying. */
export const db: Db | null = (globalStore.__vhiksDb ??= connect());

export const dbEnabled = db !== null;
export { schema };
