import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, PackageCheck, ShieldCheck, ScanLine } from "lucide-react";

export const metadata: Metadata = {
  title: "Authenticity",
  description:
    "How Vhiks Luxe sources, batch-checks and seals every bottle — and what to do if you ever doubt one.",
};

const checks = [
  {
    icon: ShieldCheck,
    title: "Authorised sourcing",
    copy: "We buy from brand-appointed distributors and duty-free channels only. No grey-market pallets, no 'inspired by' stock.",
  },
  {
    icon: ScanLine,
    title: "Batch code verification",
    copy: "Every incoming bottle's batch code is checked against the producer's record. Codes that don't resolve don't enter the catalogue.",
  },
  {
    icon: PackageCheck,
    title: "Seal integrity at dispatch",
    copy: "Cellophane, cap seal and box condition are photographed before packing. The photo goes out with your dispatch message.",
  },
  {
    icon: BadgeCheck,
    title: "7-day authenticity window",
    copy: "Open the box within 7 days of delivery. If anything reads wrong, we collect it at our cost and refund in full.",
  },
];

const redFlags = [
  "The batch code is missing, scratched off or printed on a sticker.",
  "The liquid is cloudy or has separated into layers.",
  "The spray nozzle drips instead of producing a fine mist.",
  "The box has no importer label for the Nigerian market.",
];

export default function AuthenticityPage() {
  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">Authenticity</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          Original, sealed,
          <span className="gold-text italic"> or we refund it.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed opacity-70">
          The Nigerian fragrance market is flooded with fakes. Our entire intake
          process exists to make sure none of them reach your shelf.
        </p>

        <div className="mt-10 overflow-hidden rounded-sheet">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/authenticity.jpg"
            alt="A sealed perfume bottle photographed during intake inspection"
            className="aspect-[16/9] w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>

        <section className="mt-12 grid gap-4 sm:grid-cols-2">
          {checks.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.title}
                className="rounded-card border border-noir/8 bg-ivory-deep/60 p-6 dark:border-ivory/10 dark:bg-noir-soft"
              >
                <Icon size={22} className="text-gold" aria-hidden />
                <p className="mt-3 font-display text-xl">{c.title}</p>
                <p className="mt-2 text-sm leading-relaxed opacity-65">{c.copy}</p>
              </div>
            );
          })}
        </section>

        <section className="mt-12 rounded-card border border-burgundy/30 bg-burgundy/5 p-6 dark:border-rose/30">
          <p className="label text-[9px] text-burgundy dark:text-rose">
            Red flags on any bottle
          </p>
          <ul className="mt-4 space-y-2.5">
            {redFlags.map((f) => (
              <li key={f} className="flex gap-2.5 text-sm leading-relaxed opacity-75">
                <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-burgundy dark:bg-rose" />
                {f}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl">What to do if you&apos;re unsure</h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed opacity-70">
            Send us the batch code and a photo of the bottle through WhatsApp.
            We&apos;ll verify it within the hour during counter hours — and if it
            fails, we collect and refund, no debate.
          </p>
          <Link
            href="/contact"
            className="mist mt-5 inline-block rounded-full bg-noir px-7 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
          >
            Contact the team
          </Link>
        </section>
      </div>
    </div>
  );
}
