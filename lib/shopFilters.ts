import { UNDER_3K_MAX_PRICE } from "@/lib/constants";
import type { ProductQuery, ProductSort } from "@/lib/types";

export interface ShopFilters {
  category: string | null;
  onSale: boolean;
  maxPrice: number | null;
  sort: ProductSort;
}

export const DEFAULT_FILTERS: ShopFilters = {
  category: null,
  onSale: false,
  maxPrice: null,
  sort: "latest",
};

export const PAGE_SIZE = 24;

export const SORTS: { value: ProductSort; label: string }[] = [
  { value: "latest", label: "Latest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function filtersFromParams(
  params: Record<string, string | string[] | undefined>,
): ShopFilters {
  const one = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const category = one("category");
  const sort = one("sort");
  const maxPrice = Number(one("maxPrice"));
  return {
    category: category && category.length <= 100 && SLUG.test(category) ? category : null,
    onSale: one("onSale") === "true",
    maxPrice: Number.isSafeInteger(maxPrice) && maxPrice > 0 ? maxPrice : null,
    sort: SORTS.some((s) => s.value === sort) ? (sort as ProductSort) : "latest",
  };
}

export function toProductQuery(filters: ShopFilters, page = 1): ProductQuery {
  return {
    category: filters.category ?? undefined,
    onSale: filters.onSale || undefined,
    maxPrice: filters.maxPrice ?? undefined,
    sort: filters.sort === "latest" ? undefined : filters.sort,
    page: page === 1 ? undefined : page,
    limit: PAGE_SIZE,
  };
}

export const UNDER_3K = UNDER_3K_MAX_PRICE;
