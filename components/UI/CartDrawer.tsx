"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ShoppingBag } from "lucide-react";
import Sheet from "@/components/UI/Sheet";
import ProductVisual from "@/components/UI/ProductVisual";
import QuantityStepper from "@/components/UI/QuantityStepper";
import { loginHref } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { ksh } from "@/lib/money";
import { useCurrentUser } from "@/store/services/authApi";
import { useCheckoutOptionsQuery } from "@/store/services/checkoutApi";

export default function CartDrawer() {
  const router = useRouter();
  const { lines, count, subtotal, open, setOpen, setQuantity, remove, busy, loading } = useCart();
  const { user } = useCurrentUser();
  const { data: options } = useCheckoutOptionsQuery(undefined, { skip: !open });
  const threshold = options?.delivery.freeDeliveryThreshold;
  const close = () => setOpen(false);
  const remaining = threshold === undefined ? 0 : Math.max(0, threshold - subtotal);
  const progress = threshold ? Math.min(1, subtotal / threshold) : 0;

  function goToCheckout() {
    close();
    router.push(user ? "/checkout" : loginHref("/checkout"));
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      side="right"
      title={count > 0 ? `Your bag (${count})` : "Your bag"}
      footer={
        lines.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[15px] text-muted">Subtotal</span>
              <span className="display text-[22px] tabular-nums">{ksh(subtotal)}</span>
            </div>
            <button
              type="button"
              onClick={goToCheckout}
              disabled={busy}
              className="press h-13 w-full rounded-full bg-ink text-[15px] font-medium text-white hover:bg-black disabled:opacity-60"
            >
              {user ? "Checkout" : "Sign in to check out"}
            </button>
            <p className="text-center text-[12.5px] text-muted">Pay with M-Pesa or card</p>
          </div>
        ) : null
      }
    >
      {loading ? (
        <p className="py-10 text-center text-[14px] text-muted">Loading your bag…</p>
      ) : lines.length === 0 ? (
        <div className="flex flex-col items-center px-4 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-soft">
            <ShoppingBag aria-hidden className="size-6" />
          </span>
          <p className="display mt-5 text-[22px]">Your bag is empty</p>
          <p className="mt-1.5 max-w-[16rem] text-[14px] text-muted">
            Pieces you add show up here, with their colour and size.
          </p>
          <Link
            href="/shop"
            onClick={close}
            className="press mt-6 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-white"
          >
            Browse the shop
          </Link>
        </div>
      ) : (
        <>
          {threshold !== undefined && (
            <div className="mb-4 rounded-[20px] bg-soft p-4">
              <p className="text-[13.5px]">
                {remaining === 0 ? (
                  <span className="inline-flex items-center rounded-full bg-free-bg px-2 py-0.5 font-medium text-free">
                    Free standard delivery unlocked
                  </span>
                ) : (
                  <>
                    Add <strong className="font-semibold tabular-nums">{ksh(remaining)}</strong>{" "}
                    more for free standard delivery
                  </>
                )}
              </p>
              <div
                className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-soft2"
                role="progressbar"
                aria-label="Progress to free delivery"
                aria-valuemin={0}
                aria-valuemax={threshold}
                aria-valuenow={Math.min(subtotal, threshold)}
              >
                <motion.div
                  className="h-full rounded-full bg-ink"
                  initial={false}
                  animate={{ width: `${progress * 100}%` }}
                  transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
                />
              </div>
            </div>
          )}
          <ul className="divide-y divide-line" aria-busy={busy}>
            {lines.map((line) => (
              <li key={line.key} className="flex gap-3.5 py-4">
                <Link
                  href={`/products/${line.slug}`}
                  onClick={close}
                  className="size-[84px] shrink-0 overflow-hidden rounded-[18px]"
                  tabIndex={-1}
                  aria-hidden
                >
                  <ProductVisual
                    image={line.image}
                    silhouette={line.silhouette}
                    hex={line.colorHex}
                    label={line.name}
                    sizes="84px"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${line.slug}`}
                      onClick={close}
                      className="text-[14.5px] font-medium leading-snug hover:underline"
                    >
                      {line.name}
                    </Link>
                    <span className="shrink-0 text-[14px] font-semibold tabular-nums">
                      {ksh(line.lineTotal)}
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted">
                    <span
                      aria-hidden
                      className="size-2.5 rounded-full border border-black/15"
                      style={{ background: line.colorHex }}
                    />
                    {line.colorName} / {line.size}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <QuantityStepper
                      size="sm"
                      label={`Quantity of ${line.name}`}
                      value={line.quantity}
                      max={Math.max(line.maxQuantity, line.quantity)}
                      disabled={busy}
                      onChange={(next) => setQuantity(line.key, next)}
                    />
                    <button
                      type="button"
                      onClick={() => remove(line.key)}
                      disabled={busy}
                      className="press rounded-full px-2 py-1 text-[13px] text-muted hover:text-ink disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  );
}
