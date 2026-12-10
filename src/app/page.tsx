import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { Carousel } from "@/components/home/Carousel";
import { BUDGET_CAP, PRODUCTS } from "@/lib/catalog";
import { lowestPrice } from "@/lib/search";
import type { CollectionKey, Gender } from "@/lib/types";

const lines = [
  {
    title: "Signature",
    copy: "The house classics — blends people stop you for.",
    href: "/shop?line=Signature",
  },
  {
    title: "Reserve",
    copy: "Small-batch extraits, aged longer, sprayed less.",
    href: "/shop?line=Reserve",
  },
  {
    title: "Discovery",
    copy: "Six minis. One evening. Find the one.",
    href: "/discovery",
  },
];

const inCollection = (key: CollectionKey) =>
  PRODUCTS.filter((p) => p.collections.includes(key));

const byGender = (gender: Gender) => PRODUCTS.filter((p) => p.gender === gender);

const oudEdit = PRODUCTS.filter(
  (p) => p.family === "oud" || p.tags.some((t) => t.includes("oud"))
);

const freshEdit = PRODUCTS.filter(
  (p) =>
    p.family === "fresh" ||
    p.family === "aquatic" ||
    p.tags.some((t) => /citrus|fresh/.test(t))
);

const sweetEdit = PRODUCTS.filter(
  (p) =>
    p.family === "gourmand" || p.tags.some((t) => /sweet|vanilla|gourmand/.test(t))
);

const budgetEdit = PRODUCTS.filter((p) => lowestPrice(p) < BUDGET_CAP);

export default function Home() {
  return (
    <>
      <Hero />

      <section className="px-6 pt-14 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <p className="label text-[10px] text-gold-deep dark:text-gold">The house</p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl">
            Three ways to wear Vhiks
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {lines.map((line) => (
              <Link
                key={line.title}
                href={line.href}
                className="group relative overflow-hidden rounded-card border border-noir/8 bg-ivory-deep/60 p-6 transition hover:border-gold/45 dark:border-ivory/10 dark:bg-noir-soft"
              >
                <span className="label text-[9px] text-gold-deep dark:text-gold">
                  {line.title}
                </span>
                <p className="mt-3 font-display text-xl leading-snug">{line.copy}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm text-gold-deep transition group-hover:gap-2.5 dark:text-gold">
                  Explore
                  <span aria-hidden>→</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl pt-4">
        <Carousel
          title="Bestsellers"
          subtitle="The ones that keep coming back"
          href="/shop?collection=bestsellers"
          products={inCollection("bestsellers")}
        />
        <Carousel
          title="New Arrivals"
          subtitle="Freshly uncapped"
          href="/shop?collection=new"
          products={inCollection("new")}
        />
        <Carousel
          title="For Him"
          href="/shop?gender=him"
          products={byGender("him")}
        />
        <Carousel
          title="For Her"
          href="/shop?gender=her"
          products={byGender("her")}
        />
        <Carousel
          title="Unisex"
          href="/shop?gender=unisex"
          products={byGender("unisex")}
        />
        <Carousel
          title="Oud and Arabian"
          subtitle="Resin, smoke and slow burns"
          href="/shop?family=oud"
          products={oudEdit}
        />
        <Carousel
          title="Fresh and Citrus"
          subtitle="Heat-friendly, office-safe"
          href="/shop?family=fresh,aquatic"
          products={freshEdit}
        />
        <Carousel
          title="Sweet and Gourmand"
          subtitle="Warm, edible, unmissable"
          href="/shop?family=gourmand"
          products={sweetEdit}
        />
        <Carousel
          title="Gift Sets"
          subtitle="Wrapped, boxed, ready to impress"
          href="/shop?collection=gift-sets"
          products={inCollection("gift-sets")}
        />
        <Carousel
          title="Budget Picks"
          subtitle={`Under ₦${BUDGET_CAP.toLocaleString("en-NG")}`}
          href={`/shop?maxPrice=${BUDGET_CAP}`}
          products={budgetEdit}
        />
      </div>

      <section className="px-6 pb-16 pt-8 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/quiz"
            className="block rounded-card border border-gold/40 bg-gradient-to-br from-ivory-deep to-ivory px-6 py-9 text-center transition hover:border-gold dark:from-noir-soft dark:to-noir"
          >
            <span className="label text-[9px] text-gold-deep dark:text-gold">
              Vhiks Circle
            </span>
            <p className="mt-3 font-display text-2xl italic sm:text-3xl">
              Not sure which one is yours?
            </p>
            <span className="mt-3 inline-block text-sm text-gold-deep dark:text-gold">
              Take the signature scent quiz →
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
