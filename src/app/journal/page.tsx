import type { Metadata } from "next";
import Link from "next/link";
import { JOURNAL_POSTS } from "@/lib/journal";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Fragrance guides, layering craft and wear tips from Vhiks Luxe — how to choose, wear and keep your scent.",
};

export default function JournalPage() {
  const [featured, ...rest] = JOURNAL_POSTS;

  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">Journal</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          Notes from
          <span className="gold-text italic"> the counter.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed opacity-70">
          Guides, craft and wear tips — everything we tell customers in person,
          written down so you can revisit it.
        </p>

        {featured && (
          <Link
            href={`/journal/${featured.slug}`}
            className="group mt-10 block overflow-hidden rounded-sheet border border-gold/35 bg-gradient-to-br from-ivory-deep to-ivory transition hover:border-gold dark:from-noir-soft dark:to-noir"
          >
            {featured.cover && (
              <div className="relative aspect-[16/8] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featured.cover}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-noir/25 to-transparent" />
              </div>
            )}
            <div className="p-7 sm:p-9">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-full border border-gold/50 px-3 py-1 text-gold-deep dark:text-gold">
                  {featured.category}
                </span>
                <span className="opacity-50">{formatDate(featured.date)}</span>
                <span className="opacity-50">{featured.readingTime}</span>
              </div>
              <h2 className="mt-4 font-display text-3xl leading-tight transition group-hover:text-gold-deep sm:text-4xl dark:group-hover:text-gold">
                {featured.title}
              </h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed opacity-65">
                {featured.excerpt}
              </p>
              <span className="mt-5 inline-block text-sm text-gold-deep transition group-hover:underline dark:text-gold">
                Read the article →
              </span>
            </div>
          </Link>
        )}

        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {rest.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/journal/${post.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-card border border-noir/8 bg-ivory-deep/50 transition hover:border-gold/50 dark:border-ivory/10 dark:bg-noir-soft"
              >
                {post.cover && (
                  <div className="relative aspect-[16/9] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.cover}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="rounded-full border border-gold/40 px-3 py-0.5 text-gold-deep dark:text-gold">
                      {post.category}
                    </span>
                    <span className="opacity-50">{post.readingTime}</span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl leading-tight">{post.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed opacity-65">
                    {post.excerpt}
                  </p>
                  <span className="mt-4 text-xs opacity-45">{formatDate(post.date)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
