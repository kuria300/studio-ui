import { Suspense } from "react";
import AdminOrderDetail from "@/components/admin/AdminOrderDetail";

export const metadata = { title: "Order" };

export default function AdminOrderPage() {
  return (
    <Suspense fallback={<div aria-hidden className="h-96 animate-pulse rounded-[28px] bg-white" />}>
      <AdminOrderDetail />
    </Suspense>
  );
}
