import type { Metadata } from "next";
import Link from "next/link";
import { listProducts } from "@/lib/admin-data";
import { money } from "@/lib/format";
import { ProductToggles } from "./ProductToggles";

export const metadata: Metadata = { title: "Products" };
export const instant = false;

export default function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  return <ProductsBody searchParams={searchParams} />;
}

async function ProductsBody({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  const includeArchived = view === "all";
  const products = await listProducts({ includeArchived });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Products</h1>
          <p className="mt-1 text-sm opacity-60">
            Feature, archive, and open the storefront view. Seeded catalog â€” CRUD forms
            write to the DB once DATABASE_URL is live.
          </p>
        </div>
        <nav className="flex gap-2" aria-label="Filter">
          <a
            href="/admin/products"
            className={`rounded-full border px-4 py-1.5 text-[13px] transition ${
              !includeArchived
                ? "border-gold bg-gold/15 text-gold-deep dark:text-gold"
                : "border-noir/12 dark:border-ivory/15"
            }`}
          >
            Active
          </a>
          <a
            href="/admin/products?view=all"
            className={`rounded-full border px-4 py-1.5 text-[13px] transition ${
              includeArchived
                ? "border-gold bg-gold/15 text-gold-deep dark:text-gold"
                : "border-noir/12 dark:border-ivory/15"
            }`}
          >
            All
          </a>
        </nav>
      </div>

      <ul className="mt-6 space-y-3">
        {products.map((p) => (
          <li
            key={p.slug}
            className="rounded-card border border-noir/8 p-4 dark:border-ivory/10"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/product/${p.slug}`}
                    className="font-display text-lg hover:text-gold-deep dark:hover:text-gold"
                  >
                    {p.name}
                  </Link>
                  {p.featured && (
                    <span className="rounded-full border border-gold/50 bg-gold/10 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-gold-deep dark:text-gold">
                      featured
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[13px] opacity-55">
                  {p.brand} Â· {p.line} Â· {p.gender} Â· {p.family}
                </p>
                <p className="mt-1.5 flex flex-wrap gap-2 text-[12px]">
                  {p.sizes.map((s) => (
                    <span
                      key={s.label}
                      className={`rounded-full border px-2.5 py-0.5 tabular-nums ${
                        s.stock === 0
                          ? "border-burgundy/40 text-burgundy dark:border-rose/40 dark:text-rose"
                          : s.stock <= 3
                            ? "border-gold/50 text-gold-deep dark:text-gold"
                            : "border-noir/10 opacity-60 dark:border-ivory/15"
                      }`}
                    >
                      {s.label} Â· {money(s.price)} Â· {s.stock}
                    </span>
                  ))}
                </p>
              </div>
              <ProductToggles slug={p.slug} featured={p.featured ?? false} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
