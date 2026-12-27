"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import ProductCard from "@/components/UI/ProductCard";
import Silhouette from "@/components/UI/Silhouette";
import { recentSearches } from "@/lib/guestStores";
import type { Silhouette as SilhouetteKind } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  useGetAllProductsQuery,
  useGetCategoriesQuery,
  useGetProductsQuery,
} from "@/store/services/catalogApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

const DEBOUNCE_MS = 300;
const MAX_RECENT = 8;
const RESULT_LIMIT = 60;

function remember(term: string) {
  const clean = term.trim();
  if (clean.length < 2) return;
  const current = recentSearches.get().filter((t) => t.toLowerCase() !== clean.toLowerCase());
  recentSearches.set([clean, ...current].slice(0, MAX_RECENT));
}

export default function SearchView() {
  const params = useSearchParams();
  const [text, setText] = useState(params.get("q") ?? "");
  const [query, setQuery] = useState(text.trim());
  const recent = recentSearches.useValue();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(text.trim()), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    const next = query ? `/search?q=${encodeURIComponent(query)}` : "/search";
    if (`${window.location.pathname}${window.location.search}` !== next) {
      window.history.replaceState(null, "", next);
    }
  }, [query]);

  const results = useGetProductsQuery(
    { q: query, limit: RESULT_LIMIT },
    { skip: query.length === 0 },
  );
  const { data: categories } = useGetCategoriesQuery();
  const { data: products } = useGetAllProductsQuery();

  const icons = new Map<string, { kind: SilhouetteKind; hex: string }>();
  for (const slug of new Set(products?.map((p) => p.category.slug))) {
    const inCategory = products?.filter((p) => p.category.slug === slug) ?? [];
    const counts = new Map<SilhouetteKind, number>();
    inCategory.forEach((p) => counts.set(p.silhouette, (counts.get(p.silhouette) ?? 0) + 1));
    const kind = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    const hex = inCategory.find((p) => p.silhouette === kind)?.colors[0]?.hex ?? "#c9c9c6";
    if (kind) icons.set(slug, { kind, hex });
  }

  const pick = (term: string) => {
    setText(term);
    setQuery(term);
    remember(term);
  };

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(text.trim());
          remember(text);
          input.current?.blur();
        }}
        className="relative"
      >
        <label htmlFor="search-input" className="sr-only">
          Search the shop
        </label>
        <Search
          aria-hidden
          className="pointer-events-none absolute left-6 top-1/2 size-5 -translate-y-1/2 text-muted"
        />
        <input
          id="search-input"
          ref={input}
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Hoodies, sneakers, olive…"
          autoComplete="off"
          autoFocus
          maxLength={100}
          className="h-16 w-full rounded-full bg-soft pl-14 pr-14 text-[clamp(1.05rem,2.2vw,1.3rem)] outline-none transition-shadow placeholder:text-dim focus:bg-white focus:shadow-[0_0_0_2px_#141414] [&::-webkit-search-cancel-button]:hidden"
        />
        {text && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setText("");
              input.current?.focus();
            }}
            className="press absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full hover:bg-soft2"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </form>

      {recent.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13px] text-dim">Recent</span>
          {recent.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => pick(term)}
              className="press h-9 rounded-full bg-soft px-4 text-[13.5px] font-medium hover:bg-soft2"
            >
              {term}
            </button>
          ))}
          <button
            type="button"
            onClick={() => recentSearches.clear()}
            className="press h-9 rounded-full px-3 text-[13px] text-muted hover:text-ink"
          >
            Clear
          </button>
        </div>
      )}

      {query.length === 0 ? (
        categories &&
        categories.length > 0 && (
          <section aria-labelledby="browse-heading" className="mt-12">
            <h2 id="browse-heading" className="display mb-4 text-[24px]">
              Browse by category
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((c) => {
                const icon = icons.get(c.slug);
                return (
                  <li key={c.id}>
                    <Link
                      href={`/shop?category=${c.slug}`}
                      className="press flex flex-col items-center gap-2 rounded-[26px] bg-soft px-3 pb-4 pt-5 hover:bg-soft2"
                    >
                      <span className="grid size-20 place-items-center">
                        {icon ? (
                          <Silhouette kind={icon.kind} hex={icon.hex} className="w-full" />
                        ) : (
                          <span className="size-12 rounded-full bg-soft2" />
                        )}
                      </span>
                      <span className="text-[14.5px] font-medium">{c.name}</span>
                      <span className="-mt-1.5 text-[12.5px] text-dim">{c.productCount}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )
      ) : (
        <section aria-labelledby="results-heading" className="mt-10">
          <h2 id="results-heading" className="mb-5 text-[15px] text-muted" aria-live="polite">
            {results.isFetching
              ? "Searching…"
              : results.data
                ? `${results.data.total} ${results.data.total === 1 ? "result" : "results"} for “${query}”`
                : ""}
          </h2>
          {results.error ? (
            <p role="alert" className="rounded-[20px] bg-soft px-5 py-10 text-center text-muted">
              {getApiErrorMessage(results.error, "Search is not available right now.")}
            </p>
          ) : results.data && results.data.total === 0 ? (
            <div className="rounded-[24px] bg-soft px-5 py-14 text-center">
              <p className="display text-[22px]">No pieces match “{query}”</p>
              <p className="mt-2 text-[14.5px] text-muted">
                Try a colour, a fabric or a category name.
              </p>
            </div>
          ) : (
            <div
              className={cn(
                "grid grid-cols-2 gap-x-3 gap-y-7 transition-opacity sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4",
                results.isFetching && "opacity-60",
              )}
              onClickCapture={() => remember(query)}
            >
              {results.data?.items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
