"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { Pager, adminInput } from "@/components/admin/controls";
import OrderStatusPill from "@/components/orders/OrderStatusPill";
import { ksh } from "@/lib/money";
import { formatDateTime, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "@/lib/orders";
import type { AdminOrder, OrderStatus } from "@/lib/types";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";
import { useAdminOrdersQuery } from "@/store/services/adminApi";

const PAGE_SIZE = 20;
const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];

export default function OrdersAdmin() {
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<OrderStatus | "">("PAID");
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, error } = useAdminOrdersQuery(
    { q: q || undefined, status: status || undefined, page, limit: PAGE_SIZE },
    { pollingInterval: 60_000 },
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQ(text.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text]);

  const columns: Column<AdminOrder>[] = [
    {
      key: "number",
      header: "Order",
      sortValue: (o) => o.number,
      cell: (o) => (
        <span>
          <Link href={`/admin/orders/${o.id}`} className="block font-medium hover:underline">
            {o.number}
          </Link>
          <span className="text-[12.5px] text-dim">{formatDateTime(o.createdAt)}</span>
        </span>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      sortValue: (o) => o.shipping.fullName,
      cell: (o) => (
        <span className="block min-w-0">
          <span className="block truncate">{o.shipping.fullName}</span>
          <span className="block truncate text-[12.5px] text-dim">{o.email}</span>
        </span>
      ),
    },
    {
      key: "county",
      header: "County",
      sortValue: (o) => o.shipping.county,
      cell: (o) => o.shipping.county,
    },
    { key: "method", header: "Paid with", cell: (o) => PAYMENT_METHOD_LABEL[o.paymentMethod] },
    {
      key: "total",
      header: "Total",
      sortValue: (o) => o.total,
      className: "tabular-nums",
      cell: (o) => ksh(o.total),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (o) => o.status,
      cell: (o) => <OrderStatusPill status={o.status} />,
    },
  ];

  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <DataTable
      columns={columns}
      rows={data?.items}
      rowKey={(o) => o.id}
      isLoading={isLoading}
      error={error ? getApiErrorMessage(error, "Could not load orders.") : null}
      empty={q || status ? "No orders match." : "No orders yet."}
      toolbar={
        <>
          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dim"
            />
            <label htmlFor="admin-order-search" className="sr-only">
              Search orders
            </label>
            <input
              id="admin-order-search"
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Order number, name or email"
              className={`${adminInput} pl-9`}
            />
          </div>
          <label htmlFor="admin-order-status" className="sr-only">
            Status
          </label>
          <select
            id="admin-order-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as OrderStatus | "");
              setPage(1);
            }}
            className={`${adminInput} w-auto`}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {ORDER_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
          {isFetching && !isLoading && <span className="text-[12.5px] text-dim">Updating…</span>}
        </>
      }
      footer={data && <Pager page={page} pages={pages} total={data.total} onPage={setPage} />}
    />
  );
}
