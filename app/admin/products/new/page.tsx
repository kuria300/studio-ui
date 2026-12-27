import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "New product" };

export default function NewProductPage() {
  return (
    <div className="space-y-3">
      <Link
        href="/admin/products"
        className="press inline-flex h-10 items-center gap-1 rounded-full px-3 text-[14px] font-medium text-muted hover:bg-white hover:text-ink"
      >
        <ChevronLeft aria-hidden className="size-4" /> All products
      </Link>
      <ProductForm product={null} />
    </div>
  );
}
