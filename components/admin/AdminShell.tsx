"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { LayoutDashboard, LogOut, Menu, Receipt, Shirt, Store, Tags, X } from "lucide-react";
import { LogoGlyph } from "@/components/layout/Logo";
import { loginHref } from "@/lib/auth";
import { useHydrated } from "@/lib/useHydrated";
import { cn } from "@/lib/utils";
import { useCurrentUser, useLogoutMutation } from "@/store/services/authApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

export const ADMIN_NAV = [
  {
    href: "/admin",
    label: "Overview",
    icon: LayoutDashboard,
    blurb: "What the shop holds right now",
  },
  {
    href: "/admin/orders",
    label: "Orders",
    icon: Receipt,
    blurb: "Paid orders to ship, and their history",
  },
  {
    href: "/admin/products",
    label: "Products",
    icon: Shirt,
    blurb: "Prices, colours, sizes, stock and photos",
  },
  {
    href: "/admin/categories",
    label: "Categories",
    icon: Tags,
    blurb: "How the shop groups its products",
  },
];

const current = (path: string) =>
  ADMIN_NAV.find((n) => (n.href === "/admin" ? path === "/admin" : path.startsWith(n.href))) ??
  ADMIN_NAV[0]!;

export default function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { user: liveUser, isLoading, isAdmin } = useCurrentUser();
  const hydrated = useHydrated();
  const user = hydrated ? liveUser : null;
  const [open, setOpen] = useState(false);
  const [logout, { isLoading: loggingOut }] = useLogoutMutation();

  useEffect(() => {
    if (isLoading) return;
    if (!liveUser) router.replace(loginHref(path));
    else if (!isAdmin) router.replace("/staff-only");
  }, [isLoading, liveUser, isAdmin, path, router]);

  async function onLogout() {
    try {
      await logout().unwrap();
      router.replace("/");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not sign you out. Try again."));
    }
  }

  const page = current(path);

  return (
    <div className="min-h-dvh bg-soft text-ink">
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/25 lg:hidden"
        />
      )}
      <aside
        id="admin-sidebar"
        className={cn(
          "fixed inset-y-2 left-2 z-50 flex w-60 flex-col rounded-[28px] bg-white p-3 transition-transform duration-500 ease-[var(--ease-sheet)] lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-[110%]",
        )}
      >
        <div className="flex h-12 items-center justify-between px-2">
          <Link href="/admin" className="press flex items-center gap-2 rounded-full">
            <LogoGlyph />
            <span className="leading-tight">
              <span className="display block text-[15px]">STUDIO</span>
              <span className="block text-[11.5px] text-dim">Back office</span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="press grid size-9 place-items-center rounded-full hover:bg-soft lg:hidden"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
        <nav aria-label="Admin" className="mt-4 flex-1 space-y-1">
          {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
            const active = page.href === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "press flex h-11 items-center gap-3 rounded-full px-4 text-[14.5px] text-muted hover:bg-soft hover:text-ink",
                  active && "bg-ink font-medium text-white hover:bg-ink hover:text-white",
                )}
              >
                <Icon aria-hidden className="size-[18px]" />
                {label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/"
          className="press flex h-11 items-center gap-3 rounded-full px-4 text-[14.5px] text-muted hover:bg-soft hover:text-ink"
        >
          <Store aria-hidden className="size-[18px]" />
          View shop
        </Link>
      </aside>

      <div className="lg:pl-[15.5rem]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 bg-soft/85 px-4 backdrop-blur-xl md:px-6">
          <button
            type="button"
            aria-label="Open menu"
            aria-controls="admin-sidebar"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="press grid size-10 place-items-center rounded-full bg-white lg:hidden"
          >
            <Menu aria-hidden className="size-5" />
          </button>
          <div className="min-w-0">
            <p className="display truncate text-[18px]">{page.label}</p>
            <p className="hidden truncate text-[12.5px] text-muted sm:block">{page.blurb}</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right leading-tight md:block">
              <p className="text-[14px] font-medium">{user?.fullName ?? ""}</p>
              <p className="text-[12.5px] text-muted">{user?.email ?? ""}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              disabled={loggingOut}
              className="press inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium hover:bg-soft2 disabled:opacity-50"
            >
              <LogOut aria-hidden className="size-4" />
              <span className="hidden sm:inline">{loggingOut ? "Signing out…" : "Sign out"}</span>
            </button>
          </div>
        </header>
        <main className="p-3 pb-10 sm:p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
