import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { JOURNAL_POSTS, getPost } from "@/lib/journal";
import { formatDate } from "@/lib/format";

export function generateStaticParams() {
  return JOURNAL_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Article not found" };
  return { title: post.title, description: post.excerpt };
}

export default function JournalArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleBody params={params} />
    </Suspense>
  );
}

async function ArticleBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <article className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/journal"
          className="inline-flex items-center gap-1.5 text-sm opacity-60 transition hover:text-gold-deep dark:hover:text-gold"
        >
          <ArrowLeft size={15} aria-hidden />
          All articles
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-full border border-gold/50 px-3 py-1 text-gold-deep dark:text-gold">
            {post.category}
          </span>
          <span className="opacity-50">{formatDate(post.date)}</span>
          <span className="opacity-50">{post.readingTime}</span>
        </div>

        <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed opacity-70">{post.excerpt}</p>

        {post.cover && (
          <div className="mt-8 overflow-hidden rounded-sheet">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.cover}
              alt=""
              className="aspect-[16/9] w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </div>
        )}

        <div className="mt-10 space-y-8 border-t border-noir/8 pt-8 dark:border-ivory/10">
          {post.body.map((section, i) => (
            <section key={i}>
              {section.heading && (
                <h2 className="font-display text-2xl">{section.heading}</h2>
              )}
              <div className={section.heading ? "mt-3 space-y-4" : "space-y-4"}>
                {section.paragraphs.map((p, j) => (
                  <p key={j} className="text-[15px] leading-relaxed opacity-75">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-card border border-gold/40 bg-gradient-to-br from-ivory-deep to-ivory px-6 py-8 text-center dark:from-noir-soft dark:to-noir">
          <p className="font-display text-2xl italic">Ready to find yours?</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/quiz"
              className="mist rounded-full bg-noir px-7 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
            >
              Take the scent quiz
            </Link>
            <Link
              href="/shop"
              className="rounded-full border border-noir/15 px-7 py-3.5 text-sm transition hover:border-gold dark:border-ivory/20"
            >
              Browse the shop
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

function ArticleSkeleton() {
  return (
    <article className="px-6 pb-24 pt-8 sm:px-10" aria-hidden>
      <div className="mx-auto max-w-3xl">
        <div className="h-4 w-24 rounded-full bg-noir/5 dark:bg-ivory/10" />
        <div className="mt-7 flex gap-3">
          <div className="h-6 w-24 rounded-full bg-noir/5 dark:bg-ivory/10" />
          <div className="h-6 w-20 rounded-full bg-noir/5 dark:bg-ivory/10" />
        </div>
        <div className="mt-5 h-11 w-4/5 rounded-full bg-noir/5 dark:bg-ivory/10" />
        <div className="mt-4 h-4 w-full rounded-full bg-noir/5 dark:bg-ivory/10" />
        <div className="mt-2.5 h-4 w-2/3 rounded-full bg-noir/5 dark:bg-ivory/10" />
        <div className="mt-8 aspect-[16/9] w-full rounded-sheet bg-noir/5 dark:bg-ivory/10" />
        <div className="mt-10 space-y-3 border-t border-noir/8 pt-8 dark:border-ivory/10">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`h-3.5 rounded-full bg-noir/5 dark:bg-ivory/10 ${i % 3 === 2 ? "w-5/6" : "w-full"}`}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
