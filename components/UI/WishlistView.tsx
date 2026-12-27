"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import ProductCard from "@/components/UI/ProductCard";
import { useHydrated } from "@/lib/useHydrated";
import { useWishlist } from "@/lib/wishlist";
import { useGetAllProductsQuery } from "@/store/services/catalogApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

export default function WishlistView() {
  const { ids, items, signedIn, loading } = useWishlist();
  const catalogue = useGetAllProductsQuery(undefined, { skip: signedIn || ids.length === 0 });
  const guestItems = ids.flatMap((id) => catalogue.data?.find((p) => p.id === id) ?? []);
  const list = signedIn ? (items ?? []) : guestItems;
  const hydrated = useHydrated();
  const pending = !hydrated || loading || (!signedIn && ids.length > 0 && catalogue.isLoading);

  if (pending) {
    return (
      <div
        aria-hidden
        className="grid animate-pulse grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-[4/5] rounded-[26px] bg-soft" />
        ))}
      </div>
    );
  }

  if (!signedIn && catalogue.error) {
    return (
      <p role="alert" className="rounded-[20px] bg-soft px-5 py-10 text-center text-muted">
        {getApiErrorMessage(catalogue.error, "Could not load your saved pieces.")}
      </p>
    );
  }

  if (list.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-[40px] bg-soft px-6 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-white">
          <Heart aria-hidden className="size-6" />
        </span>
        <p className="display mt-5 text-[24px]">Nothing saved yet</p>
        <p className="mt-2 max-w-sm text-[14.5px] text-muted">
          Tap the heart on any piece to keep it here.
          {!signedIn && " Sign in to keep your wishlist on every device."}
        </p>
        <Link
          href="/shop"
          className="press mt-6 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-white"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <>
      {!signedIn && (
        <p className="mb-6 rounded-[20px] bg-soft px-5 py-3.5 text-[14px] text-muted">
          Saved on this device.{" "}
          <Link
            href="/login?next=%2Fwishlist"
            className="font-medium text-ink underline underline-offset-4"
          >
            Sign in
          </Link>{" "}
          to keep it in your account.
        </p>
      )}
      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4">
        {list.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </>
  );
}
