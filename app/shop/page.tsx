import { Suspense } from "react";
import type { Metadata } from "next";
import JsonLd from "@/components/UI/JsonLd";
import ShopWindow from "@/components/UI/ShopWindow";
import { getCategories, getProducts } from "@/lib/catalog";
import { filtersFromParams, toProductQuery } from "@/lib/shopFilters";
import { itemList } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Shop",
  description: "Every Studio piece in one place: hoodies, tops, bottoms, outerwear, footwear.",
  alternates: { canonical: "/shop" },
  openGraph: { url: "/shop" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <h1 className="display mb-6 px-2 text-[clamp(2.25rem,5vw,3.75rem)]">Shop</h1>
      <Suspense
        fallback={<div aria-hidden className="h-[70vh] animate-pulse rounded-[40px] bg-soft" />}
      >
        <ShopContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ShopContent({ searchParams }: { searchParams: SearchParams }) {
  const filters = filtersFromParams(await searchParams);
  const [categories, initial] = await Promise.all([
    getCategories(),
    getProducts(toProductQuery(filters)),
  ]);
  const listName = categories.find((c) => c.slug === filters.category)?.name ?? "Shop";
  return (
    <>
      <JsonLd data={itemList(listName, initial.items)} />
      <ShopWindow
        key={JSON.stringify(filters)}
        categories={categories}
        initial={initial}
        initialFilters={filters}
        syncUrl
      />
    </>
  );
}
