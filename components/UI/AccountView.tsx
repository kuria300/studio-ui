"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginHref } from "@/lib/auth";
import { useHydrated } from "@/lib/useHydrated";
import { useSignOut } from "@/lib/useSignOut";
import { useWishlist } from "@/lib/wishlist";
import { useCart } from "@/lib/cart";
import { useCurrentUser } from "@/store/services/authApi";

export default function AccountView() {
  const router = useRouter();
  const { user, isLoading, isAdmin } = useCurrentUser();
  const { signOut, signingOut } = useSignOut();
  const { ids } = useWishlist();
  const { count } = useCart();
  const hydrated = useHydrated();

  useEffect(() => {
    if (!isLoading && !user) router.replace(loginHref("/account"));
  }, [isLoading, user, router]);

  if (!hydrated || !user) {
    return <div aria-hidden className="h-64 animate-pulse rounded-[40px] bg-soft" />;
  }

  return (
    <div className="grid gap-3 md:grid-cols-[1.3fr_1fr]">
      <section aria-labelledby="profile-heading" className="rounded-[40px] bg-soft p-2">
        <div className="rounded-[32px] bg-white p-6 sm:p-8">
          <span
            aria-hidden
            className="display grid size-16 place-items-center rounded-full bg-ink text-[24px] text-white"
          >
            {user.fullName.trim().charAt(0).toUpperCase() || "S"}
          </span>
          <h2 id="profile-heading" className="display mt-5 text-[28px]">
            {user.fullName}
          </h2>
          <dl className="mt-5 grid gap-3 text-[14.5px] sm:grid-cols-2">
            <div className="rounded-[18px] bg-soft px-4 py-3">
              <dt className="text-[12.5px] text-dim">Email</dt>
              <dd className="mt-0.5 break-all font-medium">{user.email}</dd>
            </div>
            <div className="rounded-[18px] bg-soft px-4 py-3">
              <dt className="text-[12.5px] text-dim">Account</dt>
              <dd className="mt-0.5 font-medium">{isAdmin ? "Admin" : "Customer"}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="press mt-6 h-11 rounded-full bg-soft px-6 text-[14px] font-medium hover:bg-soft2 disabled:opacity-50"
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </section>
      <div className="grid gap-3">
        <Link href="/wishlist" className="press rounded-[32px] bg-soft p-6 hover:bg-soft2">
          <span className="display text-[40px] tabular-nums">{ids.length}</span>
          <span className="mt-1 block text-[14.5px] text-muted">Saved to your wishlist</span>
        </Link>
        <div className="rounded-[32px] bg-soft p-6">
          <span className="display text-[40px] tabular-nums">{count}</span>
          <span className="mt-1 block text-[14.5px] text-muted">In your bag</span>
        </div>
        <Link href="/account/orders" className="press rounded-[32px] bg-soft p-6 hover:bg-soft2">
          <span className="display text-[22px]">Your orders</span>
          <span className="mt-1 block text-[14.5px] text-muted">
            Track deliveries and see receipts
          </span>
        </Link>
        {isAdmin && (
          <Link href="/admin" className="press rounded-[32px] bg-ink p-6 text-white hover:bg-black">
            <span className="display text-[22px]">Back office</span>
            <span className="mt-1 block text-[14px] text-white/65">
              Products, stock and categories
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
