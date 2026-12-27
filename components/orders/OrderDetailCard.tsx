import OrderSummary from "@/components/checkout/OrderSummary";
import OrderStatusPill from "@/components/orders/OrderStatusPill";
import { DELIVERY_LABEL, formatDateTime, PAYMENT_METHOD_LABEL } from "@/lib/orders";
import type { Order } from "@/lib/types";

export default function OrderDetailCard({ order }: { order: Order }) {
  const timeline = [
    ["Placed", order.createdAt],
    ["Paid", order.paidAt],
    ["Shipped", order.shippedAt],
    ["Delivered", order.deliveredAt],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const { shipping } = order;

  return (
    <div className="grid items-start gap-3 lg:grid-cols-[1.4fr_1fr]">
      <div className="rounded-[40px] bg-soft p-2">
        <OrderSummary
          lines={order.items.map((item, index) => ({
            key: `${item.sku}-${index}`,
            name: item.productName,
            detail: `${item.colorName} / ${item.size}`,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
          }))}
          subtotal={order.subtotal}
          deliveryLabel={DELIVERY_LABEL[order.deliveryOption]}
          deliveryFee={order.deliveryFee}
          total={order.total}
        />
      </div>
      <div className="space-y-3">
        <section className="rounded-[32px] bg-soft p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="display text-[20px]">Status</h2>
            <OrderStatusPill status={order.status} />
          </div>
          <ol className="mt-4 space-y-2 text-[14px]">
            {timeline.map(([label, at]) => (
              <li key={label} className="flex justify-between gap-3">
                <span className="text-muted">{label}</span>
                <time dateTime={at}>{formatDateTime(at)}</time>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[13.5px] text-muted">
            Paid with {PAYMENT_METHOD_LABEL[order.paymentMethod]}
          </p>
        </section>
        <section className="rounded-[32px] bg-soft p-6 text-[14.5px] leading-relaxed">
          <h2 className="display mb-3 text-[20px]">Delivery address</h2>
          <p>
            {shipping.fullName}
            <br />
            {shipping.addressLine1}
            {shipping.addressLine2 && (
              <>
                <br />
                {shipping.addressLine2}
              </>
            )}
            <br />
            {shipping.town}, {shipping.county}
            <br />
            {shipping.phone}
          </p>
          {shipping.notes && (
            <p className="mt-3 text-[13.5px] text-muted">Notes: {shipping.notes}</p>
          )}
        </section>
      </div>
    </div>
  );
}
