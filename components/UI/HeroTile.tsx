import Link from "next/link";
import ProductVisual from "@/components/UI/ProductVisual";
import type { ProductListItem } from "@/lib/types";

const TILTS = ["-6deg", "5deg", "-3deg"];

export default function HeroTile({ product, index }: { product: ProductListItem; index: number }) {
  const color = product.colors[0];
  return (
    <Link
      href={`/products/${product.slug}`}
      aria-label={product.name}
      className="relative mx-[0.08em] inline-block h-[0.86em] w-[0.86em] align-[-0.1em] [animation:tile-in_.8s_var(--ease-spring)_both] hover:[--tilt:0deg]"
      style={{ animationDelay: `${0.25 + index * 0.12}s`, ["--tilt" as string]: TILTS[index % 3] }}
    >
      <span className="block size-full rotate-[var(--tilt)] overflow-hidden rounded-[0.22em] shadow-[0_0.1em_0.3em_-0.06em_rgba(0,0,0,.35),0_0.02em_0.05em_rgba(0,0,0,.12)] transition-transform duration-500 ease-[var(--ease-spring)] hover:scale-110">
        <ProductVisual
          image={product.image}
          silhouette={product.silhouette}
          hex={color?.hex ?? "#c9c9c6"}
          label={product.name}
          sizes="128px"
          priority
        />
      </span>
    </Link>
  );
}
