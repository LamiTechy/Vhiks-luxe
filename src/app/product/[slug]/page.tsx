import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS } from "@/lib/catalog";
import { ProductView } from "@/components/product/ProductView";
import { SITE } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) return {};
  return {
    title: `${product.name}`,
    description: product.description.slice(0, 155),
    openGraph: {
      title: `${product.name} · ${SITE.name}`,
      description: product.description.slice(0, 155),
      url: `/product/${product.slug}`,
      images: [{ url: "/icons/icon-512.png", width: 512, height: 512 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} · ${SITE.name}`,
      description: product.description.slice(0, 155),
    },
    alternates: { canonical: `/product/${product.slug}` },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductBody params={params} />
    </Suspense>
  );
}

async function ProductBody({ params }: Props) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vhiksluxe.com";
  const price = product.sizes.reduce((min, s) => Math.min(min, s.price), Infinity);
  const inStock = product.sizes.some((s) => s.stock > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    image: `${siteUrl}/icons/icon-512.png`,
    url: `${siteUrl}/product/${product.slug}`,
    brand: { "@type": "Brand", name: product.brand },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "NGN",
      price: price,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${siteUrl}/product/${product.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductView product={product} />
    </>
  );
}

function ProductSkeleton() {
  return (
    <div className="pb-44 lg:pb-24" aria-hidden>
      <div className="px-6 pt-5 sm:px-10">
        <div className="h-3 w-44 rounded-full bg-noir/5 dark:bg-ivory/10" />
      </div>
      <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-6 sm:px-10 lg:grid-cols-2 lg:gap-14">
        <div className="aspect-[4/5] rounded-sheet bg-noir/5 dark:bg-ivory/10 lg:aspect-[4/4.4]" />
        <div className="space-y-4">
          <div className="h-3 w-28 rounded-full bg-noir/5 dark:bg-ivory/10" />
          <div className="h-10 w-3/4 rounded-full bg-noir/5 dark:bg-ivory/10" />
          <div className="h-4 w-36 rounded-full bg-noir/5 dark:bg-ivory/10" />
          <div className="space-y-2 pt-3">
            <div className="h-3 w-full rounded-full bg-noir/5 dark:bg-ivory/10" />
            <div className="h-3 w-5/6 rounded-full bg-noir/5 dark:bg-ivory/10" />
            <div className="h-3 w-2/3 rounded-full bg-noir/5 dark:bg-ivory/10" />
          </div>
          <div className="h-12 w-full rounded-full bg-noir/5 dark:bg-ivory/10" />
          <div className="h-12 w-full rounded-full bg-noir/5 dark:bg-ivory/10" />
        </div>
      </div>
    </div>
  );
}
