import type { Metadata } from "next";
import Link from "next/link";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Vhiks Luxe — original luxury fragrance, discovery sets and gift edits, delivered across Nigeria from Lekki Phase 1.",
};

const values = [
  {
    title: "Original or nothing",
    copy: "Every bottle is sourced from authorised distributors, sealed and batch-checked before it reaches you. Counterfeits do not survive our intake.",
  },
  {
    title: "Try before you commit",
    copy: "Discovery sets and the scent quiz exist so you spend ₦15,000 discovering your signature — not ₦120,000 guessing.",
  },
  {
    title: "Delivered like it matters",
    copy: "Same-day in Lagos, 2–4 days nationwide, free over ₦60,000. Gift wrapping and a handwritten card come standard.",
  },
];

const timeline = [
  { year: "2021", copy: "Started as a WhatsApp catalogue from a Lekki bedroom — 14 bottles, one ring light." },
  { year: "2023", copy: "Opened the Admiralty Way counter. First discovery set shipped to Abuja." },
  { year: "2025", copy: "Crossed 4,000 orders. Added the scent quiz and nationwide delivery partners." },
  { year: "2026", copy: "Vhiks Luxe online — the full catalogue, same counter standards." },
];

export default function AboutPage() {
  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">Our story</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          Fragrance is personal.
          <span className="gold-text italic"> We treat it that way.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed opacity-70">
          Vhiks Luxe is a Lagos fragrance house built on one stubborn idea:
          everyone deserves a scent that feels like theirs — original, sealed and
          delivered without drama.
        </p>

        <div className="mt-10 overflow-hidden rounded-sheet">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/about.jpg"
            alt="A perfumer measuring fragrance oil at the blending bench"
            className="aspect-[16/9] w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>

        <section className="mt-12 grid gap-4 sm:grid-cols-3">
          {values.map((v) => (
            <div
              key={v.title}
              className="rounded-card border border-noir/8 bg-ivory-deep/60 p-6 dark:border-ivory/10 dark:bg-noir-soft"
            >
              <p className="font-display text-xl">{v.title}</p>
              <p className="mt-2.5 text-sm leading-relaxed opacity-65">{v.copy}</p>
            </div>
          ))}
        </section>

        <section className="mt-14">
          <p className="label text-[9px] opacity-55">The journey</p>
          <ol className="mt-5 space-y-5 border-l border-gold/35 pl-6">
            {timeline.map((t) => (
              <li key={t.year} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold"
                />
                <p className="font-display text-lg text-gold-deep dark:text-gold">{t.year}</p>
                <p className="mt-1 text-sm leading-relaxed opacity-70">{t.copy}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14 rounded-card border border-gold/40 bg-gradient-to-br from-ivory-deep to-ivory px-6 py-9 text-center dark:from-noir-soft dark:to-noir">
          <p className="font-display text-2xl italic">Come see us</p>
          <p className="mx-auto mt-2 max-w-md text-sm opacity-65">
            {SITE.street}, {SITE.city} — Monday to Saturday, 10am–7pm. Or message
            the counter directly and we&apos;ll hold something for you.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="mist rounded-full bg-noir px-7 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
            >
              Shop the catalogue
            </Link>
            <a
              href={waLink("Hello Vhiks Luxe! I'd like to visit the counter.")}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-noir/15 px-7 py-3.5 text-sm transition hover:border-gold dark:border-ivory/20"
            >
              WhatsApp the counter
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
