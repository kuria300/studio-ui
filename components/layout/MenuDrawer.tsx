"use client";
import Link from "next/link";
import Sheet from "@/components/UI/Sheet";
import { SHOP_NAV } from "@/components/layout/Header";
import { useCurrentUser } from "@/store/services/authApi";
import type { Category } from "@/lib/types";
import { useHydrated } from "@/lib/useHydrated";

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
}

export default function MenuDrawer({ open, onClose, categories }: MenuDrawerProps) {
  const { user: liveUser } = useCurrentUser();
  const user = useHydrated() ? liveUser : null;
  return (
    <Sheet open={open} onClose={onClose} side="left" title="Menu">
      <nav aria-label="Menu" className="flex flex-col gap-1 pt-2">
        {SHOP_NAV.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className="press display rounded-2xl px-3 py-2.5 text-[26px] hover:bg-soft"
          >
            {label}
          </Link>
        ))}
      </nav>
      {categories.length > 0 && (
        <div className="mt-6 rounded-[22px] bg-soft p-2">
          <p className="px-3 pb-1 pt-2 text-[13px] text-muted">Categories</p>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/shop?category=${c.slug}`}
              onClick={onClose}
              className="press flex items-center justify-between rounded-2xl px-3 py-2.5 text-[15px] font-medium hover:bg-white"
            >
              {c.name}
              <span className="text-[13px] font-normal tabular-nums text-dim">
                {c.productCount}
              </span>
            </Link>
          ))}
        </div>
      )}
      <div className="mt-6 px-3 text-[14px] text-muted">
        {user ? (
          <Link
            href="/account"
            onClick={onClose}
            className="font-medium text-ink underline-offset-4 hover:underline"
          >
            Signed in as {user.fullName}
          </Link>
        ) : (
          <Link
            href="/login"
            onClick={onClose}
            className="font-medium text-ink underline-offset-4 hover:underline"
          >
            Sign in or create an account
          </Link>
        )}
      </div>
    </Sheet>
  );
}
