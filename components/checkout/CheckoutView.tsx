"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { CreditCard, LoaderCircle, Lock, Smartphone } from "lucide-react";
import OrderSummary from "@/components/checkout/OrderSummary";
import PaymentOutcome from "@/components/checkout/PaymentOutcome";
import { FormAlert, FormField, fieldInput, primaryButton } from "@/components/UI/FormField";
import { loginHref } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { checkoutSchema, type CheckoutValues } from "@/lib/checkoutSchema";
import { applyApiErrors } from "@/lib/formErrors";
import { ksh } from "@/lib/money";
import type {
  CheckoutOptions,
  DeliveryOptionId,
  DeliveryOptionInfo,
  PaymentMethod,
} from "@/lib/types";
import { useHydrated } from "@/lib/useHydrated";
import { cn } from "@/lib/utils";
import { zodResolver } from "@/lib/zodResolver";
import { apiSlice } from "@/store/api/apiSlice";
import { getApiErrorCode, getApiErrorMessage } from "@/store/api/getApiErrorMessage";
import { useAppDispatch } from "@/store/hooks";
import { useCurrentUser } from "@/store/services/authApi";
import { useCheckoutOptionsQuery, useStartCheckoutMutation } from "@/store/services/checkoutApi";

const FIELDS = [
  "paymentMethod",
  "deliveryOption",
  "phone",
  "addressLine1",
  "addressLine2",
  "town",
  "county",
  "notes",
] as const;
const MPESA_WAIT_SECONDS = 200;
const BAG_ERRORS = new Set(["INSUFFICIENT_STOCK", "ITEM_UNAVAILABLE", "CART_EMPTY"]);

function deliveryFeeFor(option: DeliveryOptionInfo | undefined, subtotal: number): number | null {
  if (!option) return null;
  if (option.freeFrom !== null && subtotal >= option.freeFrom) return 0;
  return option.fee;
}

export default function CheckoutView() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const hydrated = useHydrated();
  const { user, isLoading: userLoading } = useCurrentUser();
  const { lines, subtotal, loading: cartLoading, setOpen } = useCart();
  const { data: options, error: optionsError } = useCheckoutOptionsQuery();
  const [startCheckout] = useStartCheckoutMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState<{ number: string; prompt: string } | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues, unknown, CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: "MPESA",
      deliveryOption: "STANDARD",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      town: "",
      county: "",
      notes: "",
    },
  });
  const paymentMethod = useWatch({ control, name: "paymentMethod" });
  const [deliveryChoice, setDeliveryChoice] = useState<DeliveryOptionId | null>(null);

  useEffect(() => {
    if (!userLoading && !user) router.replace(loginHref("/checkout"));
  }, [userLoading, user, router]);

  const optionById = (id: DeliveryOptionId) =>
    options?.delivery.options.find((option) => option.id === id);
  const standardAvailable = deliveryFeeFor(optionById("STANDARD"), subtotal) !== null;
  const deliveryOption: DeliveryOptionId =
    deliveryChoice === "NEXT_DAY" || !standardAvailable ? "NEXT_DAY" : "STANDARD";
  const selected = optionById(deliveryOption);
  const deliveryFee = deliveryFeeFor(selected, subtotal);

  async function onSubmit(values: CheckoutValues) {
    setFormError(null);
    try {
      const result = await startCheckout({
        ...values,
        deliveryOption,
        addressLine2: values.addressLine2 || undefined,
        notes: values.notes || undefined,
      }).unwrap();

      if (result.payment.method === "CARD") {
        const url = new URL(result.payment.authorizationUrl);
        if (url.protocol !== "https:") throw new Error("Unexpected payment page address");
        setRedirecting(true);
        window.location.assign(url.toString());
        return;
      }
      setWaiting({ number: result.order.number, prompt: result.payment.displayText });
    } catch (error) {
      const code = getApiErrorCode(error);
      if (code && BAG_ERRORS.has(code)) {
        dispatch(apiSlice.util.invalidateTags(["Cart", "Products"]));
        setFormError(getApiErrorMessage(error, "Your bag changed. Check it and try again."));
        return;
      }
      setFormError(
        applyApiErrors(error, setError, FIELDS, "Could not start the payment. Please try again."),
      );
    }
  }

  if (!hydrated || userLoading || !user || cartLoading) {
    return <div aria-hidden className="h-[32rem] animate-pulse rounded-[40px] bg-soft" />;
  }

  if (waiting) {
    return (
      <PaymentOutcome
        number={waiting.number}
        method="MPESA"
        prompt={waiting.prompt}
        waitSeconds={MPESA_WAIT_SECONDS}
        onRetry={() => setWaiting(null)}
      />
    );
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-[40px] bg-soft px-6 py-14 text-center">
        <p className="display text-[24px]">Your bag is empty</p>
        <Link
          href="/shop"
          className="press mt-6 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-white"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  const summaryLines = lines.map((line) => ({
    key: line.key,
    name: line.name,
    detail: `${line.colorName} / ${line.size}`,
    quantity: line.quantity,
    lineTotal: line.lineTotal,
  }));
  const busy = isSubmitting || redirecting;
  const unavailable = options && !options.paymentsAvailable;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid items-start gap-3 lg:grid-cols-[1.4fr_1fr]"
    >
      <div className="space-y-3">
        <Section title="Delivery address">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="checkout-name" label="Full name" className="sm:col-span-2">
              {(aria) => (
                <input
                  {...aria}
                  value={user.fullName}
                  readOnly
                  className={cn(fieldInput, "bg-soft")}
                />
              )}
            </FormField>
            <FormField
              id="checkout-phone"
              label="Phone number"
              error={errors.phone}
              hint={
                paymentMethod === "MPESA"
                  ? "The M-Pesa prompt goes to this number"
                  : "For the delivery rider"
              }
              className="sm:col-span-2"
            >
              {(aria) => (
                <input
                  {...aria}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  placeholder="0712 345 678"
                  className={fieldInput}
                  {...register("phone")}
                />
              )}
            </FormField>
            <FormField
              id="checkout-address1"
              label="Street, building or estate"
              error={errors.addressLine1}
              className="sm:col-span-2"
            >
              {(aria) => (
                <input
                  {...aria}
                  autoComplete="address-line1"
                  maxLength={120}
                  className={fieldInput}
                  {...register("addressLine1")}
                />
              )}
            </FormField>
            <FormField
              id="checkout-address2"
              label="House, floor or landmark (optional)"
              error={errors.addressLine2}
              className="sm:col-span-2"
            >
              {(aria) => (
                <input
                  {...aria}
                  autoComplete="address-line2"
                  maxLength={120}
                  className={fieldInput}
                  {...register("addressLine2")}
                />
              )}
            </FormField>
            <FormField id="checkout-town" label="Town or area" error={errors.town}>
              {(aria) => (
                <input
                  {...aria}
                  autoComplete="address-level2"
                  maxLength={60}
                  className={fieldInput}
                  {...register("town")}
                />
              )}
            </FormField>
            <FormField id="checkout-county" label="County" error={errors.county}>
              {(aria) => (
                <select
                  {...aria}
                  autoComplete="address-level1"
                  className={fieldInput}
                  {...register("county")}
                >
                  <option value="">Choose a county</option>
                  {options?.counties.map((county) => (
                    <option key={county} value={county}>
                      {county}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <FormField
              id="checkout-notes"
              label="Notes for the rider (optional)"
              error={errors.notes}
              className="sm:col-span-2"
            >
              {(aria) => (
                <textarea
                  {...aria}
                  rows={2}
                  maxLength={300}
                  className={cn(fieldInput, "h-auto py-3")}
                  {...register("notes")}
                />
              )}
            </FormField>
          </div>
        </Section>

        <Section title="Delivery">
          <DeliveryChoices
            options={options}
            subtotal={subtotal}
            value={deliveryOption}
            onChange={setDeliveryChoice}
          />
        </Section>

        <Section title="Payment">
          <div role="radiogroup" aria-label="Payment method" className="grid gap-2 sm:grid-cols-2">
            <MethodCard
              method="MPESA"
              selected={paymentMethod === "MPESA"}
              onSelect={() => setValue("paymentMethod", "MPESA")}
              icon={<Smartphone aria-hidden className="size-5" />}
              title="M-Pesa"
              description="Approve a prompt on your phone"
            />
            <MethodCard
              method="CARD"
              selected={paymentMethod === "CARD"}
              onSelect={() => setValue("paymentMethod", "CARD")}
              icon={<CreditCard aria-hidden className="size-5" />}
              title="Card"
              description="Debit or credit card, on Paystack's secure page"
            />
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-muted">
            <Lock aria-hidden className="size-3.5" /> Payments are processed by Paystack. We never
            see your card or PIN.
          </p>
        </Section>
      </div>

      <div className="space-y-3 lg:sticky lg:top-24">
        <div className="rounded-[40px] bg-soft p-2">
          <OrderSummary
            lines={summaryLines}
            subtotal={subtotal}
            deliveryLabel={selected?.label ?? "Delivery"}
            deliveryFee={deliveryFee}
            total={deliveryFee === null ? null : subtotal + deliveryFee}
            note={
              options
                ? `Items are held for ${options.reservationMinutes} minutes while you pay. The total is confirmed by our server before you are charged.`
                : undefined
            }
          />
        </div>
        {optionsError && (
          <FormAlert>
            {getApiErrorMessage(optionsError, "Could not load delivery options.")}
          </FormAlert>
        )}
        {unavailable && (
          <FormAlert>Online payment is not available right now. Please try again later.</FormAlert>
        )}
        {formError && <FormAlert>{formError}</FormAlert>}
        <button
          type="submit"
          disabled={busy || !options || !!unavailable || deliveryFee === null}
          className={primaryButton}
        >
          {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
          {redirecting
            ? "Opening the secure card page…"
            : isSubmitting
              ? "Starting payment…"
              : deliveryFee === null
                ? "Pay"
                : `Pay ${ksh(subtotal + deliveryFee)} with ${paymentMethod === "MPESA" ? "M-Pesa" : "card"}`}
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full text-center text-[13.5px] font-medium text-muted underline underline-offset-4"
        >
          Edit bag
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[40px] bg-soft p-2">
      <div className="rounded-[32px] bg-white p-6 sm:p-7">
        <h2 className="display mb-5 text-[22px]">{title}</h2>
        {children}
      </div>
    </section>
  );
}

function DeliveryChoices({
  options,
  subtotal,
  value,
  onChange,
}: {
  options: CheckoutOptions | undefined;
  subtotal: number;
  value: string;
  onChange: (id: DeliveryOptionId) => void;
}) {
  if (!options) return <div aria-hidden className="h-20 animate-pulse rounded-[20px] bg-soft" />;
  return (
    <div role="radiogroup" aria-label="Delivery option" className="grid gap-2">
      {options.delivery.options.map((option) => {
        const fee = deliveryFeeFor(option, subtotal);
        const disabled = fee === null;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={value === option.id}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            className={cn(
              "press flex items-center justify-between gap-3 rounded-[20px] border px-4 py-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              value === option.id ? "border-ink bg-soft" : "border-line hover:border-ink/40",
            )}
          >
            <span>
              <span className="block text-[15px] font-medium">{option.label}</span>
              <span className="text-[13px] text-muted">
                {disabled
                  ? `Available on orders from ${ksh(option.freeFrom ?? 0)}`
                  : option.description}
              </span>
            </span>
            <span className="shrink-0 text-[14.5px] font-medium tabular-nums">
              {fee === null ? "—" : fee === 0 ? "Free" : ksh(fee)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function MethodCard({
  selected,
  onSelect,
  icon,
  title,
  description,
}: {
  method: PaymentMethod;
  selected: boolean;
  onSelect: () => void;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "press flex items-start gap-3 rounded-[20px] border px-4 py-3.5 text-left transition-colors",
        selected ? "border-ink bg-soft" : "border-line hover:border-ink/40",
      )}
    >
      <span className="mt-0.5">{icon}</span>
      <span>
        <span className="block text-[15px] font-medium">{title}</span>
        <span className="text-[13px] text-muted">{description}</span>
      </span>
    </button>
  );
}
