import type { Metadata } from "next";
import { money, formatDate } from "@/lib/format";
import { listCustomers, listSubscribers, listStockAlerts } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Customers" };
export const instant = false;

export default async function AdminCustomersPage() {
  const customers = await listCustomers();
  const subscribers = await listSubscribers();
  const alerts = await listStockAlerts();

  return (
    <div>
      <h1 className="font-display text-3xl">Customers</h1>
      <p className="mt-1 text-sm opacity-60">
        {customers.length} buyers Â· {subscribers.length} on the Vhiks Circle Â·{" "}
        {alerts.length} restock alerts
      </p>

      {customers.length === 0 ? (
        <p className="mt-8 rounded-card border border-dashed border-noir/15 px-4 py-12 text-center text-sm opacity-55 dark:border-ivory/15">
          No customers yet â€” orders placed in this environment appear here.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {customers.map((c) => (
            <li
              key={c.email}
              className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-noir/8 p-4 dark:border-ivory/10"
            >
              <div className="min-w-0">
                <p className="font-display text-lg">{c.name}</p>
                <p className="truncate text-[13px] opacity-55">
                  {c.email} Â· {c.phone}
                </p>
                <p className="text-[12px] opacity-45">
                  {c.orders} {c.orders === 1 ? "order" : "orders"} Â· last {formatDate(c.lastOrderAt)}
                </p>
              </div>
              <span className="font-semibold tabular-nums">{money(c.spent)}</span>
            </li>
          ))}
        </ul>
      )}

      {subscribers.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl">Vhiks Circle</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {subscribers.map((s) => (
              <li
                key={s.email}
                className="rounded-full border border-gold/40 bg-gold/8 px-3.5 py-1.5 text-[13px]"
              >
                {s.email}
              </li>
            ))}
          </ul>
        </section>
      )}

      {alerts.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl">Restock alerts</h2>
          <ul className="mt-3 space-y-2">
            {alerts.map((a, i) => (
              <li
                key={`${a.email}-${a.slug}-${i}`}
                className="flex items-center justify-between rounded-card border border-noir/8 px-4 py-2.5 text-sm dark:border-ivory/10"
              >
                <span className="truncate">
                  {a.email} â†’ {a.slug} ({a.size})
                </span>
                <span className="shrink-0 text-[12px] opacity-50">{formatDate(a.at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
