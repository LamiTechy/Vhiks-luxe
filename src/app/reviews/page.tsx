import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { listReviews } from "@/lib/admin-data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Reviews",
  description:
    "Verified reviews from Vhiks Luxe customers — ratings, scent feedback and delivery experiences across Nigeria.",
};

export const instant = false;

export default async function ReviewsPage() {
  const reviews = (await listReviews())
    .filter((r) => r.verified)
    .slice(0, 24);
  const avg =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">Reviews</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          What people say
          <span className="gold-text italic"> after wearing it.</span>
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="flex gap-0.5" aria-label={`${avg.toFixed(1)} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={18}
                aria-hidden
                className={n <= Math.round(avg) ? "fill-gold text-gold" : "text-noir/25 dark:text-ivory/25"}
              />
            ))}
          </span>
          <span className="text-sm opacity-65">
            {avg.toFixed(1)} average · {reviews.length} verified reviews
          </span>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {reviews.map((r) => (
            <li
              key={r.id}
              className="flex flex-col rounded-card border border-noir/8 bg-ivory-deep/50 p-6 dark:border-ivory/10 dark:bg-noir-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{r.author}</p>
                  <Link
                    href={`/product/${r.productSlug}`}
                    className="text-[13px] text-gold-deep underline underline-offset-2 dark:text-gold"
                  >
                    {r.productName}
                  </Link>
                </div>
                <span className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={13}
                      aria-hidden
                      className={n <= r.rating ? "fill-gold text-gold" : "text-noir/25 dark:text-ivory/25"}
                    />
                  ))}
                </span>
              </div>
              <p className="mt-3 font-display text-lg">{r.title}</p>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed opacity-70">{r.body}</p>
              <p className="mt-4 text-xs opacity-45">
                <span className="text-emerald-700 dark:text-emerald-400">Verified purchase</span>
                {" · "}{formatDate(r.date)}
              </p>
            </li>
          ))}
        </ul>

        {reviews.length === 0 && (
          <p className="mt-10 rounded-card border border-dashed border-noir/15 px-4 py-12 text-center text-sm opacity-55 dark:border-ivory/15">
            No reviews yet — yours could be the first.
          </p>
        )}

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="mist rounded-full bg-noir px-7 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
          >
            Shop reviewed scents
          </Link>
          <Link
            href="/product/noir-oud"
            className="rounded-full border border-noir/15 px-7 py-3.5 text-sm transition hover:border-gold dark:border-ivory/20"
          >
            Read the top-rated one
          </Link>
        </div>
      </div>
    </div>
  );
}
