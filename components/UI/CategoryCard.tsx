import Link from "next/link";
import ProductVisual from "@/components/UI/ProductVisual";
import type { Category, ProductListItem } from "@/lib/types";

const STACK = [
  "-translate-x-[38%] -rotate-[9deg] group-hover:-translate-x-[78%] group-hover:-rotate-[16deg] group-focus-visible:-translate-x-[78%] group-focus-visible:-rotate-[16deg]",
  "translate-x-[38%] rotate-[8deg] group-hover:translate-x-[78%] group-hover:rotate-[15deg] group-focus-visible:translate-x-[78%] group-focus-visible:rotate-[15deg]",
  "-translate-y-[4%] group-hover:-translate-y-[12%] group-focus-visible:-translate-y-[12%]",
];

export default function CategoryCard({
  category,
  products,
}: {
  category: Category;
  products: ProductListItem[];
}) {
  const stack = products.slice(0, 3);
  return (
    <Link
      href={`/shop?category=${category.slug}`}
      className="press group relative flex aspect-[5/4] flex-col overflow-hidden rounded-[32px] bg-soft p-6 outline-none hover:bg-soft2"
    >
      <span className="display text-[clamp(1.5rem,2.6vw,2rem)]">{category.name}</span>
      <span className="mt-1 text-[14px] text-muted">
        {category.productCount} {category.productCount === 1 ? "piece" : "pieces"}
      </span>
      <span aria-hidden className="relative mt-auto flex h-[58%] items-end justify-center">
        {stack.map((p, i) => (
          <span
            key={p.id}
            className={`absolute bottom-0 aspect-square h-full overflow-hidden rounded-[22%] shadow-[0_14px_30px_-14px_rgba(0,0,0,.45)] transition-transform duration-500 ease-[var(--ease-spring)] ${STACK[stack.length === 1 ? 2 : i] ?? ""}`}
            style={{ zIndex: i === 2 ? 3 : i + 1 }}
          >
            <ProductVisual
              image={p.image}
              silhouette={p.silhouette}
              hex={p.colors[0]?.hex ?? "#c9c9c6"}
              label={p.name}
              sizes="160px"
            />
          </span>
        ))}
      </span>
    </Link>
  );
}

export function productsByCategory(products: ProductListItem[]) {
  const map = new Map<string, ProductListItem[]>();
  for (const p of products) map.set(p.category.slug, [...(map.get(p.category.slug) ?? []), p]);
  return map;
}
