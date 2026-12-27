"use client";
import { createLocalStore, isRecord } from "@/lib/localStore";
import { SILHOUETTES, type Silhouette } from "@/lib/types";

export interface GuestSnapshot {
  productId: string;
  slug: string;
  name: string;
  price: number;
  silhouette: Silhouette;
  image: { url: string; alt: string } | null;
  colorName: string;
  colorHex: string;
  size: string;
  stock: number;
}

export interface GuestCartLine {
  variantId: string;
  quantity: number;
  snapshot: GuestSnapshot;
}

const str = (v: unknown): v is string => typeof v === "string";
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function parseSnapshot(raw: unknown): GuestSnapshot | null {
  if (!isRecord(raw)) return null;
  const { productId, slug, name, price, silhouette, image, colorName, colorHex, size, stock } = raw;
  if (![productId, slug, name, colorName, colorHex, size].every(str)) return null;
  if (!num(price) || !num(stock)) return null;
  if (!SILHOUETTES.includes(silhouette as Silhouette)) return null;
  const photo = isRecord(image) && str(image.url) && str(image.alt) ? image : null;
  return {
    productId: productId as string,
    slug: slug as string,
    name: name as string,
    price,
    silhouette: silhouette as Silhouette,
    image: photo ? { url: photo.url as string, alt: photo.alt as string } : null,
    colorName: colorName as string,
    colorHex: colorHex as string,
    size: size as string,
    stock,
  };
}

function parseCart(raw: unknown): GuestCartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((line): GuestCartLine[] => {
    if (!isRecord(line) || !str(line.variantId) || !num(line.quantity)) return [];
    const snapshot = parseSnapshot(line.snapshot);
    if (!snapshot || line.quantity < 1) return [];
    return [{ variantId: line.variantId, quantity: Math.floor(line.quantity), snapshot }];
  });
}

const parseIds = (raw: unknown): string[] =>
  Array.isArray(raw) ? [...new Set(raw.filter(str))] : [];

const EMPTY_CART: GuestCartLine[] = [];
const EMPTY_IDS: string[] = [];

export const guestCart = createLocalStore("studio.cart", parseCart, EMPTY_CART);
export const guestWishlist = createLocalStore("studio.wishlist", parseIds, EMPTY_IDS);
export const recentSearches = createLocalStore("studio.recentSearches", parseIds, EMPTY_IDS);
