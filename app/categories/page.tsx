import { Suspense } from "react";
import type { Metadata } from "next";
import CategoryCard, { productsByCategory } from "@/components/UI/CategoryCard";
import { getAllProducts, getCategories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse Studio by category, from heavyweight hoodies to footwear.",
  alternates: { canonical: "/categories" },
  openGraph: { url: "/categories" },
};

export default function CategoriesPage() {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <h1 className="display mb-6 px-2 text-[clamp(2.25rem,5vw,3.75rem)]">Categories</h1>
      <Suspense
        fallback={
          <div aria-hidden className="grid animate-pulse gap-3 md:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="aspect-[5/4] rounded-[32px] bg-soft" />
            ))}
          </div>
        }
      >
        <CategoryGrid />
      </Suspense>
    </main>
  );
}

async function CategoryGrid() {
  const [categories, products] = await Promise.all([getCategories(), getAllProducts()]);
  const grouped = productsByCategory(products);
  if (categories.length === 0) {
    return (
      <p className="rounded-[24px] bg-soft px-6 py-12 text-center text-muted">No categories yet.</p>
    );
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((c) => (
        <CategoryCard key={c.id} category={c} products={grouped.get(c.slug) ?? []} />
      ))}
    </div>
  );
}
