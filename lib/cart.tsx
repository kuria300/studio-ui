"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { guestCart, guestWishlist, type GuestSnapshot } from "@/lib/guestStores";
import type { Silhouette } from "@/lib/types";
import { useCurrentUser } from "@/store/services/authApi";
import {
  useAddCartItemMutation,
  useGetCartQuery,
  useMergeCartMutation,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "@/store/services/cartApi";
import { useAddToWishlistMutation } from "@/store/services/wishlistApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

export const MAX_LINE_QUANTITY = 20;

export interface CartLine {
  key: string;
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  silhouette: Silhouette;
  image: { url: string; alt: string } | null;
  colorName: string;
  colorHex: string;
  size: string;
  quantity: number;
  lineTotal: number;
  maxQuantity: number;
}

export interface AddToCartInput {
  variantId: string;
  quantity: number;
  snapshot: GuestSnapshot;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (input: AddToCartInput) => Promise<boolean>;
  setQuantity: (key: string, quantity: number) => Promise<boolean>;
  remove: (key: string) => Promise<boolean>;
  busy: boolean;
  loading: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside <CartProvider>");
  return value;
}

const capFor = (stock: number) => Math.max(0, Math.min(stock, MAX_LINE_QUANTITY));

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: userLoading } = useCurrentUser();
  const signedIn = !!user;
  const guestLines = guestCart.useValue();
  const {
    data: cart,
    isLoading: cartLoading,
    isFetching,
  } = useGetCartQuery(undefined, {
    skip: !signedIn,
  });
  const [addCartItem, addState] = useAddCartItemMutation();
  const [updateCartItem, updateState] = useUpdateCartItemMutation();
  const [removeCartItem, removeState] = useRemoveCartItemMutation();
  const [open, setOpen] = useState(false);

  useGuestMerge(signedIn);

  const lines: CartLine[] = signedIn
    ? (cart?.items ?? []).map((item) => ({
        key: item.id,
        variantId: item.variant.id,
        productId: item.product.id,
        slug: item.product.slug,
        name: item.product.name,
        price: item.product.price,
        silhouette: item.product.silhouette,
        image: item.product.image,
        colorName: item.color.name,
        colorHex: item.color.hex,
        size: item.variant.size,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
        maxQuantity: capFor(item.variant.stock),
      }))
    : guestLines.map(({ variantId, quantity, snapshot }) => ({
        key: variantId,
        variantId,
        productId: snapshot.productId,
        slug: snapshot.slug,
        name: snapshot.name,
        price: snapshot.price,
        silhouette: snapshot.silhouette,
        image: snapshot.image,
        colorName: snapshot.colorName,
        colorHex: snapshot.colorHex,
        size: snapshot.size,
        quantity,
        lineTotal: snapshot.price * quantity,
        maxQuantity: capFor(snapshot.stock),
      }));

  const count = signedIn
    ? (cart?.count ?? 0)
    : guestLines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = signedIn
    ? (cart?.subtotal ?? 0)
    : lines.reduce((sum, line) => sum + line.lineTotal, 0);

  async function run(request: { unwrap: () => Promise<unknown> }, fallback: string) {
    try {
      await request.unwrap();
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error, fallback));
      return false;
    }
  }

  async function add({ variantId, quantity, snapshot }: AddToCartInput) {
    if (signedIn) {
      return run(addCartItem({ variantId, quantity }), "Could not add this to your bag.");
    }
    const current = guestCart.get();
    const existing = current.find((line) => line.variantId === variantId);
    const wanted = (existing?.quantity ?? 0) + quantity;
    const cap = capFor(snapshot.stock);
    if (wanted > cap) {
      toast.error(
        cap === 0
          ? "This item is out of stock"
          : `You can have up to ${cap} of this size in your bag`,
      );
      return false;
    }
    guestCart.set(
      existing
        ? current.map((line) =>
            line.variantId === variantId ? { ...line, quantity: wanted, snapshot } : line,
          )
        : [...current, { variantId, quantity, snapshot }],
    );
    return true;
  }

  async function setQuantity(key: string, quantity: number) {
    if (quantity < 1) return remove(key);
    if (signedIn) {
      return run(updateCartItem({ id: key, quantity }), "Could not change the quantity.");
    }
    guestCart.set(
      guestCart
        .get()
        .map((line) =>
          line.variantId === key
            ? { ...line, quantity: Math.min(quantity, capFor(line.snapshot.stock)) }
            : line,
        ),
    );
    return true;
  }

  async function remove(key: string) {
    if (signedIn) return run(removeCartItem(key), "Could not remove the item.");
    guestCart.set(guestCart.get().filter((line) => line.variantId !== key));
    return true;
  }

  const busy = isFetching || addState.isLoading || updateState.isLoading || removeState.isLoading;

  return (
    <CartContext.Provider
      value={{
        lines,
        count,
        subtotal,
        open,
        setOpen,
        add,
        setQuantity,
        remove,
        busy,
        loading: userLoading || (signedIn && cartLoading),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

function useGuestMerge(signedIn: boolean) {
  const [mergeCart] = useMergeCartMutation();
  const [addToWishlist] = useAddToWishlistMutation();
  const running = useRef(false);

  useEffect(() => {
    if (!signedIn || running.current) return;
    const lines = guestCart.get();
    const ids = guestWishlist.get();
    if (lines.length === 0 && ids.length === 0) return;
    running.current = true;

    (async () => {
      try {
        if (lines.length > 0) {
          await mergeCart(
            lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
          ).unwrap();
          guestCart.clear();
        }
        for (const id of ids) await addToWishlist(id).unwrap();
        guestWishlist.clear();
        toast.success("We moved your bag and saved pieces into your account");
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Could not move your guest bag into your account."));
      } finally {
        running.current = false;
      }
    })();
  }, [signedIn, mergeCart, addToWishlist]);
}
