import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function OrderStatusPill({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[12.5px] font-medium",
        ORDER_STATUS_TONE[status],
      )}
    >
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}
