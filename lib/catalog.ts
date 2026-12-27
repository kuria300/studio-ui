import { cacheLife, cacheTag } from "next/cache";
import { toSearchParams } from "@/lib/query";
import type { Category, Page, ProductDetail, ProductListItem, ProductQuery } from "@/lib/types";

const MAX_LIMIT = 60;

const BUILDING = process.env.NEXT_PHASE === "phase-production-build";

function apiUrl(path: string) {
  const base = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/api/v1${path}`;
}

async function reach(path: string): Promise<Response | null> {
  try {
    return await fetch(apiUrl(path));
  } catch (error) {
    if (!BUILDING) throw error;
    console.warn(`Catalogue API unreachable during build: ${path}`);
    cacheLife({ stale: 0, revalidate: 0, expire: 0 });
    return null;
  }
}

async function get<T>(path: string, emptyResult: T): Promise<T> {
  const res = await reach(path);
  if (!res) return emptyResult;
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

const EMPTY_PAGE: Page<ProductListItem> = { items: [], page: 1, limit: MAX_LIMIT, total: 0 };

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  return get<Category[]>("/categories", []);
}

export async function getProducts(query: ProductQuery = {}): Promise<Page<ProductListItem>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  return get(`/products${toSearchParams(query)}`, EMPTY_PAGE);
}

export async function getAllProducts(): Promise<ProductListItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  const all: ProductListItem[] = [];
  for (let page = 1; ; page++) {
    const res = await get(`/products${toSearchParams({ page, limit: MAX_LIMIT })}`, EMPTY_PAGE);
    all.push(...res.items);
    if (res.items.length === 0 || page * res.limit >= res.total) return all;
  }
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  const res = await reach(`/products/${encodeURIComponent(slug)}`);
  if (!res || res.status === 404) return null;
  if (!res.ok) throw new Error(`GET product ${slug} failed: ${res.status}`);
  return (await res.json()) as ProductDetail;
}
