import { ksh } from "@/lib/money";
import { cn } from "@/lib/utils";

interface PriceProps {
  price: number;
  compareAtPrice: number | null;
  className?: string;
}

export default function Price({ price, compareAtPrice, className }: PriceProps) {
  const onSale = compareAtPrice !== null && compareAtPrice > price;
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 tabular-nums", className)}>
      <span className={cn("font-semibold", onSale && "text-sale")}>
        {onSale && <span className="sr-only">Sale price </span>}
        {ksh(price)}
      </span>
      {onSale && (
        <s className="text-[0.9em] text-dim">
          <span className="sr-only">Was </span>
          {ksh(compareAtPrice)}
        </s>
      )}
    </p>
  );
}
