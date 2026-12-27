import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/UI/JsonLd";
import ProductDetailView from "@/components/UI/ProductDetailView";
import { getAllProducts, getProduct } from "@/lib/catalog";
import { ksh } from "@/lib/money";
import { breadcrumbs, product as productJsonLd } from "@/lib/structuredData";

type Params = Promise<{ slug: string }>;

export const instant = false;

export async function generateStaticParams() {
  const products = await getAllProducts();
  if (products.length === 0) return [{ slug: "no-products-at-build" }];
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Product not found", robots: { index: false } };

  const path = `/products/${product.slug}`;
  const description = `${product.name}: ${product.description}. ${ksh(product.price)} at Studio.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, title: product.name, description },
    twitter: { card: "summary_large_image", title: product.name, description },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  return (
    <main className="wrap pb-28 pt-6 sm:pt-10 md:pb-10">
      <JsonLd
        data={[
          productJsonLd(product),
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: product.category.name, path: `/shop?category=${product.category.slug}` },
            { name: product.name, path: `/products/${product.slug}` },
          ]),
        ]}
      />
      <ProductDetailView initial={product} />
    </main>
  );
}
