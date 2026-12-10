import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach Vhiks Luxe — WhatsApp the Lekki counter, call, email or visit 14 Admiralty Way, Lekki Phase 1, Lagos.",
};

const channels = [
  {
    icon: MessageCircle,
    title: "WhatsApp",
    copy: "Fastest — usually answered in minutes.",
    action: waLink("Hello Vhiks Luxe!"),
    label: "Chat now",
    external: true,
  },
  {
    icon: Phone,
    title: "Call",
    copy: SITE.phone,
    action: `tel:+${SITE.whatsapp}`,
    label: "Call the counter",
    external: false,
  },
  {
    icon: Mail,
    title: "Email",
    copy: SITE.email,
    action: `mailto:${SITE.email}`,
    label: "Send an email",
    external: false,
  },
];

export default function ContactPage() {
  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">Contact</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          Talk to
          <span className="gold-text italic"> the counter.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed opacity-70">
          Questions about a scent, an order or a batch code — real people answer
          this, not a bot.
        </p>

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          {channels.map((c) => {
            const Icon = c.icon;
            return (
              <a
                key={c.title}
                href={c.action}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group rounded-card border border-noir/8 bg-ivory-deep/60 p-6 transition hover:border-gold/50 dark:border-ivory/10 dark:bg-noir-soft"
              >
                <Icon size={22} className="text-gold" aria-hidden />
                <p className="mt-3 font-display text-xl">{c.title}</p>
                <p className="mt-1 break-words text-sm opacity-65">{c.copy}</p>
                <span className="mt-4 inline-block text-sm text-gold-deep transition group-hover:underline dark:text-gold">
                  {c.label} →
                </span>
              </a>
            );
          })}
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-card border border-noir/8 p-6 dark:border-ivory/10">
            <MapPin size={20} className="text-gold" aria-hidden />
            <h2 className="mt-3 font-display text-xl">Visit the counter</h2>
            <p className="mt-2 text-sm leading-relaxed opacity-65">
              {SITE.street}
              <br />
              {SITE.city}, Lagos
            </p>
            <p className="mt-4 flex items-center gap-2 text-sm opacity-65">
              <Clock size={15} aria-hidden />
              Monday – Saturday, 10:00 – 19:00
            </p>
          </div>
          <div className="rounded-card border border-noir/8 p-6 dark:border-ivory/10">
            <h2 className="font-display text-xl">Order support</h2>
            <p className="mt-2 text-sm leading-relaxed opacity-65">
              Have a VK reference? Include it in your message and we&apos;ll pull
              up the order instantly — status, rider location, anything.
            </p>
            <p className="mt-4 text-sm opacity-65">
              Or look it up yourself on the{" "}
              <a href="/track" className="text-gold-deep underline underline-offset-2 dark:text-gold">
                track page
              </a>
              .
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-card border border-gold/40 bg-gradient-to-br from-ivory-deep to-ivory px-6 py-9 text-center dark:from-noir-soft dark:to-noir">
          <p className="font-display text-2xl italic">Wholesale &amp; corporate gifts</p>
          <p className="mx-auto mt-2 max-w-md text-sm opacity-65">
            Orders of 10+ bottles get dedicated pricing and custom cards. Mention
            &ldquo;bulk&rdquo; when you message us.
          </p>
          <a
            href={waLink("Hello! I'd like to discuss a bulk/corporate gift order.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mist mt-5 inline-block rounded-full bg-noir px-7 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
          >
            Enquire about bulk orders
          </a>
        </section>
      </div>
    </div>
  );
}
