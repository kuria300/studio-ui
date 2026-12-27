"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";
import ProductOptions from "@/components/admin/ProductOptions";
import { useAdminProductQuery } from "@/store/services/adminApi";
import { getApiErrorCode, getApiErrorMessage } from "@/store/api/getApiErrorMessage";

export default function ProductEditor() {
  const { id } = useParams<{ id: string }>();
  const { data: product, error, isLoading } = useAdminProductQuery(id);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/admin/products"
          className="press inline-flex h-10 items-center gap-1 rounded-full px-3 text-[14px] font-medium text-muted hover:bg-white hover:text-ink"
        >
          <ChevronLeft aria-hidden className="size-4" /> All products
        </Link>
        {product?.isActive && (
          <Link
            href={`/products/${product.slug}`}
            target="_blank"
            className="press inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-medium"
          >
            View in shop <ExternalLink aria-hidden className="size-3.5" />
          </Link>
        )}
      </div>
      {isLoading ? (
        <div aria-hidden className="h-96 animate-pulse rounded-[28px] bg-white" />
      ) : error || !product ? (
        <p role="alert" className="rounded-[28px] bg-white p-10 text-center text-sale">
          {getApiErrorCode(error) === "PRODUCT_NOT_FOUND"
            ? "This product no longer exists."
            : getApiErrorMessage(error, "Could not load the product.")}
        </p>
      ) : (
        <>
          <ProductForm key={product.updatedAt} product={product} />
          <ProductOptions product={product} />
        </>
      )}
    </div>
  );
}
