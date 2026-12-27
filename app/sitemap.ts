import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getAllProducts, getCategories } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";

const STATIC_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/shop", priority: 0.9, changeFrequency: "daily" },
  { path: "/categories", priority: 0.7, changeFrequency: "weekly" },
  { path: "/faq", priority: 0.5, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cookies", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);
  return [
    ...STATIC_PAGES.map((page) => ({
      url: absoluteUrl(page.path),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
    ...categories
      .filter((c) => c.productCount > 0)
      .map((c) => ({
        url: absoluteUrl(`/shop?category=${c.slug}`),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ...products.map((p) => ({
      url: absoluteUrl(`/products/${p.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      ...(p.image ? { images: [p.image.url.startsWith("/") ? absoluteUrl(p.image.url) : p.image.url] } : {}),
    })),
  ];
}
