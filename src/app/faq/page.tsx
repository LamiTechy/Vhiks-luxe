import type { Metadata } from "next";
import Link from "next/link";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers on authenticity, delivery, returns, payments and gift wrapping — Vhiks Luxe frequently asked questions.",
};

const groups: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: "Authenticity & quality",
    items: [
      {
        q: "Are your perfumes original?",
        a: "Yes — every bottle is sourced from authorised distributors, batch-checked at intake and sealed until dispatch. If a bottle fails your inspection within 7 days, we collect and refund in full.",
      },
      {
        q: "How do I verify a bottle myself?",
        a: "Find the batch code on the box or bottle base and send it to us on WhatsApp. We'll confirm it against the producer's record within the hour during counter hours.",
      },
      {
        q: "Do you sell decants or testers?",
        a: "We sell official discovery sets (3×8ml and 5×8ml) — not loose decants. Testers only appear when clearly labelled as such, at a discount.",
      },
    ],
  },
  {
    title: "Orders & payment",
    items: [
      {
        q: "Which payment methods do you accept?",
        a: "Card and bank transfer through Paystack at checkout, instant transfer to the account shown on the order page, or pay-on-delivery for Lagos addresses.",
      },
      {
        q: "Can I modify or cancel my order?",
        a: "Message us with your VK reference before you get the 'packed' update — after that the rider already has it.",
      },
      {
        q: "Do you offer a payment plan?",
        a: "Not yet. Watch the Vhiks Circle newsletter — instalment options are on the 2027 roadmap.",
      },
    ],
  },
  {
    title: "Delivery & returns",
    items: [
      {
        q: "How long does delivery take?",
        a: "Lagos same-day for orders before 2pm; nationwide 2–4 working days. Free over ₦60,000.",
      },
      {
        q: "Can I return a fragrance I don't like?",
        a: "Sealed bottles can be exchanged within 7 days for another scent of equal value. Opened bottles fall under the authenticity window only — that's standard across fragrance retail.",
      },
      {
        q: "Do you deliver outside Nigeria?",
        a: "Not currently. We ship to every Nigerian state through our delivery partners.",
      },
    ],
  },
  {
    title: "Gifting",
    items: [
      {
        q: "Is gift wrapping really free?",
        a: "Yes — matte black wrap, gold seal and a handwritten card on every gift order. Add your message at checkout.",
      },
      {
        q: "Can I send a gift without the price showing?",
        a: "Always. Dispatch messages and packing slips never include prices when the order is marked as a gift.",
      },
      {
        q: "How do I pick a scent for someone else?",
        a: "Take the gift quiz — four questions, three matches with the reason each fits.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-3xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">FAQ</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          Everything people
          <span className="gold-text italic"> ask us.</span>
        </h1>

        <div className="mt-10 space-y-10">
          {groups.map((g) => (
            <section key={g.title}>
              <h2 className="font-display text-2xl">{g.title}</h2>
              <dl className="mt-4 divide-y divide-noir/8 dark:divide-ivory/10">
                {g.items.map((item) => (
                  <div key={item.q} className="py-4">
                    <dt className="font-medium">{item.q}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed opacity-70">{item.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>

        <section className="mt-14 rounded-card border border-gold/40 bg-gradient-to-br from-ivory-deep to-ivory px-6 py-9 text-center dark:from-noir-soft dark:to-noir">
          <p className="font-display text-2xl italic">Still stuck?</p>
          <p className="mx-auto mt-2 max-w-sm text-sm opacity-65">
            The counter answers WhatsApp in minutes during opening hours —
            usually with a recommendation attached.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href={waLink("Hello Vhiks Luxe! I have a question:")}
              target="_blank"
              rel="noopener noreferrer"
              className="mist rounded-full bg-noir px-7 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
            >
              WhatsApp us
            </a>
            <Link
              href="/contact"
              className="rounded-full border border-noir/15 px-7 py-3.5 text-sm transition hover:border-gold dark:border-ivory/20"
            >
              Other ways to reach us
            </Link>
          </div>
          <p className="mt-4 text-xs opacity-50">
            {SITE.email} · {SITE.phone}
          </p>
        </section>
      </div>
    </div>
  );
}
