import type { Metadata } from "next";
import Link from "next/link";
import { money, formatDate } from "@/lib/format";
import { getDashboardStats } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Dashboard" };
export const instant = false;

const STATUS_BADGE: Record<string, string> = {
  pending: "border-gold/50 text-gold-deep dark:text-gold",
  confirmed: "border-noir/20 text-noir/70 dark:border-ivory/25 dark:text-ivory/70",
  packed: "border-oud/40 text-oud dark:text-rose",
  out: "border-burgundy/40 text-burgundy dark:text-rose",
  delivered: "border-emerald-600/40 text-emerald-700 dark:text-emerald-400",
  cancelled: "border-noir/15 text-noir/40 line-through dark:border-ivory/15 dark:text-ivory/40",
};

export default async function AdminDashboard() {
  const stats = await getDashboardStats();

  const cards = [
    { label: "Revenue", value: money(stats.revenue) },
    { label: "Orders", value: String(stats.orderCount) },
    { label: "Awaiting action", value: String(stats.pendingCount) },
    { label: "Avg. order", value: money(stats.avgOrderValue) },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl">Dashboard</h1>
      <p className="mt-1 text-sm opacity-60">
        Live numbers from orders placed in this environment.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-card border border-noir/8 bg-ivory-deep/40 p-4 dark:border-ivory/10 dark:bg-noir-soft"
          >
            <p className="label text-[9px] opacity-55">{c.label}</p>
            <p className="mt-1.5 font-display text-2xl tabular-nums">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="text-[13px] text-gold-deep underline-offset-2 hover:underline dark:text-gold"
            >
              All orders â†’
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="mt-4 rounded-card border border-dashed border-noir/15 px-4 py-8 text-center text-sm opacity-55 dark:border-ivory/15">
              No orders yet â€” place one from the storefront to see it here.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {stats.recentOrders.map((o) => (
                <li key={o.reference}>
                  <Link
                    href={`/admin/orders#${o.reference}`}
                    className="flex items-center justify-between gap-3 rounded-card border border-noir/8 px-4 py-3 transition hover:border-gold/50 dark:border-ivory/10"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {o.name} Â· {o.reference}
                      </span>
                      <span className="text-[12px] opacity-50">
                        {formatDate(o.createdAt)} Â· {o.items.length} items
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${STATUS_BADGE[o.status] ?? ""}`}
                      >
                        {o.status}
                      </span>
                      <span className="text-sm font-semibold tabular-nums">
                        {money(o.total)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section>
            <h2 className="font-display text-xl">Bestsellers</h2>
            {stats.bestsellers.length === 0 ? (
              <p className="mt-4 text-sm opacity-55">No sales yet.</p>
            ) : (
              <ol className="mt-4 space-y-2.5">
                {stats.bestsellers.map((b, i) => (
                  <li
                    key={b.slug}
                    className="flex items-center justify-between gap-3 rounded-card border border-noir/8 px-4 py-3 dark:border-ivory/10"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="font-display text-lg text-gold">{i + 1}</span>
                      <Link
                        href={`/product/${b.slug}`}
                        className="truncate text-sm hover:text-gold-deep dark:hover:text-gold"
                      >
                        {b.name}
                      </Link>
                    </span>
                    <span className="shrink-0 text-[13px] tabular-nums opacity-70">
                      {b.units} sold Â· {money(b.revenue)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl">Low stock</h2>
              <Link
                href="/admin/inventory"
                className="text-[13px] text-gold-deep underline-offset-2 hover:underline dark:text-gold"
              >
                Inventory â†’
              </Link>
            </div>
            {stats.lowStock.length === 0 ? (
              <p className="mt-4 text-sm opacity-55">All sizes above threshold.</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {stats.lowStock.map((s) => (
                  <li
                    key={`${s.slug}-${s.size}`}
                    className="flex items-center justify-between rounded-card border border-burgundy/25 bg-burgundy/5 px-4 py-2.5 text-sm dark:border-rose/25 dark:bg-rose/8"
                  >
                    <span className="truncate">
                      {s.name} Â· {s.size}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-burgundy dark:text-rose">
                      {s.stock === 0 ? "Sold out" : `${s.stock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
