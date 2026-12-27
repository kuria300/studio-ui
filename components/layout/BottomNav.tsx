"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LayoutGrid, ShoppingBag, UserRound } from "lucide-react";
import { isActive } from "@/components/layout/Header";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/categories", label: "Categories", icon: LayoutGrid },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account", label: "Profile", icon: UserRound },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Tabs"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-black/[0.05] bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid h-[64px] grid-cols-4">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(path, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "press flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  active ? "text-ink" : "text-dim",
                )}
              >
                <Icon aria-hidden className="size-[21px]" strokeWidth={active ? 2.2 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
