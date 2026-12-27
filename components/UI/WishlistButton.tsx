"use client";
import { Heart } from "lucide-react";
import { useHydrated } from "@/lib/useHydrated";
import { useWishlist } from "@/lib/wishlist";
import type { ProductListItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  product: Pick<ProductListItem, "id" | "name">;
  className?: string;
  withLabel?: boolean;
}

export default function WishlistButton({ product, className, withLabel }: WishlistButtonProps) {
  const { has, toggle } = useWishlist();
  const hydrated = useHydrated();
  const saved = hydrated && has(product.id);
  return (
    <button
      type="button"
      onClick={() => toggle(product)}
      aria-pressed={saved}
      aria-label={
        withLabel
          ? undefined
          : saved
            ? `Remove ${product.name} from wishlist`
            : `Save ${product.name} to wishlist`
      }
      className={cn("press inline-flex items-center justify-center gap-2", className)}
    >
      <Heart
        aria-hidden
        className={cn("size-[18px] transition-colors", saved && "fill-sale text-sale")}
      />
      {withLabel && (saved ? "Saved to wishlist" : "Save to wishlist")}
    </button>
  );
}
