import type { Metadata } from "next";
import Link from "next/link";
import { DELIVERY_METHODS } from "@/lib/checkout";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/promos";
import { money } from "@/lib/format";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Delivery",
  description:
    "Vhiks Luxe delivery — Lagos same-day, nationwide 2–4 days, pickup in Lekki. Free over ₦60,000.",
};

const steps = [
  { title: "You order", copy: "Pay online with card, transfer or on delivery (Lagos), or reserve for pickup." },
  { title: "We pack", copy: "Seal check, bubble wrap, gift card if requested — photographed before it leaves." },
  { title: "You track", copy: "A WhatsApp message with your VK reference. Look it up on /track any time." },
  { title: "You receive", copy: "Signature on delivery for high-value orders. Open within 7 days for the authenticity window." },
];

export default function DeliveryPage() {
  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">Delivery</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          From our counter to
          <span className="gold-text italic"> your door.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed opacity-70">
          Free nationwide delivery on orders over{" "}
          <strong className="font-semibold">{money(FREE_DELIVERY_THRESHOLD)}</strong>{" "}
          — because the bottle should be the only thing you pay shipping on.
        </p>

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          {DELIVERY_METHODS.map((m) => (
            <div
              key={m.id}
              className="rounded-card border border-noir/8 bg-ivory-deep/60 p-6 dark:border-ivory/10 dark:bg-noir-soft"
            >
              <p className="font-display text-xl">{m.label}</p>
              <p className="mt-2 font-semibold text-gold-deep dark:text-gold">
                {m.fee === 0 ? "Free" : money(m.fee)}
              </p>
              <p className="mt-2 text-sm leading-relaxed opacity-65">{m.hint}</p>
            </div>
          ))}
        </section>

        <section className="mt-12">
          <p className="label text-[9px] opacity-55">How it works</p>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className="rounded-card border border-noir/8 p-5 dark:border-ivory/10"
              >
                <span className="font-display text-2xl text-gold">{i + 1}</span>
                <p className="mt-1.5 font-medium">{s.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed opacity-65">{s.copy}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12 grid gap-6 sm:grid-cols-2">
          <div className="rounded-card border border-noir/8 p-6 dark:border-ivory/10">
            <h2 className="font-display text-xl">Pickup in Lekki</h2>
            <p className="mt-2 text-sm leading-relaxed opacity-65">
              {SITE.street}, {SITE.city}. Free — choose pickup at checkout and
              we&apos;ll have it wrapped and waiting. Mon–Sat, 10am–7pm.
            </p>
          </div>
          <div className="rounded-card border border-noir/8 p-6 dark:border-ivory/10">
            <h2 className="font-display text-xl">Delays &amp; issues</h2>
            <p className="mt-2 text-sm leading-relaxed opacity-65">
              Lagos traffic happens. If your order is more than a day past its
              window, message us with your VK reference and we&apos;ll chase the
              rider live.
            </p>
            <a
              href={waLink("Hello! I'd like an update on my Vhiks Luxe order.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm text-gold-deep underline underline-offset-2 dark:text-gold"
            >
              WhatsApp support →
            </a>
          </div>
        </section>

        <div className="mt-12">
          <Link
            href="/track"
            className="mist inline-block rounded-full bg-noir px-7 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
          >
            Track an order
          </Link>
        </div>
      </div>
    </div>
  );
}
