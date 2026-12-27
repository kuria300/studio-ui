"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import ProductVisual from "@/components/UI/ProductVisual";
import ProductCard from "@/components/UI/ProductCard";
import Price from "@/components/UI/Price";
import QuantityStepper from "@/components/UI/QuantityStepper";
import WishlistButton from "@/components/UI/WishlistButton";
import Sheet from "@/components/UI/Sheet";
import SizeGuide from "@/components/UI/SizeGuide";
import { AccordionItem } from "@/components/UI/Accordion";
import { MAX_LINE_QUANTITY, useCart } from "@/lib/cart";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/constants";
import { flyToCart } from "@/lib/flyToCart";
import { ksh } from "@/lib/money";
import type { Color, DetailImage, ProductDetail } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useGetProductQuery } from "@/store/services/catalogApi";

type Shot = { kind: "front" } | { kind: "zoom" } | { kind: "color"; colorId: string };

const photoFor = (images: DetailImage[], colorId: string | undefined) =>
  images.find((i) => i.colorId === colorId) ?? images.find((i) => !i.colorId) ?? null;

export default function ProductDetailView({ initial }: { initial: ProductDetail }) {
  const { data } = useGetProductQuery(initial.slug);
  const product = data ?? initial;
  const { add, setOpen } = useCart();

  const stockFor = (colorId: string | undefined, size: string) =>
    product.variants.find((v) => v.colorId === colorId && v.size === size)?.stock ?? 0;
  const firstInStock =
    product.colors.find((c) => product.variants.some((v) => v.colorId === c.id && v.stock > 0)) ??
    product.colors[0];

  const [colorId, setColorId] = useState(firstInStock?.id);
  const [pickedSize, setPickedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [shot, setShot] = useState<Shot>({ kind: "front" });
  const [guideOpen, setGuideOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const visual = useRef<HTMLDivElement>(null);

  const color: Color | undefined =
    product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const onlySize = product.sizes.length === 1 ? product.sizes[0] : undefined;
  const size = pickedSize ?? onlySize ?? null;
  const variant = size
    ? product.variants.find((v) => v.colorId === color?.id && v.size === size)
    : undefined;
  const available = variant ? variant.stock : 0;
  const maxQuantity = Math.max(1, Math.min(available, MAX_LINE_QUANTITY));
  const qty = Math.min(quantity, maxQuantity);
  const photo = photoFor(product.images, color?.id);
  const hex = color?.hex ?? "#c9c9c6";
  const apparel = product.sizeGuide !== null;

  function chooseColor(id: string) {
    setColorId(id);
    setShot({ kind: "front" });
    if (pickedSize && stockFor(id, pickedSize) === 0) setPickedSize(null);
  }

  async function onAdd() {
    if (!variant || !color || variant.stock === 0) return;
    setAdding(true);
    const ok = await add({
      variantId: variant.id,
      quantity: qty,
      snapshot: {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        silhouette: product.silhouette,
        image: photo ? { url: photo.url, alt: photo.alt } : null,
        colorName: color.name,
        colorHex: color.hex,
        size: variant.size,
        stock: variant.stock,
      },
    });
    setAdding(false);
    if (!ok) return;
    toast.success(`${product.name}, ${color.name} / ${variant.size} is in your bag`);
    await flyToCart(visual.current?.querySelector("[data-product-visual]") ?? null);
    setOpen(true);
  }

  const shots: Shot[] = [
    { kind: "front" },
    { kind: "zoom" },
    ...product.colors
      .filter((c) => c.id !== color?.id)
      .map((c): Shot => ({ kind: "color", colorId: c.id })),
  ];

  const addLabel = !size
    ? "Choose a size"
    : available === 0
      ? "Sold out in this size"
      : `Add to Cart · ${ksh(product.price * qty)}`;

  const details = product.details;

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-5 text-[13.5px] text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
          </li>
          <Crumb />
          <li>
            <Link href="/shop" className="hover:text-ink">
              Shop
            </Link>
          </li>
          <Crumb />
          <li>
            <Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">
              {product.category.name}
            </Link>
          </li>
          <Crumb />
          <li aria-current="page" className="truncate text-ink">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="md:sticky md:top-24 md:self-start">
          <div ref={visual} className="aspect-square overflow-hidden rounded-[36px] bg-soft p-2.5">
            <div className="size-full overflow-hidden rounded-[28px]">
              <ProductVisual
                key={`${color?.id}-${shot.kind}`}
                image={photo}
                silhouette={product.silhouette}
                hex={hex}
                label={`${product.name} in ${color?.name ?? ""}`}
                sizes="(min-width: 768px) 55vw, 100vw"
                priority
                zoom={shot.kind === "zoom"}
              />
            </div>
          </div>
          <div
            className="no-scrollbar mt-3 flex gap-2 overflow-x-auto"
            role="group"
            aria-label="Views"
          >
            {shots.map((s) => {
              const c = s.kind === "color" ? product.colors.find((x) => x.id === s.colorId) : color;
              const active = s.kind === shot.kind && s.kind !== "color";
              const label =
                s.kind === "front"
                  ? "Front view"
                  : s.kind === "zoom"
                    ? "Close-up"
                    : `In ${c?.name ?? ""}`;
              return (
                <button
                  key={s.kind === "color" ? s.colorId : s.kind}
                  type="button"
                  aria-label={label}
                  aria-pressed={active}
                  onClick={() => (s.kind === "color" ? chooseColor(s.colorId) : setShot(s))}
                  className={cn(
                    "press size-[72px] shrink-0 overflow-hidden rounded-[18px] ring-offset-2 sm:size-20",
                    active ? "ring-2 ring-ink" : "opacity-80 hover:opacity-100",
                  )}
                >
                  <ProductVisual
                    image={photoFor(product.images, c?.id)}
                    silhouette={product.silhouette}
                    hex={c?.hex ?? hex}
                    label={label}
                    sizes="80px"
                    zoom={s.kind === "zoom"}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          {product.badge && (
            <span
              className={cn(
                "inline-flex rounded-full px-3 py-1 text-[12.5px] font-medium",
                product.badgeDark ? "bg-ink text-white" : "bg-soft text-ink",
              )}
            >
              {product.badge}
            </span>
          )}
          <h1 className="display mt-3 text-[clamp(2rem,4.2vw,3.25rem)]">{product.name}</h1>
          <p className="mt-2 text-[15px] text-muted">{product.description}</p>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="mt-4 text-[22px]"
          />

          {product.colors.length > 0 && (
            <fieldset className="mt-7">
              <legend className="text-[14px] text-muted">
                Colour: <span className="font-medium text-ink">{color?.name}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => chooseColor(c.id)}
                    aria-pressed={c.id === color?.id}
                    aria-label={c.name}
                    title={c.name}
                    className={cn(
                      "press size-10 rounded-full border border-black/15",
                      c.id === color?.id && "ring-2 ring-ink ring-offset-[3px]",
                    )}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="mt-7">
            <div className="flex items-baseline justify-between">
              <legend className="text-[14px] text-muted">
                Size{size && <span className="font-medium text-ink">: {size}</span>}
              </legend>
              {apparel && (
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="text-[14px] font-medium underline underline-offset-4 hover:text-muted"
                >
                  Size guide &amp; fit
                </button>
              )}
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {product.sizes.map((s) => {
                const stock = stockFor(color?.id, s);
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={stock === 0}
                    aria-pressed={size === s}
                    onClick={() => setPickedSize(s)}
                    className={cn(
                      "press h-12 rounded-full bg-soft text-[14px] font-medium hover:bg-soft2 disabled:bg-white disabled:text-dim disabled:line-through disabled:ring-1 disabled:ring-line",
                      size === s && "bg-ink text-white hover:bg-ink",
                    )}
                  >
                    <span className="sr-only">Size </span>
                    {s}
                    {stock === 0 && <span className="sr-only"> (sold out)</span>}
                  </button>
                );
              })}
            </div>
            {variant && variant.stock > 0 && variant.stock <= 5 && (
              <p className="mt-2.5 text-[13px] font-medium text-sale">Only {variant.stock} left</p>
            )}
          </fieldset>

          <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-40 flex items-center gap-2 border-t border-black/[0.05] bg-white/90 px-4 py-3 backdrop-blur-xl md:static md:mt-7 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <QuantityStepper
              label="Quantity"
              value={qty}
              max={maxQuantity}
              disabled={!variant || available === 0}
              onChange={setQuantity}
            />
            <button
              type="button"
              onClick={onAdd}
              disabled={!variant || available === 0 || adding}
              className="press h-12 flex-1 rounded-full bg-ink px-5 text-[15px] font-medium text-white hover:bg-black disabled:bg-ink/40"
            >
              {adding ? "Adding…" : addLabel}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <WishlistButton
              product={product}
              withLabel
              className="h-11 rounded-full bg-soft px-5 text-[14px] font-medium hover:bg-soft2"
            />
            <p className="text-[13px] text-muted">
              Free standard delivery from {ksh(FREE_DELIVERY_THRESHOLD)} · 30-day returns
            </p>
          </div>

          {details && (
            <div className="mt-8 border-t border-line">
              {(details.fabric || (details.specs && details.specs.length > 0)) && (
                <AccordionItem title="Fabric & Construction" defaultOpen>
                  {details.fabric && <p>{details.fabric}</p>}
                  {details.specs && details.specs.length > 0 && (
                    <dl className="mt-4 grid grid-cols-2 gap-2">
                      {details.specs.map(([k, v]) => (
                        <div key={k} className="rounded-[16px] bg-soft px-3.5 py-3">
                          <dt className="text-[12.5px] text-dim">{k}</dt>
                          <dd className="mt-0.5 text-[13.5px] font-medium text-ink">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </AccordionItem>
              )}
              {details.fit && <AccordionItem title="Fit & Silhouette">{details.fit}</AccordionItem>}
              {details.sustainability && (
                <AccordionItem title="Organic & Sustainability">
                  {details.sustainability}
                </AccordionItem>
              )}
              {details.shipping && (
                <AccordionItem title="Shipping & Returns">{details.shipping}</AccordionItem>
              )}
            </div>
          )}
        </div>
      </div>

      {product.related.length > 0 && (
        <section aria-labelledby="pairs-heading" className="mt-20">
          <h2 id="pairs-heading" className="display mb-5 text-[clamp(1.6rem,3vw,2.25rem)]">
            Pairs Well With
          </h2>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
            {product.related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                sizes="260px"
                className="w-[62vw] shrink-0 snap-start sm:w-[240px] lg:w-[260px]"
              />
            ))}
          </div>
        </section>
      )}

      {product.sizeGuide && (
        <Sheet
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          side="center"
          title="Size guide & fit"
        >
          <SizeGuide
            guide={product.sizeGuide}
            availableSizes={product.sizes.filter((s) => stockFor(color?.id, s) > 0)}
            onApply={(s) => {
              setPickedSize(s);
              setGuideOpen(false);
            }}
          />
        </Sheet>
      )}
    </>
  );
}

function Crumb() {
  return (
    <li aria-hidden>
      <ChevronRight className="size-3.5 text-dim" />
    </li>
  );
}
