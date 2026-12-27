import { Suspense } from "react";
import type { Metadata } from "next";
import MyOrderDetail from "@/components/orders/MyOrderDetail";

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };

type Params = Promise<{ number: string }>;

export default function OrderPage({ params }: { params: Params }) {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <Suspense
        fallback={<div aria-hidden className="h-96 animate-pulse rounded-[40px] bg-soft" />}
      >
        <Content params={params} />
      </Suspense>
    </main>
  );
}

async function Content({ params }: { params: Params }) {
  const { number } = await params;
  const decoded = decodeURIComponent(number);
  return (
    <>
      <h1 className="display mb-6 px-2 text-[clamp(2rem,4.5vw,3.25rem)]">Order {decoded}</h1>
      <MyOrderDetail number={decoded} />
    </>
  );
}
