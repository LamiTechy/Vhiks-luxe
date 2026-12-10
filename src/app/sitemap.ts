import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/catalog";
import { JOURNAL_POSTS } from "@/lib/journal";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/scent-list`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/quiz`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/discovery`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/gift-finder`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/journal`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/authenticity`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/delivery`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/reviews`, lastModified: now, changeFrequency: "daily", priority: 0.6 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/track`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const products: MetadataRoute.Sitemap = PRODUCTS.map((p) => ({
    url: `${base}/product/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const articles: MetadataRoute.Sitemap = JOURNAL_POSTS.map((p) => ({
    url: `${base}/journal/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: "yearly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...products, ...articles];
}
