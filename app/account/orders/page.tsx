import type { Metadata } from "next";
import MyOrders from "@/components/orders/MyOrders";

export const metadata: Metadata = { title: "Your orders", robots: { index: false, follow: false } };

export default function OrdersPage() {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <h1 className="display mb-6 px-2 text-[clamp(2.25rem,5vw,3.75rem)]">Your orders</h1>
      <MyOrders />
    </main>
  );
}
