import type { Metadata } from "next";
import WishlistView from "@/components/UI/WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false, follow: false } };

export default function WishlistPage() {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <h1 className="display mb-6 px-2 text-[clamp(2.25rem,5vw,3.75rem)]">Wishlist</h1>
      <WishlistView />
    </main>
  );
}
