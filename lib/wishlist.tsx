"use client";
import { createContext, useContext, type ReactNode } from "react";
import { toast } from "sonner";
import { guestWishlist } from "@/lib/guestStores";
import type { ProductListItem } from "@/lib/types";
import { useCurrentUser } from "@/store/services/authApi";
import {
  useAddToWishlistMutation,
  useGetWishlistQuery,
  useRemoveFromWishlistMutation,
} from "@/store/services/wishlistApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

interface WishlistContextValue {
  ids: string[];
  has: (productId: string) => boolean;
  toggle: (product: Pick<ProductListItem, "id" | "name">) => Promise<void>;
  items: ProductListItem[] | null;
  signedIn: boolean;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function useWishlist(): WishlistContextValue {
  const value = useContext(WishlistContext);
  if (!value) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return value;
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: userLoading } = useCurrentUser();
  const signedIn = !!user;
  const guestIds = guestWishlist.useValue();
  const { data: items, isLoading } = useGetWishlistQuery(undefined, { skip: !signedIn });
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const ids = signedIn ? (items ?? []).map((item) => item.id) : guestIds;
  const has = (productId: string) => ids.includes(productId);

  async function toggle(product: Pick<ProductListItem, "id" | "name">) {
    const saved = has(product.id);
    if (!signedIn) {
      guestWishlist.set(
        saved ? guestIds.filter((id) => id !== product.id) : [product.id, ...guestIds],
      );
      toast.success(saved ? `Removed ${product.name}` : `Saved ${product.name}`);
      return;
    }
    try {
      if (saved) await removeFromWishlist(product.id).unwrap();
      else await addToWishlist(product.id).unwrap();
      toast.success(saved ? `Removed ${product.name}` : `Saved ${product.name}`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update your wishlist."));
    }
  }

  return (
    <WishlistContext.Provider
      value={{
        ids,
        has,
        toggle,
        items: signedIn ? (items ?? []) : null,
        signedIn,
        loading: userLoading || (signedIn && isLoading),
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
