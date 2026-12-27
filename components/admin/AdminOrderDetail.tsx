"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ChevronLeft, PackageCheck, Truck } from "lucide-react";
import { adminButton } from "@/components/admin/controls";
import OrderDetailCard from "@/components/orders/OrderDetailCard";
import { formatDateTime } from "@/lib/orders";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";
import { useAdminOrderQuery, useUpdateOrderStatusMutation } from "@/store/services/adminApi";

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, error } = useAdminOrderQuery(id);
  const [updateStatus, { isLoading: saving }] = useUpdateOrderStatusMutation();

  async function advance(status: "SHIPPED" | "DELIVERED") {
    try {
      await updateStatus({ id, status }).unwrap();
      toast.success(
        status === "SHIPPED"
          ? "Marked shipped. The customer has been emailed."
          : "Marked delivered.",
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not update the order."));
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/admin/orders"
          className="press inline-flex h-10 items-center gap-1 rounded-full px-3 text-[14px] font-medium text-muted hover:bg-white hover:text-ink"
        >
          <ChevronLeft aria-hidden className="size-4" /> All orders
        </Link>
        {order?.status === "PAID" && (
          <button
            type="button"
            disabled={saving}
            onClick={() => advance("SHIPPED")}
            className={adminButton}
          >
            <Truck aria-hidden className="size-4" /> Mark shipped
          </button>
        )}
        {order?.status === "SHIPPED" && (
          <button
            type="button"
            disabled={saving}
            onClick={() => advance("DELIVERED")}
            className={adminButton}
          >
            <PackageCheck aria-hidden className="size-4" /> Mark delivered
          </button>
        )}
      </div>

      {isLoading ? (
        <div aria-hidden className="h-96 animate-pulse rounded-[28px] bg-white" />
      ) : error || !order ? (
        <p className="rounded-[24px] bg-white p-6 text-sale">
          {getApiErrorMessage(error, "Could not load the order.")}
        </p>
      ) : (
        <>
          <div className="rounded-[28px] bg-white p-5 text-[14px]">
            <h2 className="display text-[24px]">{order.number}</h2>
            <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
              <Row label="Customer email" value={order.email} />
              <Row label="Paystack reference" value={order.paymentReference} mono />
              <Row
                label="Receipt email"
                value={
                  order.emails.confirmationSentAt
                    ? formatDateTime(order.emails.confirmationSentAt)
                    : "Not sent yet"
                }
              />
              <Row
                label="Shipped email"
                value={
                  order.emails.shippedSentAt
                    ? formatDateTime(order.emails.shippedSentAt)
                    : "Not sent yet"
                }
              />
            </dl>
            {order.status === "NEEDS_REVIEW" && (
              <p className="mt-4 rounded-[14px] bg-sale/[0.07] px-4 py-3 text-sale">
                Paystack took a payment for this order, but the stock was gone or the amount did not
                match. Check the transaction in the Paystack dashboard (search the reference above),
                then restock or refund.
              </p>
            )}
          </div>
          <div className="[&>div>div]:bg-white [&_section]:bg-white">
            <OrderDetailCard order={order} />
          </div>
        </>
      )}
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[12.5px] text-dim">{label}</dt>
      <dd className={mono ? "break-all font-mono text-[13px]" : "break-all"}>{value}</dd>
    </div>
  );
}
