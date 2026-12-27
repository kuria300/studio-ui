"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import OrderStatusPill from "@/components/orders/OrderStatusPill";
import { loginHref } from "@/lib/auth";
import { ksh } from "@/lib/money";
import { formatDateTime } from "@/lib/orders";
import { useHydrated } from "@/lib/useHydrated";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";
import { useCurrentUser } from "@/store/services/authApi";
import { useMyOrdersQuery } from "@/store/services/ordersApi";

const PAGE_SIZE = 10;

export default function MyOrders() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { user, isLoading: userLoading } = useCurrentUser();
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useMyOrdersQuery({ page, limit: PAGE_SIZE }, { skip: !user });

  useEffect(() => {
    if (!userLoading && !user) router.replace(loginHref("/account/orders"));
  }, [userLoading, user, router]);

  if (!hydrated || userLoading || !user || isLoading) {
    return <div aria-hidden className="h-64 animate-pulse rounded-[40px] bg-soft" />;
  }
  if (error)
    return (
      <p className="rounded-[24px] bg-soft p-6 text-sale">
        {getApiErrorMessage(error, "Could not load your orders.")}
      </p>
    );
  if (!data || data.items.length === 0) {
    return (
      <div className="rounded-[40px] bg-soft px-6 py-14 text-center">
        <p className="display text-[24px]">No orders yet</p>
        <p className="mt-1.5 text-[14px] text-muted">When you place an order it shows up here.</p>
        <Link
          href="/shop"
          className="press mt-6 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-white"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  return (
    <div className="rounded-[40px] bg-soft p-2">
      <ul className="divide-y divide-line rounded-[32px] bg-white">
        {data.items.map((order) => (
          <li key={order.number}>
            <Link
              href={`/account/orders/${order.number}`}
              className="flex items-center gap-4 px-5 py-4 hover:bg-soft/60 sm:px-7"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{order.number}</span>
                <span className="text-[13px] text-muted">
                  {formatDateTime(order.createdAt)} · {order.itemCount}{" "}
                  {order.itemCount === 1 ? "item" : "items"}
                </span>
              </span>
              <OrderStatusPill status={order.status} />
              <span className="hidden w-24 text-right tabular-nums sm:block">
                {ksh(order.total)}
              </span>
              <ChevronRight aria-hidden className="size-4 text-dim" />
            </Link>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 text-[13px] text-muted">
          <span>
            Page {page} of {pages}
          </span>
          <span className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="press h-9 rounded-full bg-white px-4 font-medium disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
              className="press h-9 rounded-full bg-white px-4 font-medium disabled:opacity-50"
            >
              Next
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
