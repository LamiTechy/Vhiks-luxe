import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Password helpers + demo-mode user directory.
 * With a database, users live in Postgres (bcryptjs hashes); without one,
 * these seeded users authenticate the admin panel in demo mode.
 */

const DEMO_PASSWORD = "Vhiks!2026";

function hashDemoPassword(password: string): string {
  // salted sha-256 (node:crypto only — bcryptjs stays for DB-backed users)
  const salt = "vhiks-demo-salt";
  return `sha256$${createHash("sha256").update(salt + password).digest("hex")}`;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "customer";
  passwordHash: string;
}

export const DEMO_USERS: AuthUser[] = [
  {
    id: "user_demo_admin",
    email: "admin@vhiksluxe.com",
    name: "Vhiks Admin",
    role: "admin",
    passwordHash: hashDemoPassword(DEMO_PASSWORD),
  },
];

export const DEMO_ADMIN_CREDENTIALS = {
  email: "admin@vhiksluxe.com",
  password: DEMO_PASSWORD,
} as const;

/** Verifies against both the demo sha256 scheme and bcryptjs hashes. */
export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  if (stored.startsWith("sha256$")) {
    const expected = Buffer.from(stored.slice("sha256$".length), "hex");
    const actual = createHash("sha256")
      .update("vhiks-demo-salt" + password)
      .digest();
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }
  try {
    const bcrypt = await import("bcryptjs");
    return bcrypt.compare(password, stored);
  } catch {
    return false;
  }
}

/** bcryptjs hash for seeding DB-backed users (admin seed, customer signup). */
export async function hashPassword(password: string): Promise<string> {
  const bcrypt = await import("bcryptjs");
  return bcrypt.hash(password, 12);
}

export function newId(prefix = "id"): string {
  return `${prefix}_${randomBytes(8).toString("hex")}`;
}
