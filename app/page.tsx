import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import HeroTile from "@/components/UI/HeroTile";
import ShopWindow from "@/components/UI/ShopWindow";
import TypingSearch from "@/components/UI/TypingSearch";
import CategoryCard, { productsByCategory } from "@/components/UI/CategoryCard";
import { getAllProducts, getCategories, getProducts } from "@/lib/catalog";
import { ksh } from "@/lib/money";
import { DEFAULT_FILTERS, toProductQuery } from "@/lib/shopFilters";
import type { ProductListItem } from "@/lib/types";

const HERO = {
  hoodie: "washed-olive-hoodie",
  runner: "sculpted-sole-runner",
  canvas: "high-top-canvas",
};

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { url: "/" } };

export default function HomePage() {
  return (
    <main>
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}

async function HomeContent() {
  const [products, categories, firstPage] = await Promise.all([
    getAllProducts(),
    getCategories(),
    getProducts(toProductQuery(DEFAULT_FILTERS)),
  ]);
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const tile = (slug: string, index: number) => {
    const product = bySlug.get(slug);
    return product ? <HeroTile product={product} index={index} /> : null;
  };
  const lowest = products.reduce<number | null>(
    (min, p) => (min === null || p.price < min ? p.price : min),
    null,
  );
  const grouped = productsByCategory(products);
  const trio = [...categories]
    .filter((c) => c.productCount > 0)
    .sort((a, b) => b.productCount - a.productCount || a.position - b.position)
    .slice(0, 3);

  return (
    <>
      <section className="wrap pb-14 pt-12 text-center sm:pt-20 md:pb-20">
        <h1 className="display mx-auto max-w-[13ch] text-[clamp(2.7rem,8.6vw,7.6rem)] leading-[1.02] tracking-[-0.035em]">
          Heavy {tile(HERO.hoodie, 0)} cotton, quiet {tile(HERO.runner, 1)} soles, cut{" "}
          {tile(HERO.canvas, 2)} to last.
        </h1>
        {products.length > 0 && (
          <p className="mx-auto mt-7 max-w-xl text-[clamp(1rem,1.6vw,1.15rem)] leading-relaxed text-muted">
            {products.length} {products.length === 1 ? "piece" : "pieces"} in the current drop
            {lowest !== null ? `, from ${ksh(lowest)}` : ""}. Heavyweight fleece, clean tees and
            sneakers you can wear every day.
          </p>
        )}
        <div className="mt-8 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <Link
            href="#shop"
            className="press inline-flex h-12 items-center rounded-full bg-ink px-7 text-[15px] font-medium text-white hover:bg-black"
          >
            Shop the drop
          </Link>
          <Link
            href="/categories"
            className="press inline-flex h-12 items-center rounded-full bg-soft px-7 text-[15px] font-medium hover:bg-soft2"
          >
            Browse categories
          </Link>
        </div>
      </section>

      <div className="wrap">
        <ShopWindow categories={categories} initial={firstPage} initialFilters={DEFAULT_FILTERS} />
      </div>

      <section className="wrap py-16 md:py-24" aria-label="Search">
        <TypingSearch phrases={pickPhrases(products)} />
      </section>

      {trio.length > 0 && (
        <section className="wrap" aria-labelledby="trio-heading">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="trio-heading" className="display text-[clamp(1.75rem,3.6vw,2.75rem)]">
              Start with a category
            </h2>
            <Link
              href="/categories"
              className="press shrink-0 rounded-full px-3 py-2 text-[14.5px] font-medium text-muted hover:bg-soft hover:text-ink"
            >
              All categories
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {trio.map((c) => (
              <CategoryCard key={c.id} category={c} products={grouped.get(c.slug) ?? []} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function pickPhrases(products: ProductListItem[]) {
  const seen = new Set<string>();
  const phrases: string[] = [];
  for (const p of products) {
    if (seen.has(p.category.slug)) continue;
    seen.add(p.category.slug);
    phrases.push(p.name.toLowerCase());
  }
  return phrases.slice(0, 6);
}

function HomeSkeleton() {
  return (
    <div aria-hidden className="wrap animate-pulse pt-20">
      <div className="mx-auto h-24 max-w-3xl rounded-[28px] bg-soft" />
      <div className="mx-auto mt-4 h-24 max-w-2xl rounded-[28px] bg-soft" />
      <div className="mt-16 h-[60vh] rounded-[40px] bg-soft" />
    </div>
  );
}
