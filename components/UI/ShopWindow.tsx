"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import ProductCard from "@/components/UI/ProductCard";
import CategorySizeGuide from "@/components/UI/CategorySizeGuide";
import { ksh } from "@/lib/money";
import { toSearchParams } from "@/lib/query";
import { PAGE_SIZE, SORTS, UNDER_3K, toProductQuery, type ShopFilters } from "@/lib/shopFilters";
import type { Category, Page, ProductListItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useGetProductsQuery } from "@/store/services/catalogApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

const FOOTWEAR = "footwear";
const MORE = new Set([FOOTWEAR, "accessories"]);

interface ShopWindowProps {
  categories: Category[];
  initial: Page<ProductListItem>;
  initialFilters: ShopFilters;
  syncUrl?: boolean;
  headingLevel?: "h1" | "h2";
}

export default function ShopWindow({
  categories,
  initial,
  initialFilters,
  syncUrl,
  headingLevel = "h2",
}: ShopWindowProps) {
  const [filters, setFilters] = useState(initialFilters);
  const [pages, setPages] = useState(1);
  const [changed, setChanged] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const filterKey = JSON.stringify(filters);

  const update = (patch: Partial<ShopFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPages(1);
    setChanged(true);
  };

  useEffect(() => {
    if (!syncUrl || !changed) return;
    const query = toSearchParams({
      category: filters.category,
      onSale: filters.onSale,
      maxPrice: filters.maxPrice,
      sort: filters.sort === "latest" ? null : filters.sort,
    });
    window.history.replaceState(null, "", `/shop${query}`);
  }, [syncUrl, changed, filters]);

  const first = useGetProductsQuery(toProductQuery(filters));
  const firstPage = first.data ?? (changed ? undefined : initial);
  const total = firstPage?.total ?? 0;
  const shown = Math.min(pages * PAGE_SIZE, total);

  const clothing = categories.filter((c) => !MORE.has(c.slug));
  const more = categories.filter((c) => MORE.has(c.slug));
  const hasFootwear = categories.some((c) => c.slug === FOOTWEAR);
  const department = filters.category === FOOTWEAR ? "footwear" : "clothing";
  const Heading = headingLevel;

  return (
    <section
      id="shop"
      aria-labelledby="shop-heading"
      className="scroll-mt-20 rounded-[40px] bg-soft p-2 sm:p-3"
    >
      <div className="rounded-[32px] bg-white px-4 pb-6 pt-4 shadow-[0_1px_2px_rgba(0,0,0,.04)] sm:px-7 sm:pb-8 sm:pt-6">
        <Heading id="shop-heading" className="sr-only">
          Shop
        </Heading>
        <div role="tablist" aria-label="Department" className="flex gap-1 border-b border-line">
          {[
            { value: "clothing", label: "Clothing", onSelect: () => update({ category: null }) },
            ...(hasFootwear
              ? [
                  {
                    value: "footwear",
                    label: "Footwear",
                    onSelect: () => update({ category: FOOTWEAR }),
                  },
                ]
              : []),
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={department === tab.value}
              onClick={tab.onSelect}
              className={cn(
                "press relative -mb-px px-3 pb-3 pt-1 text-[15px] font-medium text-dim hover:text-ink",
                department === tab.value && "text-ink",
              )}
            >
              {tab.label}
              {department === tab.value && (
                <motion.span
                  layoutId="dept-underline"
                  className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-ink"
                  transition={{ type: "spring", stiffness: 500, damping: 34 }}
                />
              )}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-6 py-6 md:grid-cols-4">
          <Column title="Categories">
            <FilterLink
              active={filters.category === null}
              onClick={() => update({ category: null })}
            >
              Everything
            </FilterLink>
            {clothing.map((c) => (
              <FilterLink
                key={c.id}
                active={filters.category === c.slug}
                onClick={() => update({ category: filters.category === c.slug ? null : c.slug })}
                count={c.productCount}
              >
                {c.name}
              </FilterLink>
            ))}
          </Column>
          <Column title="Footwear & more">
            {more.map((c) => (
              <FilterLink
                key={c.id}
                active={filters.category === c.slug}
                onClick={() => update({ category: filters.category === c.slug ? null : c.slug })}
                count={c.productCount}
              >
                {c.name}
              </FilterLink>
            ))}
          </Column>
          <Column title="Offers">
            <FilterLink active={filters.onSale} onClick={() => update({ onSale: !filters.onSale })}>
              On sale today
            </FilterLink>
            <FilterLink
              active={filters.maxPrice === UNDER_3K}
              onClick={() => update({ maxPrice: filters.maxPrice === UNDER_3K ? null : UNDER_3K })}
            >
              Under {ksh(3000)}
            </FilterLink>
          </Column>
          <Column title="Service">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="press -mx-2 rounded-full px-2 py-1 text-left text-[14.5px] text-muted hover:bg-soft hover:text-ink"
            >
              Size guide
            </button>
            <Link
              href="/wishlist"
              className="press -mx-2 rounded-full px-2 py-1 text-[14.5px] text-muted hover:bg-soft hover:text-ink"
            >
              Wishlist
            </Link>
          </Column>
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-5 lg:flex-row lg:items-center">
          <div
            role="radiogroup"
            aria-label="Show"
            className="inline-grid w-max grid-cols-2 rounded-full bg-soft p-1"
          >
            {[
              { value: false, label: "All" },
              { value: true, label: "On sale" },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={filters.onSale === option.value}
                onClick={() => update({ onSale: option.value })}
                className={cn(
                  "press relative h-9 rounded-full px-4 text-[13.5px] font-medium text-muted",
                  filters.onSale === option.value && "text-ink",
                )}
              >
                {filters.onSale === option.value && (
                  <motion.span
                    layoutId="sale-pill"
                    className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,.08)]"
                    transition={{ type: "spring", stiffness: 520, damping: 36 }}
                  />
                )}
                <span className="relative">{option.label}</span>
              </button>
            ))}
          </div>
          <div
            role="radiogroup"
            aria-label="Sort"
            className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1"
          >
            {SORTS.map((s) => (
              <button
                key={s.value}
                type="button"
                role="radio"
                aria-checked={filters.sort === s.value}
                onClick={() => update({ sort: s.value })}
                className={cn(
                  "press h-9 shrink-0 rounded-full px-3.5 text-[13.5px] font-medium text-muted hover:text-ink",
                  filters.sort === s.value && "bg-soft text-ink",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
          <p className="text-[13.5px] tabular-nums text-dim lg:ml-auto" aria-live="polite">
            {firstPage ? `${shown} of ${total}` : "Loading…"}
          </p>
        </div>

        <div className="mt-5">
          {first.error && !firstPage ? (
            <p
              role="alert"
              className="rounded-[20px] bg-soft px-5 py-10 text-center text-[14.5px] text-muted"
            >
              {getApiErrorMessage(first.error, "Could not load products.")}
            </p>
          ) : firstPage && firstPage.total === 0 ? (
            <div className="rounded-[24px] bg-soft px-5 py-14 text-center">
              <p className="display text-[22px]">Nothing matches these filters</p>
              <button
                type="button"
                onClick={() => update({ category: null, onSale: false, maxPrice: null })}
                className="press mt-4 inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-white"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div
              key={filterKey}
              className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4"
            >
              {firstPage ? (
                <Cards items={firstPage.items} animate={changed} priority={!changed} />
              ) : (
                <Skeletons />
              )}
              {Array.from({ length: pages - 1 }, (_, i) => (
                <MorePage key={i + 2} filters={filters} page={i + 2} />
              ))}
            </div>
          )}
          {firstPage && shown < total && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setPages((p) => p + 1)}
                className="press h-11 rounded-full bg-soft px-6 text-[14px] font-medium hover:bg-soft2"
              >
                Show more
              </button>
            </div>
          )}
        </div>
      </div>
      <CategorySizeGuide
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        categories={categories}
        initialSlug={filters.category}
      />
    </section>
  );
}

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-[13px] text-dim">{title}</h3>
      <div className="flex flex-col items-start gap-0.5">{children}</div>
    </div>
  );
}

function FilterLink({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "press -mx-2 inline-flex items-baseline gap-1.5 rounded-full px-2 py-1 text-left text-[14.5px] text-muted hover:bg-soft hover:text-ink",
        active && "bg-soft font-medium text-ink",
      )}
    >
      {children}
      {count !== undefined && <span className="text-[12px] tabular-nums text-dim">{count}</span>}
    </button>
  );
}

function Cards({
  items,
  animate,
  priority,
}: {
  items: ProductListItem[];
  animate: boolean;
  priority?: boolean;
}) {
  return items.map((product, i) => (
    <motion.div
      key={product.id}
      initial={animate ? { opacity: 0, y: 18, scale: 0.97 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22, delay: Math.min(i, 12) * 0.035 }}
    >
      <ProductCard product={product} priority={priority && i < 4} />
    </motion.div>
  ));
}

function MorePage({ filters, page }: { filters: ShopFilters; page: number }) {
  const { data } = useGetProductsQuery(toProductQuery(filters, page));
  return data ? <Cards items={data.items} animate /> : <Skeletons count={4} />;
}

function Skeletons({ count = 8 }: { count?: number }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} aria-hidden className="animate-pulse">
      <div className="aspect-[4/5] rounded-[26px] bg-soft" />
      <div className="mt-3 h-4 w-3/4 rounded-full bg-soft" />
      <div className="mt-2 h-3 w-1/2 rounded-full bg-soft" />
    </div>
  ));
}
