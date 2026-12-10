import type { Metadata } from "next";
import { money, formatDate } from "@/lib/format";
import { listOrders, type OrderRow } from "@/lib/admin-data";
import { OrderActions } from "./OrderActions";

export const metadata: Metadata = { title: "Orders" };
export const instant = false;

const STATUSES = ["all", "pending", "confirmed", "packed", "out", "delivered", "cancelled"] as const;

const BADGE: Record<string, string> = {
  pending: "border-gold/50 bg-gold/10 text-gold-deep dark:text-gold",
  confirmed: "border-noir/20 bg-noir/5 text-noir/70 dark:border-ivory/25 dark:bg-ivory/10 dark:text-ivory/70",
  packed: "border-oud/40 bg-oud/10 text-oud dark:text-rose",
  out: "border-burgundy/40 bg-burgundy/8 text-burgundy dark:text-rose",
  delivered: "border-emerald-600/40 bg-emerald-600/8 text-emerald-700 dark:text-emerald-400",
  cancelled: "border-noir/15 bg-noir/5 text-noir/40 dark:border-ivory/15 dark:text-ivory/40",
};

function OrderCard({ order }: { order: OrderRow }) {
  return (
    <li
      id={order.reference}
      className="scroll-mt-20 rounded-card border border-noir/8 p-4 dark:border-ivory/10"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-display text-lg tracking-wider">{order.reference}</span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${BADGE[order.status] ?? ""}`}
            >
              {order.status}
            </span>
            <span className="rounded-full border border-noir/10 px-2.5 py-0.5 text-[10px] uppercase tracking-wider opacity-60 dark:border-ivory/15">
              {order.payment}
            </span>
          </div>
          <p className="mt-1 text-sm">
            {order.name} Â· {order.email} Â· {order.phone}
          </p>
          <p className="text-[12px] opacity-50">
            {formatDate(order.createdAt)} Â· {order.method} Â·{" "}
            {order.method === "pickup"
              ? "pickup"
              : `${order.address}, ${order.city}, ${order.state}`}
          </p>
        </div>
        <div className="text-right">
          <p className="font-semibold tabular-nums">{money(order.total)}</p>
          {order.promo && (
            <p className="text-[12px] text-gold-deep dark:text-gold">
              {order.promo} âˆ’{money(order.discount)}
            </p>
          )}
        </div>
      </div>

      <ul className="mt-3 space-y-1 border-t border-noir/6 pt-3 text-[13px] dark:border-ivory/8">
        {order.items.map((i) => (
          <li key={`${i.slug}-${i.size}`} className="flex justify-between gap-3">
            <span className="opacity-75">
              {i.name} ({i.size}) Ã— {i.qty}
            </span>
            <span className="tabular-nums opacity-75">{money(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>

      <OrderActions reference={order.reference} status={order.status} />
    </li>
  );
}

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  // NOTE: reading searchParams makes this route dynamic at request time
  return <AdminOrdersBody searchParams={searchParams} />;
}

async function AdminOrdersBody({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const active = (STATUSES as readonly string[]).includes(status ?? "all")
    ? (status as (typeof STATUSES)[number])
    : "all";
  const orders = await listOrders(active as "all");

  return (
    <div>
      <h1 className="font-display text-3xl">Orders</h1>
      <p className="mt-1 text-sm opacity-60">
        Confirm, pack, dispatch and deliver â€” status emails go out automatically.
      </p>

      <nav className="mt-5 flex flex-wrap gap-2" aria-label="Filter by status">
        {STATUSES.map((s) => (
          <a
            key={s}
            href={s === "all" ? "/admin/orders" : `/admin/orders?status=${s}`}
            aria-current={active === s ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-[13px] capitalize transition ${
              active === s
                ? "border-gold bg-gold/15 font-medium text-gold-deep dark:text-gold"
                : "border-noir/12 hover:border-gold/50 dark:border-ivory/15"
            }`}
          >
            {s}
          </a>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="mt-8 rounded-card border border-dashed border-noir/15 px-4 py-12 text-center text-sm opacity-55 dark:border-ivory/15">
          No {active === "all" ? "" : active} orders right now.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((o) => (
            <OrderCard key={o.reference} order={o} />
          ))}
        </ul>
      )}
    </div>
  );
}
