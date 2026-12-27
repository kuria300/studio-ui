import { Suspense } from "react";
import type { Metadata } from "next";
import SearchView from "@/components/UI/SearchView";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

export default function SearchPage() {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <h1 className="display mb-6 px-2 text-[clamp(2.25rem,5vw,3.75rem)]">Search</h1>
      <Suspense fallback={<div aria-hidden className="h-16 animate-pulse rounded-full bg-soft" />}>
        <SearchView />
      </Suspense>
    </main>
  );
}
