import type { Metadata } from "next";
import Link from "next/link";
import { listProducts } from "@/lib/admin-data";
import { StockRow } from "./StockRow";

export const metadata: Metadata = { title: "Inventory" };
export const instant = false;

export default async function AdminInventoryPage() {
  const products = await listProducts();
  const totalUnits = products.reduce(
    (sum, p) => sum + p.sizes.reduce((s, z) => s + z.stock, 0),
    0
  );

  return (
    <div>
      <h1 className="font-display text-3xl">Inventory</h1>
      <p className="mt-1 text-sm opacity-60">
        {totalUnits} units across {products.length} products Â· restocks notify everyone on
        the alert list.
      </p>

      <ul className="mt-6 space-y-3">
        {products.map((p) => (
          <li
            key={p.slug}
            className="rounded-card border border-noir/8 p-4 dark:border-ivory/10"
          >
            <Link
              href={`/product/${p.slug}`}
              className="font-display text-lg hover:text-gold-deep dark:hover:text-gold"
            >
              {p.name}
            </Link>
            <div className="mt-3 space-y-2">
              {p.sizes.map((s) => (
                <StockRow key={s.label} slug={p.slug} size={s.label} stock={s.stock} />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
