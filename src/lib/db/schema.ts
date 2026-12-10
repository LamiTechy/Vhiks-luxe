import {
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
  boolean,
  doublePrecision,
} from "drizzle-orm/pg-core";

/**
 * Drizzle schema for Neon (Stage 5). Every table is optional at runtime —
 * `src/lib/db/index.ts` exports null when DATABASE_URL is missing and all
 * repositories fall back to seed JSON + .data/ files (demo mode).
 */

export const userRole = pgEnum("user_role", ["admin", "customer"]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "packed",
  "out",
  "delivered",
  "cancelled",
]);

export const users = pgTable("users", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: varchar("name", { length: 120 }),
  email: varchar("email", { length: 200 }).notNull().unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  passwordHash: text("password_hash"),
  role: userRole("role").notNull().default("customer"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

// Column property names match Auth.js Account fields (snake_case) so the
// DrizzleAdapter can insert OAuth tokens directly.
export const accounts = pgTable("accounts", {
  userId: varchar("user_id", { length: 64 })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 64 }).notNull(),
  provider: varchar("provider", { length: 64 }).notNull(),
  providerAccountId: varchar("provider_account_id", { length: 128 }).notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: varchar("token_type", { length: 64 }),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: varchar("session_state", { length: 256 }),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  sessionToken: varchar("session_token", { length: 128 }).primaryKey(),
  userId: varchar("user_id", { length: 64 })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const products = pgTable("products", {
  id: varchar("id", { length: 64 }).primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  brand: varchar("brand", { length: 120 }).notNull(),
  line: varchar("line", { length: 120 }).notNull(),
  gender: varchar("gender", { length: 16 }).notNull(),
  family: varchar("family", { length: 24 }).notNull(),
  occasions: jsonb("occasions").$type<string[]>().notNull().default([]),
  longevity: varchar("longevity", { length: 16 }).notNull(),
  projection: varchar("projection", { length: 16 }).notNull(),
  season: varchar("season", { length: 16 }).notNull(),
  sizes: jsonb("sizes")
    .$type<{ label: string; price: number; stock: number }[]>()
    .notNull(),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  story: text("story").notNull(),
  description: text("description").notNull(),
  collections: jsonb("collections").$type<string[]>().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  rating: doublePrecision("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  layering: jsonb("layering").$type<string[]>().notNull().default([]),
  accent: varchar("accent", { length: 16 }).notNull(),
  backdrop: varchar("backdrop", { length: 16 }).notNull(),
  bottle: varchar("bottle", { length: 16 }).notNull(),
  photo: text("photo"),
  archived: boolean("archived").notNull().default(false),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id", { length: 64 }).primaryKey(),
  reference: varchar("reference", { length: 24 }).notNull().unique(),
  userId: varchar("user_id", { length: 64 }).references(() => users.id, {
    onDelete: "set null",
  }),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  address: text("address").notNull().default(""),
  city: varchar("city", { length: 80 }).notNull().default(""),
  state: varchar("state", { length: 80 }).notNull().default(""),
  notes: text("notes"),
  method: varchar("method", { length: 16 }).notNull(),
  payment: varchar("payment", { length: 16 }).notNull(),
  items: jsonb("items")
    .$type<
      { slug: string; name: string; size: string; qty: number; price: number }[]
    >()
    .notNull(),
  subtotal: integer("subtotal").notNull(),
  deliveryFee: integer("delivery_fee").notNull().default(0),
  discount: integer("discount").notNull().default(0),
  total: integer("total").notNull(),
  promo: varchar("promo", { length: 32 }),
  status: orderStatusEnum("status").notNull().default("pending"),
  giftWrap: boolean("gift_wrap").notNull().default(false),
  giftMessage: text("gift_message"),
  history: jsonb("history")
    .$type<{ status: string; at: string }[]>()
    .notNull()
    .default([]),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: varchar("id", { length: 64 }).primaryKey(),
  productSlug: varchar("product_slug", { length: 120 })
    .notNull()
    .references(() => products.slug, { onDelete: "cascade" }),
  author: varchar("author", { length: 120 }).notNull(),
  email: varchar("email", { length: 200 }),
  rating: integer("rating").notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  body: text("body").notNull(),
  photo: text("photo"),
  verified: boolean("verified").notNull().default(false),
  approved: boolean("approved").notNull().default(false),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const promos = pgTable("promos", {
  code: varchar("code", { length: 32 }).primaryKey(),
  percent: integer("percent").notNull(),
  label: varchar("label", { length: 160 }).notNull(),
  active: boolean("active").notNull().default(true),
  usageLimit: integer("usage_limit"),
  usedCount: integer("used_count").notNull().default(0),
});

export const customers = pgTable("customers", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: varchar("user_id", { length: 64 }).references(() => users.id, {
    onDelete: "set null",
  }),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  phone: varchar("phone", { length: 32 }),
  totalOrders: integer("total_orders").notNull().default(0),
  totalSpent: integer("total_spent").notNull().default(0),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const addresses = pgTable("addresses", {
  id: varchar("id", { length: 64 }).primaryKey(),
  customerId: varchar("customer_id", { length: 64 })
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 40 }).notNull().default("home"),
  street: text("street").notNull(),
  city: varchar("city", { length: 80 }).notNull(),
  state: varchar("state", { length: 80 }).notNull(),
  isDefault: boolean("is_default").notNull().default(false),
});

export const notifications = pgTable("notifications", {
  id: varchar("id", { length: 64 }).primaryKey(),
  type: varchar("type", { length: 32 }).notNull(), // stock | newsletter | system
  email: varchar("email", { length: 200 }),
  slug: varchar("slug", { length: 120 }),
  size: varchar("size", { length: 24 }),
  message: text("message"),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

/** Oversell-safe stock ledger — one row per catalog size (`slug::size`). */
export const stock = pgTable("stock", {
  id: varchar("id", { length: 160 }).primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull(),
  size: varchar("size", { length: 24 }).notNull(),
  qty: integer("qty").notNull(),
});

/**
 * Key/value store for admin-managed JSON state (product overrides, custom
 * promos, delivery zones, review moderation, submitted reviews, stock
 * alerts, newsletter, push subs). Replaces .data/*.json on serverless.
 */
export const appState = pgTable("app_state", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});
