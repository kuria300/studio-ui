import type { Metadata } from "next";
import CheckoutView from "@/components/checkout/CheckoutView";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default function CheckoutPage() {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <h1 className="display mb-6 px-2 text-[clamp(2.25rem,5vw,3.75rem)]">Checkout</h1>
      <CheckoutView />
    </main>
  );
}
