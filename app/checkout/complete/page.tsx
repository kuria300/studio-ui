import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import PaymentOutcome from "@/components/checkout/PaymentOutcome";
import { ORDER_NUMBER } from "@/lib/orders";

export const metadata: Metadata = { title: "Payment", robots: { index: false, follow: false } };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function CheckoutCompletePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <h1 className="sr-only">Payment status</h1>
      <Suspense
        fallback={
          <div
            aria-hidden
            className="mx-auto h-72 max-w-[560px] animate-pulse rounded-[40px] bg-soft"
          />
        }
      >
        <Outcome searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Outcome({ searchParams }: { searchParams: SearchParams }) {
  const { order } = await searchParams;
  if (typeof order !== "string" || !ORDER_NUMBER.test(order)) {
    return (
      <div className="mx-auto max-w-[560px] rounded-[40px] bg-soft px-6 py-12 text-center">
        <p className="display text-[24px]">We could not find that order</p>
        <Link
          href="/account/orders"
          className="press mt-6 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-white"
        >
          Your orders
        </Link>
      </div>
    );
  }
  return <PaymentOutcome number={order} method="CARD" waitSeconds={60} />;
}
