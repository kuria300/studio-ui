import type { DeliveryOptionId, OrderStatus, PaymentMethod } from "@/lib/types";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
  NEEDS_REVIEW: "Being reviewed",
};

export const ORDER_STATUS_TONE: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-soft2 text-ink",
  PAID: "bg-free-bg text-free",
  SHIPPED: "bg-ink text-white",
  DELIVERED: "bg-free-bg text-free",
  CANCELLED: "bg-soft text-muted",
  EXPIRED: "bg-soft text-muted",
  NEEDS_REVIEW: "bg-sale/10 text-sale",
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  MPESA: "M-Pesa",
  CARD: "Card",
};

export const DELIVERY_LABEL: Record<DeliveryOptionId, string> = {
  STANDARD: "Standard delivery",
  NEXT_DAY: "Next-day delivery",
};

const dateTime = new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short" });
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

export const ORDER_NUMBER = /^ST-[0-9A-HJKMNP-TV-Z]{8}$/;
