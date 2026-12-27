"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, Search, ShoppingBag } from "lucide-react";
import Logo from "@/components/layout/Logo";
import MenuDrawer from "@/components/layout/MenuDrawer";
import { useCart } from "@/lib/cart";
import { useHydrated } from "@/lib/useHydrated";
import { useSignOut } from "@/lib/useSignOut";
import { useCurrentUser } from "@/store/services/authApi";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

export const SHOP_NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/account", label: "Account" },
];

export const isActive = (path: string, href: string) =>
  path === href || path.startsWith(`${href}/`);

export default function Header({ categories }: { categories: Category[] }) {
  const path = usePathname();
  const { count: liveCount, setOpen } = useCart();
  const hydrated = useHydrated();
  const count = hydrated ? liveCount : 0;
  const { user } = useCurrentUser();
  const { signOut, signingOut } = useSignOut();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.04] bg-white/75 backdrop-blur-xl backdrop-saturate-150">
      <div className="wrap flex h-16 items-center gap-2">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className="press -ml-2 grid size-10 place-items-center rounded-full hover:bg-soft md:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </button>
        <Logo />
        <nav aria-label="Main" className="ml-8 hidden items-center gap-1 md:flex">
          {SHOP_NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(path, href) ? "page" : undefined}
              className={cn(
                "press rounded-full px-3.5 py-2 text-[14px] font-medium text-muted hover:bg-soft hover:text-ink",
                isActive(path, href) && "bg-soft text-ink",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link
            href="/search"
            aria-label="Search"
            className="press grid size-10 place-items-center rounded-full hover:bg-soft"
          >
            <Search aria-hidden className="size-[19px]" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
            data-cart-target
            className="press relative grid size-10 place-items-center rounded-full hover:bg-soft"
          >
            <ShoppingBag aria-hidden className="size-[19px]" />
            {count > 0 && (
              <span
                key={count}
                className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] animate-pop place-items-center rounded-full bg-ink px-1 text-[10.5px] font-semibold tabular-nums text-white"
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
          </button>
          {hydrated && user && (
            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              aria-label="Sign out"
              className="press ml-1 inline-flex h-10 items-center gap-1.5 rounded-full bg-soft px-3 text-[14px] font-medium hover:bg-soft2 disabled:opacity-50 sm:px-4"
            >
              <LogOut aria-hidden className="size-[17px]" />
              <span className="hidden sm:inline">{signingOut ? "Signing out…" : "Sign out"}</span>
            </button>
          )}
        </div>
      </div>
      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} categories={categories} />
    </header>
  );
}
