import type { Metadata } from "next";
import Link from "next/link";
import { Gift, Heart, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Gift Finder",
  description:
    "The right fragrance, at the right budget. Shop Vhiks Luxe gift edits for birthdays, weddings and owambes.",
};

const bands = [
  {
    title: "Under ₦30,000",
    copy: "Travel sprays and minis that still land.",
    href: "/shop?maxPrice=30000&occasion=gifting",
  },
  {
    title: "₦30,000 – ₦60,000",
    copy: "Full bottles with everyday range.",
    href: "/shop?minPrice=30000&maxPrice=60000&occasion=gifting",
  },
  {
    title: "Above ₦60,000",
    copy: "Extrait and reserve — the statement gift.",
    href: "/shop?minPrice=60000&occasion=gifting",
  },
];

const moments = [
  { label: "Gift sets", href: "/shop?collection=gift-sets", icon: Gift },
  { label: "Wedding favours", href: "/shop?occasion=wedding", icon: Heart },
  { label: "Signature picks", href: "/quiz", icon: Sparkles },
];

export default function GiftFinderPage() {
  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">The gift edit</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          Find a gift they’ll
          <span className="gold-text italic"> remember</span>
        </h1>
        <p className="mt-4 max-w-lg text-[15px] leading-relaxed opacity-70">
          Pick a budget, pick a moment — we’ll take you to scents that fit both.
          Gift wrapping and a handwritten card come free on every set.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {bands.map((band) => (
            <Link
              key={band.title}
              href={band.href}
              className="group rounded-card border border-noir/8 bg-ivory-deep/60 p-6 transition hover:border-gold/50 dark:border-ivory/10 dark:bg-noir-soft"
            >
              <p className="font-display text-2xl leading-tight">{band.title}</p>
              <p className="mt-2.5 text-sm opacity-65">{band.copy}</p>
              <span className="mt-5 inline-block text-sm text-gold-deep transition group-hover:underline dark:text-gold">
                Shop this band →
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-12">
          <p className="label text-[9px] opacity-55">By moment</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {moments.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.label}
                  href={m.href}
                  className="flex items-center gap-2 rounded-full border border-gold/45 px-5 py-3 text-sm transition hover:bg-gold/10"
                >
                  <Icon size={15} className="text-gold" aria-hidden />
                  {m.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-14 rounded-card border border-gold/40 bg-gradient-to-br from-ivory-deep to-ivory px-6 py-9 text-center dark:from-noir-soft dark:to-noir">
          <p className="font-display text-2xl italic">Buying for someone else?</p>
          <p className="mx-auto mt-2 max-w-sm text-sm opacity-65">
            Answer four questions and we’ll match them to three scents — with the
            reason each one fits.
          </p>
          <Link
            href="/quiz"
            className="mist mt-5 inline-block rounded-full bg-noir px-7 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
          >
            Start the gift quiz
          </Link>
        </div>
      </div>
    </div>
  );
}
