import type { Metadata } from "next";
import { listPromos } from "@/lib/admin-data";
import { PromoForm } from "./PromoForm";
import { PromoRowActions } from "./PromoRowActions";

export const metadata: Metadata = { title: "Promos" };
export const instant = false;

export default async function AdminPromosPage() {
  const promos = await listPromos();

  return (
    <div>
      <h1 className="font-display text-3xl">Promo codes</h1>
      <p className="mt-1 text-sm opacity-60">
        Codes apply at checkout in the bag sheet. Changes are live immediately.
      </p>

      <ul className="mt-6 space-y-3">
        {promos.map((p) => (
          <li
            key={p.code}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-card border p-4 ${
              p.active
                ? "border-noir/8 dark:border-ivory/10"
                : "border-noir/8 opacity-55 dark:border-ivory/10"
            }`}
          >
            <div>
              <p className="font-display text-xl tracking-wider">{p.code}</p>
              <p className="text-[13px] opacity-60">
                {p.percent}% off â€” {p.label}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${
                  p.active
                    ? "border-emerald-600/40 text-emerald-700 dark:text-emerald-400"
                    : "border-noir/20 opacity-60 dark:border-ivory/20"
                }`}
              >
                {p.active ? "active" : "paused"}
              </span>
              <PromoRowActions promo={p} />
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-card border border-gold/35 bg-gold/8 p-5">
        <h2 className="font-display text-xl">New code</h2>
        <PromoForm />
      </div>
    </div>
  );
}
