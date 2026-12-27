import { Suspense } from "react";
import ProductEditor from "@/components/admin/ProductEditor";

export const metadata = { title: "Edit product" };

export default function AdminProductPage() {
  return (
    <Suspense fallback={<div aria-hidden className="h-96 animate-pulse rounded-[28px] bg-white" />}>
      <ProductEditor />
    </Suspense>
  );
}
