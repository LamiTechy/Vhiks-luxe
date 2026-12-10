import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { listReviews } from "@/lib/admin-data";
import { ReviewActions } from "./ReviewActions";

export const metadata: Metadata = { title: "Reviews" };
export const instant = false;

export default function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  return <ReviewsBody searchParams={searchParams} />;
}

async function ReviewsBody({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { filter } = await searchParams;
  const pending = filter === "pending";
  const reviews = await listReviews(pending ? "pending" : "all");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Reviews</h1>
          <p className="mt-1 text-sm opacity-60">
            Moderation controls what the storefront shows as verified.
          </p>
        </div>
        <nav className="flex gap-2" aria-label="Filter">
          <a
            href="/admin/reviews"
            className={`rounded-full border px-4 py-1.5 text-[13px] transition ${
              !pending
                ? "border-gold bg-gold/15 text-gold-deep dark:text-gold"
                : "border-noir/12 dark:border-ivory/15"
            }`}
          >
            All
          </a>
          <a
            href="/admin/reviews?filter=pending"
            className={`rounded-full border px-4 py-1.5 text-[13px] transition ${
              pending
                ? "border-gold bg-gold/15 text-gold-deep dark:text-gold"
                : "border-noir/12 dark:border-ivory/15"
            }`}
          >
            Pending
          </a>
        </nav>
      </div>

      {reviews.length === 0 ? (
        <p className="mt-8 rounded-card border border-dashed border-noir/15 px-4 py-12 text-center text-sm opacity-55 dark:border-ivory/15">
          Nothing to moderate.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {reviews.map((r) => (
            <li
              key={r.id}
              className="rounded-card border border-noir/8 p-4 dark:border-ivory/10"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-medium">{r.author}</span>
                    <span className="text-[12px] tabular-nums text-gold">
                      {"â˜…".repeat(r.rating)}
                      <span className="opacity-30">{"â˜…".repeat(5 - r.rating)}</span>
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${
                        r.verified
                          ? "border-emerald-600/40 text-emerald-700 dark:text-emerald-400"
                          : "border-gold/50 text-gold-deep dark:text-gold"
                      }`}
                    >
                      {r.verified ? "verified" : "pending"}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] opacity-55">
                    <Link
                      href={`/product/${r.productSlug}`}
                      className="underline underline-offset-2 hover:text-gold-deep dark:hover:text-gold"
                    >
                      {r.productName}
                    </Link>{" "}
                    Â· {formatDate(r.date)}
                  </p>
                  <p className="mt-2 font-display text-lg">{r.title}</p>
                  <p className="mt-1 text-sm leading-relaxed opacity-75">{r.body}</p>
                </div>
                <ReviewActions id={r.id} verified={r.verified} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
