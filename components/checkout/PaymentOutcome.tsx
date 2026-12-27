"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { CircleAlert, CircleCheck, Clock, LoaderCircle, Smartphone } from "lucide-react";
import { ksh } from "@/lib/money";
import type { Order } from "@/lib/types";
import { apiSlice } from "@/store/api/apiSlice";
import { useAppDispatch } from "@/store/hooks";
import { useOrderQuery } from "@/store/services/ordersApi";

const POLL_MS = 3000;

export default function PaymentOutcome({
  number,
  method,
  prompt,
  waitSeconds,
  onRetry,
}: {
  number: string;
  method: "MPESA" | "CARD";
  prompt?: string;
  waitSeconds: number;
  onRetry?: () => void;
}) {
  const dispatch = useAppDispatch();
  const [secondsLeft, setSecondsLeft] = useState(waitSeconds);
  const timedOut = secondsLeft <= 0;
  const {
    data: order,
    error,
    refetch,
  } = useOrderQuery(number, {
    pollingInterval: timedOut ? 0 : POLL_MS,
    skipPollingIfUnfocused: false,
  });
  const status = order?.status;
  const settled = status !== undefined && status !== "PENDING_PAYMENT";

  useEffect(() => {
    if (settled || timedOut) return;
    const timer = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(timer);
  }, [settled, timedOut]);

  useEffect(() => {
    if (status === "PAID" || status === "NEEDS_REVIEW") {
      dispatch(apiSlice.util.invalidateTags(["Cart", "Orders", "Products"]));
    }
  }, [status, dispatch]);

  if (status === "PAID" || status === "SHIPPED" || status === "DELIVERED")
    return <Placed order={order!} />;

  if (status === "NEEDS_REVIEW") {
    return (
      <Panel
        icon={<CircleAlert aria-hidden className="size-6 text-sale" />}
        title="We received your payment"
      >
        <p>
          Something needs a second look before we can confirm order <strong>{number}</strong> (for
          example, an item sold out while you were paying). We have been alerted and will contact
          you, and refund you if we cannot fulfil it.
        </p>
        <OrderLink number={number} />
      </Panel>
    );
  }

  if (status === "CANCELLED" || status === "EXPIRED") {
    return (
      <Panel
        icon={<CircleAlert aria-hidden className="size-6 text-sale" />}
        title="The payment did not go through"
      >
        <p>
          {status === "EXPIRED"
            ? "The time to pay ran out, so the items were released. Nothing was charged."
            : "The payment was declined or cancelled. Nothing was charged."}{" "}
          Your bag is unchanged.
        </p>
        <RetryButton onRetry={onRetry} />
      </Panel>
    );
  }

  if (timedOut) {
    return (
      <Panel icon={<Clock aria-hidden className="size-6" />} title="Still waiting for confirmation">
        <p>
          We have not heard back from {method === "MPESA" ? "M-Pesa" : "your bank"} yet. If you
          completed the payment, it will show on your order shortly; we will also email you a
          receipt.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSecondsLeft(waitSeconds);
              void refetch();
            }}
            className="press h-11 rounded-full bg-ink px-6 text-[14px] font-medium text-white"
          >
            Check again
          </button>
          <Link
            href={`/account/orders/${number}`}
            className="press inline-flex h-11 items-center rounded-full bg-soft px-6 text-[14px] font-medium"
          >
            View order
          </Link>
        </div>
      </Panel>
    );
  }

  return (
    <Panel
      icon={
        method === "MPESA" ? (
          <Smartphone aria-hidden className="size-6" />
        ) : (
          <LoaderCircle aria-hidden className="size-6 animate-spin" />
        )
      }
      title={method === "MPESA" ? "Check your phone" : "Confirming your payment"}
    >
      <div role="status" aria-live="polite">
        {method === "MPESA" ? (
          <p>{prompt || "Enter your M-Pesa PIN on your phone to pay."}</p>
        ) : (
          <p>This usually takes a few seconds.</p>
        )}
        <p className="mt-3 inline-flex items-center gap-2 text-[13.5px] text-muted">
          <LoaderCircle aria-hidden className="size-4 animate-spin" />
          Waiting for confirmation · {Math.floor(secondsLeft / 60)}:
          {String(secondsLeft % 60).padStart(2, "0")}
        </p>
        {error && <p className="mt-2 text-[13px] text-sale">Connection problem. Still trying…</p>}
      </div>
      {method === "MPESA" && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 text-[13.5px] font-medium underline underline-offset-4"
        >
          Wrong number or no prompt? Start again
        </button>
      )}
    </Panel>
  );
}

function Placed({ order }: { order: Order }) {
  return (
    <Panel
      icon={<CircleCheck aria-hidden className="size-6 text-free" />}
      title="Thank you. Your order is confirmed."
    >
      <p>
        Order <strong>{order.number}</strong> · {ksh(order.total)} paid. We have emailed your
        receipt and will email again when it ships.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={`/account/orders/${order.number}`}
          className="press inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-white"
        >
          View order
        </Link>
        <Link
          href="/shop"
          className="press inline-flex h-11 items-center rounded-full bg-soft px-6 text-[14px] font-medium"
        >
          Keep shopping
        </Link>
      </div>
    </Panel>
  );
}

function RetryButton({ onRetry }: { onRetry?: () => void }) {
  return onRetry ? (
    <button
      type="button"
      onClick={onRetry}
      className="press mt-5 h-11 rounded-full bg-ink px-6 text-[14px] font-medium text-white"
    >
      Try again
    </button>
  ) : (
    <Link
      href="/checkout"
      className="press mt-5 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-white"
    >
      Back to checkout
    </Link>
  );
}

function OrderLink({ number }: { number: string }) {
  return (
    <Link
      href={`/account/orders/${number}`}
      className="press mt-5 inline-flex h-11 items-center rounded-full bg-soft px-6 text-[14px] font-medium"
    >
      View order
    </Link>
  );
}

function Panel({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-[560px] rounded-[40px] bg-soft p-2">
      <div className="rounded-[32px] bg-white p-7 text-[15px] leading-relaxed sm:p-9">
        <span className="grid size-12 place-items-center rounded-full bg-soft">{icon}</span>
        <h2 className="display mt-5 text-[26px] leading-tight">{title}</h2>
        <div className="mt-3 text-muted [&_strong]:text-ink">{children}</div>
      </div>
    </section>
  );
}
