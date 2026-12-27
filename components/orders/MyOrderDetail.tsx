"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import OrderDetailCard from "@/components/orders/OrderDetailCard";
import { loginHref } from "@/lib/auth";
import { useHydrated } from "@/lib/useHydrated";
import { getApiErrorCode, getApiErrorMessage } from "@/store/api/getApiErrorMessage";
import { useCurrentUser } from "@/store/services/authApi";
import { useOrderQuery } from "@/store/services/ordersApi";

export default function MyOrderDetail({ number }: { number: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { user, isLoading: userLoading } = useCurrentUser();
  const { data: order, isLoading, error } = useOrderQuery(number, { skip: !user });

  useEffect(() => {
    if (!userLoading && !user) router.replace(loginHref(`/account/orders/${number}`));
  }, [userLoading, user, router, number]);

  return (
    <div className="space-y-3">
      <Link
        href="/account/orders"
        className="press inline-flex h-10 items-center gap-1 rounded-full px-3 text-[14px] font-medium text-muted hover:bg-soft hover:text-ink"
      >
        <ChevronLeft aria-hidden className="size-4" /> All orders
      </Link>
      {!hydrated || userLoading || !user || isLoading ? (
        <div aria-hidden className="h-96 animate-pulse rounded-[40px] bg-soft" />
      ) : error ? (
        <p className="rounded-[24px] bg-soft p-6 text-sale">
          {getApiErrorCode(error) === "ORDER_NOT_FOUND"
            ? "We could not find that order."
            : getApiErrorMessage(error, "Could not load the order.")}
        </p>
      ) : order ? (
        <OrderDetailCard order={order} />
      ) : null}
    </div>
  );
}
