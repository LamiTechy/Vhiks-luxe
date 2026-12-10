import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db, schema } from "./db";

/**
 * Server-side JSON state. Neon `app_state` KV when DATABASE_URL is present,
 * `.data/*.json` files otherwise (demo mode). Every read/write degrades to
 * the fallback instead of throwing — the app must run with an empty .env.
 * Only import from route handlers, server actions and server components.
 */

const DATA_DIR = path.join(process.cwd(), ".data");

export async function readState<T>(key: string, fallback: T): Promise<T> {
  if (db) {
    try {
      const rows = await db
        .select()
        .from(schema.appState)
        .where(eq(schema.appState.key, key))
        .limit(1);
      return rows[0] ? (rows[0].value as T) : fallback;
    } catch (err) {
      console.error(`[state] read ${key} failed:`, err);
      return fallback;
    }
  }
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, key), "utf8")) as T;
  } catch {
    return fallback;
  }
}

export async function writeState(key: string, value: unknown): Promise<void> {
  if (db) {
    try {
      const now = new Date();
      await db
        .insert(schema.appState)
        .values({ key, value, updatedAt: now })
        .onConflictDoUpdate({
          target: schema.appState.key,
          set: { value, updatedAt: now },
        });
    } catch (err) {
      console.error(`[state] write ${key} failed:`, err);
    }
    return;
  }
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(
      path.join(DATA_DIR, key),
      JSON.stringify(value, null, 2),
      "utf8"
    );
  } catch (err) {
    console.error(`[state] write ${key} failed:`, err);
  }
}
