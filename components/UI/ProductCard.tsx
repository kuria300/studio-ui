"use client";
import { useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { LoaderCircle, Plus, X } from "lucide-react";
import { toast } from "sonner";
import ProductVisual from "@/components/UI/ProductVisual";
import Price from "@/components/UI/Price";
import WishlistButton from "@/components/UI/WishlistButton";
import { useCart } from "@/lib/cart";
import { flyToCart } from "@/lib/flyToCart";
import type { ProductDetail, ProductListItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useLazyGetProductQuery } from "@/store/services/catalogApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

const FALLBACK_HEX = "#c9c9c6";

interface ProductCardProps {
  product: ProductListItem;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

export default function ProductCard({
  product,
  priority,
  sizes = "(min-width: 1024px) 22vw, (min-width: 640px) 31vw, 46vw",
  className,
}: ProductCardProps) {
  const [colorId, setColorId] = useState(product.colors[0]?.id ?? null);
  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const hex = color?.hex ?? FALLBACK_HEX;
  const visual = useRef<HTMLAnchorElement>(null);
  const href = `/products/${product.slug}`;

  return (
    <article className={cn("group relative", className)}>
      <div className="relative aspect-[4/5] rounded-[26px] bg-soft p-2">
        <Link
          href={href}
          ref={visual}
          tabIndex={-1}
          aria-hidden
          className="block size-full overflow-hidden rounded-[20px]"
        >
          <ProductVisual
            image={product.image}
            silhouette={product.silhouette}
            hex={hex}
            label={`${product.name}${color ? ` in ${color.name}` : ""}`}
            sizes={sizes}
            priority={priority}
            className="transition-transform duration-700 ease-[var(--ease-sheet)] group-hover:scale-[1.03]"
          />
        </Link>
        {product.badge && (
          <span
            className={cn(
              "absolute left-4 top-4 max-w-[70%] truncate rounded-full px-2.5 py-1 text-[11.5px] font-medium",
              product.badgeDark ? "bg-ink text-white" : "bg-white text-ink",
            )}
          >
            {product.badge}
          </span>
        )}
        <WishlistButton
          product={product}
          className="absolute right-4 top-4 size-9 rounded-full bg-white/90 backdrop-blur hover:bg-white"
        />
        <QuickAdd product={product} colorId={color?.id ?? null} visual={visual} />
      </div>

      <div className="px-1 pt-3">
        <h3 className="text-[15px] font-medium leading-snug tracking-[-0.01em]">
          <Link href={href} className="rounded underline-offset-4 hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 truncate text-[13px] text-muted">{product.description}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-[14px]"
          />
          {product.colors.length > 0 && (
            <ul className="flex items-center gap-1" aria-label="Colours">
              {product.colors.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => setColorId(c.id)}
                    aria-label={c.name}
                    aria-pressed={c.id === color?.id}
                    title={c.name}
                    className={cn(
                      "press block size-3.5 rounded-full border border-black/15",
                      c.id === color?.id && "ring-[1.5px] ring-ink ring-offset-[1.5px]",
                    )}
                    style={{ background: c.hex }}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}

interface QuickAddProps {
  product: ProductListItem;
  colorId: string | null;
  visual: RefObject<HTMLElement | null>;
}

function QuickAdd({ product, colorId, visual }: QuickAddProps) {
  const { add } = useCart();
  const [loadProduct, { data: detail, isFetching }] = useLazyGetProductQuery();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);

  async function addVariant(full: ProductDetail, variantId: string) {
    const variant = full.variants.find((v) => v.id === variantId);
    const color = full.colors.find((c) => c.id === variant?.colorId);
    if (!variant || !color) return;
    setAdding(variant.id);
    const image =
      full.images.find((i) => i.colorId === color.id) ??
      full.images.find((i) => !i.colorId) ??
      null;
    const ok = await add({
      variantId: variant.id,
      quantity: 1,
      snapshot: {
        productId: full.id,
        slug: full.slug,
        name: full.name,
        price: full.price,
        silhouette: full.silhouette,
        image: image ? { url: image.url, alt: image.alt } : null,
        colorName: color.name,
        colorHex: color.hex,
        size: variant.size,
        stock: variant.stock,
      },
    });
    setAdding(null);
    if (ok) {
      setOpen(false);
      flyToCart(visual.current?.querySelector("[data-product-visual]") ?? null);
      toast.success(`${full.name}, ${color.name} / ${variant.size} is in your bag`);
    }
  }

  async function onAdd() {
    try {
      const full = await loadProduct(product.slug, true).unwrap();
      const variants = full.variants.filter((v) => v.colorId === (colorId ?? full.colors[0]?.id));
      const only = variants.length === 1 ? variants[0] : undefined;
      if (only && only.stock > 0) return addVariant(full, only.id);
      setOpen(true);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not load sizes for this piece."));
    }
  }

  const variants = detail?.variants.filter((v) => v.colorId === (colorId ?? detail.colors[0]?.id));

  return (
    <>
      <button
        type="button"
        onClick={onAdd}
        disabled={isFetching}
        aria-label={`Add ${product.name} to bag`}
        className="press absolute bottom-4 right-4 z-10 inline-flex h-9 items-center gap-1 rounded-full bg-white px-3.5 text-[13px] font-medium shadow-[0_6px_18px_-8px_rgba(0,0,0,.35)] hover:bg-ink hover:text-white md:translate-y-1 md:opacity-0 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100"
      >
        {isFetching ? (
          <LoaderCircle aria-hidden className="size-3.5 animate-spin" />
        ) : (
          <Plus aria-hidden className="size-3.5" />
        )}
        Add
      </button>
      <AnimatePresence>
        {open && detail && variants && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-x-2 bottom-2 z-20 rounded-[20px] bg-white/95 p-3 shadow-[0_10px_30px_-10px_rgba(0,0,0,.3)] backdrop-blur"
            role="group"
            aria-label={`Choose a size for ${product.name}`}
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[13px] font-medium">Pick a size</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close size picker"
                className="press grid size-7 place-items-center rounded-full hover:bg-soft"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={v.stock === 0 || adding !== null}
                  onClick={() => addVariant(detail, v.id)}
                  className={cn(
                    "press h-8 rounded-full bg-soft text-[12px] font-medium hover:bg-ink hover:text-white disabled:bg-soft disabled:text-dim disabled:line-through",
                    adding === v.id && "bg-ink text-white",
                  )}
                >
                  {v.size}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
