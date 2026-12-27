import Link from "next/link";
import Logo from "@/components/layout/Logo";
import CookieSettingsButton from "@/components/UI/CookieSettingsButton";
import type { Category } from "@/lib/types";

export default function Footer({ categories }: { categories: Category[] }) {
  return (
    <footer className="wrap pb-[calc(88px+env(safe-area-inset-bottom))] pt-16 md:pb-10">
      <div className="grid gap-10 rounded-[40px] bg-soft p-8 sm:p-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Heavyweight basics and quiet footwear, cut to be worn for years. Every piece in the shop
            is listed with its real stock, so what you add is what we have.
          </p>
        </div>
        <div>
          <h2 className="text-[14px] font-semibold">Shop</h2>
          <ul className="mt-3 space-y-2 text-[14px] text-muted">
            <li>
              <Link href="/shop" className="hover:text-ink">
                Everything
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/shop?category=${c.slug}`} className="hover:text-ink">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-[14px] font-semibold">Help</h2>
          <ul className="mt-3 space-y-2 text-[14px] text-muted">
            <li>
              <Link href="/search" className="hover:text-ink">
                Search the shop
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-ink">
                Your wishlist
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-ink">
                Your account
              </Link>
            </li>
            <li>
              <Link href="/shop?onSale=true" className="hover:text-ink">
                Pieces on sale
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-ink">
                Help &amp; FAQ
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-[14px] font-semibold">Legal</h2>
          <ul className="mt-3 space-y-2 text-[14px] text-muted">
            <li>
              <Link href="/privacy" className="hover:text-ink">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/cookies" className="hover:text-ink">
                Cookie Policy
              </Link>
            </li>
            <li>
              <CookieSettingsButton className="hover:text-ink" />
            </li>
          </ul>
        </div>
      </div>
      <p className="mt-6 px-2 text-[13px] text-dim">Studio. Prices in Kenyan shillings.</p>
    </footer>
  );
}
