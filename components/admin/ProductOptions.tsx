"use client";
import { useState } from "react";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import { toast } from "sonner";
import { Check, Plus, Trash2 } from "lucide-react";
import {
  Panel,
  adminButton,
  adminDangerButton,
  adminGhostButton,
  adminInput,
} from "@/components/admin/controls";
import ProductPhotos from "@/components/admin/ProductPhotos";
import { FormField } from "@/components/UI/FormField";
import {
  colorSchema,
  stockSchema,
  variantSchema,
  type ColorFormValues,
  type StockFormValues,
  type VariantFormValues,
} from "@/lib/adminSchemas";
import { applyApiErrors } from "@/lib/formErrors";
import type { AdminProductDetail, Color, Variant } from "@/lib/types";
import { zodResolver } from "@/lib/zodResolver";
import type { StockChange } from "@/store/services/adminApi";
import {
  useAddColorMutation,
  useAddVariantMutation,
  useChangeStockMutation,
  useDeleteColorMutation,
  useDeleteVariantMutation,
  useUpdateColorMutation,
  useUpdateVariantMutation,
} from "@/store/services/adminApi";
import { getApiErrorCode, getApiErrorMessage } from "@/store/api/getApiErrorMessage";

async function attempt(
  request: { unwrap: () => Promise<unknown> },
  success: string,
  fallback: string,
) {
  try {
    await request.unwrap();
    toast.success(success);
    return true;
  } catch (error) {
    toast.error(getApiErrorMessage(error, fallback));
    return false;
  }
}

export default function ProductOptions({ product }: { product: AdminProductDetail }) {
  return (
    <div className="space-y-3">
      <ColorsPanel product={product} />
      <VariantsPanel product={product} />
      <ProductPhotos product={product} />
    </div>
  );
}

function ColorsPanel({ product }: { product: AdminProductDetail }) {
  return (
    <Panel title="Colours" description="Each colour gets its own sizes and stock below.">
      <ul className="space-y-2">
        {product.colors.map((c) => (
          <ColorRow key={c.id} productId={product.id} color={c} />
        ))}
      </ul>
      <NewColorForm productId={product.id} />
    </Panel>
  );
}

function ColorRow({ productId, color }: { productId: string; color: Color }) {
  const [updateColor] = useUpdateColorMutation();
  const [deleteColor, { isLoading: deleting }] = useDeleteColorMutation();
  const {
    register,
    handleSubmit,
    setError,
    control,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ColorFormValues, unknown, { name: string; hex: string }>({
    resolver: zodResolver(colorSchema),
    defaultValues: { name: color.name, hex: color.hex },
  });
  const hex = useWatch({ control, name: "hex" });

  async function onSubmit(values: { name: string; hex: string }) {
    try {
      await updateColor({ productId, colorId: color.id, ...values }).unwrap();
      toast.success(`Saved ${values.name}`);
    } catch (error) {
      const message = applyApiErrors(
        error,
        setError,
        ["name", "hex"],
        "Could not save the colour.",
      );
      if (message) toast.error(message);
    }
  }

  async function onDelete() {
    if (!window.confirm(`Delete ${color.name}? Its sizes and stock go with it.`)) return;
    await attempt(
      deleteColor({ productId, colorId: color.id }),
      `Deleted ${color.name}`,
      "Could not delete the colour.",
    );
  }

  return (
    <li>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-wrap items-start gap-2"
      >
        <HexPicker
          id={`hex-${color.id}`}
          value={hex}
          onPick={(v) => setValue("hex", v, { shouldDirty: true })}
          register={register("hex")}
          error={errors.hex?.message}
        />
        <div className="min-w-40 flex-1">
          <label htmlFor={`cname-${color.id}`} className="sr-only">
            Colour name
          </label>
          <input
            id={`cname-${color.id}`}
            aria-invalid={errors.name ? true : undefined}
            className={adminInput}
            {...register("name")}
          />
          {errors.name && (
            <p role="alert" className="mt-1 text-[12px] text-sale">
              {errors.name.message}
            </p>
          )}
        </div>
        <button type="submit" disabled={!isDirty || isSubmitting} className={adminGhostButton}>
          <Check aria-hidden className="size-4" /> Save
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          className={`${adminDangerButton} h-10`}
          aria-label={`Delete ${color.name}`}
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      </form>
    </li>
  );
}

function NewColorForm({ productId }: { productId: string }) {
  const [addColor] = useAddColorMutation();
  const {
    register,
    handleSubmit,
    setError,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ColorFormValues, unknown, { name: string; hex: string }>({
    resolver: zodResolver(colorSchema),
    defaultValues: { name: "", hex: "#1d1d1f" },
  });
  const hex = useWatch({ control, name: "hex" });

  async function onSubmit(values: { name: string; hex: string }) {
    try {
      await addColor({ productId, ...values }).unwrap();
      toast.success(`Added ${values.name}`);
      reset({ name: "", hex: values.hex });
    } catch (error) {
      const message = applyApiErrors(error, setError, ["name", "hex"], "Could not add the colour.");
      if (message) toast.error(message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-4 flex flex-wrap items-start gap-2 rounded-[18px] bg-soft p-3"
    >
      <HexPicker
        id="hex-new"
        value={hex}
        onPick={(v) => setValue("hex", v)}
        register={register("hex")}
        error={errors.hex?.message}
      />
      <div className="min-w-40 flex-1">
        <label htmlFor="cname-new" className="sr-only">
          New colour name
        </label>
        <input
          id="cname-new"
          placeholder="Colour name, e.g. Olive"
          aria-invalid={errors.name ? true : undefined}
          className={adminInput}
          {...register("name")}
        />
        {errors.name && (
          <p role="alert" className="mt-1 text-[12px] text-sale">
            {errors.name.message}
          </p>
        )}
      </div>
      <button type="submit" disabled={isSubmitting} className={adminButton}>
        <Plus aria-hidden className="size-4" /> Add colour
      </button>
    </form>
  );
}

function HexPicker({
  id,
  value,
  onPick,
  register,
  error,
}: {
  id: string;
  value: string;
  onPick: (hex: string) => void;
  register: UseFormRegisterReturn<"hex">;
  error?: string;
}) {
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <div className="w-36">
      <div className="flex items-center gap-1.5">
        <label htmlFor={`${id}-swatch`} className="sr-only">
          Pick a colour
        </label>
        <input
          id={`${id}-swatch`}
          type="color"
          value={valid ? value.toLowerCase() : "#000000"}
          onChange={(e) => onPick(e.target.value)}
          className="size-10 shrink-0 cursor-pointer rounded-full border border-line bg-white p-0.5 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
        />
        <label htmlFor={id} className="sr-only">
          Hex
        </label>
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          className={`${adminInput} font-mono text-[13px]`}
          {...register}
        />
      </div>
      {error && (
        <p role="alert" className="mt-1 text-[12px] text-sale">
          {error}
        </p>
      )}
    </div>
  );
}

function VariantsPanel({ product }: { product: AdminProductDetail }) {
  const colorName = (id: string) => product.colors.find((c) => c.id === id)?.name ?? "Unknown";
  return (
    <Panel
      title="Sizes & stock"
      description="One row per colour and size. The shop disables sizes with 0 stock."
    >
      {product.colors.length === 0 ? (
        <p className="rounded-[18px] bg-soft px-4 py-6 text-center text-[14px] text-muted">
          Add a colour first, then its sizes.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-[18px] border border-line">
            <table className="w-full min-w-[760px] text-left text-[13.5px]">
              <thead className="bg-soft/60 text-[12.5px] text-muted">
                <tr>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    Colour
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    Size
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    SKU
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    Stock
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    Adjust stock
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {product.variants.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-muted">
                      No sizes yet.
                    </td>
                  </tr>
                ) : (
                  product.variants.map((v) => (
                    <VariantRow
                      key={v.id}
                      productId={product.id}
                      variant={v}
                      colors={product.colors}
                      colorName={colorName(v.colorId)}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
          <NewVariantForm productId={product.id} colors={product.colors} />
        </>
      )}
    </Panel>
  );
}

type VariantOutput = { colorId: string; size: string; sku: string; stock: number };

function VariantRow({
  productId,
  variant,
  colors,
  colorName,
}: {
  productId: string;
  variant: Variant;
  colors: Color[];
  colorName: string;
}) {
  const [updateVariant] = useUpdateVariantMutation();
  const [deleteVariant, { isLoading: deleting }] = useDeleteVariantMutation();
  const form = useForm<VariantFormValues, unknown, VariantOutput>({
    resolver: zodResolver(variantSchema),
    values: {
      colorId: variant.colorId,
      size: variant.size,
      sku: variant.sku,
      stock: String(variant.stock),
    },
  });
  const { register, handleSubmit, setError, formState } = form;
  const { errors, isDirty, isSubmitting } = formState;
  const formId = `variant-${variant.id}`;

  async function onSubmit({ colorId, size, sku }: VariantOutput) {
    try {
      await updateVariant({ productId, variantId: variant.id, colorId, size, sku }).unwrap();
      toast.success(`Saved ${sku}`);
    } catch (error) {
      if (getApiErrorCode(error) === "CONFLICT") {
        setError("sku", { type: "server", message: "SKU or colour/size already used" });
        return;
      }
      const message = applyApiErrors(
        error,
        setError,
        ["colorId", "size", "sku"],
        "Could not save the size.",
      );
      if (message) toast.error(message);
    }
  }

  async function onDelete() {
    if (!window.confirm(`Delete ${colorName} / ${variant.size}?`)) return;
    await attempt(
      deleteVariant({ productId, variantId: variant.id }),
      `Deleted ${variant.sku}`,
      "Could not delete the size.",
    );
  }

  const err = errors.colorId?.message ?? errors.size?.message ?? errors.sku?.message;

  return (
    <tr className="align-top">
      <td className="px-3 py-2">
        <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate />
        <label htmlFor={`${formId}-color`} className="sr-only">
          Colour
        </label>
        <select
          id={`${formId}-color`}
          form={formId}
          className={`${adminInput} h-9`}
          {...register("colorId")}
        >
          {colors.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </td>
      <td className="px-3 py-2">
        <label htmlFor={`${formId}-size`} className="sr-only">
          Size
        </label>
        <input
          id={`${formId}-size`}
          form={formId}
          aria-invalid={errors.size ? true : undefined}
          className={`${adminInput} h-9 w-20`}
          {...register("size")}
        />
      </td>
      <td className="px-3 py-2">
        <label htmlFor={`${formId}-sku`} className="sr-only">
          SKU
        </label>
        <input
          id={`${formId}-sku`}
          form={formId}
          aria-invalid={errors.sku ? true : undefined}
          className={`${adminInput} h-9 font-mono text-[12.5px]`}
          {...register("sku")}
        />
        {err && (
          <p role="alert" className="mt-1 text-[12px] text-sale">
            {err}
          </p>
        )}
      </td>
      <td
        className={`px-3 py-2 pt-4 font-semibold tabular-nums ${variant.stock === 0 ? "text-sale" : ""}`}
      >
        {variant.stock}
      </td>
      <td className="px-3 py-2">
        <StockAdjust productId={productId} variant={variant} />
      </td>
      <td className="px-3 py-2">
        <div className="flex justify-end gap-1">
          <button
            type="submit"
            form={formId}
            disabled={!isDirty || isSubmitting}
            className={`${adminGhostButton} h-9`}
          >
            Save
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className={adminDangerButton}
            aria-label={`Delete ${variant.sku}`}
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function StockAdjust({ productId, variant }: { productId: string; variant: Variant }) {
  const [changeStock] = useChangeStockMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StockFormValues, unknown, StockChange>({
    resolver: zodResolver(stockSchema),
    defaultValues: { mode: "delta", amount: "" },
  });

  async function onSubmit(change: StockChange) {
    setFormError(null);
    try {
      const updated = await changeStock({ productId, variantId: variant.id, change }).unwrap();
      toast.success(`${variant.sku}: stock is now ${updated.stock}`);
      reset({ mode: "delta", amount: "" });
    } catch (error) {
      setFormError(getApiErrorMessage(error, "Could not change the stock."));
    }
  }

  const id = `stock-${variant.id}`;
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="flex gap-1">
        <label htmlFor={`${id}-mode`} className="sr-only">
          How to change stock
        </label>
        <select id={`${id}-mode`} className={`${adminInput} h-9 w-[92px]`} {...register("mode")}>
          <option value="delta">± by</option>
          <option value="set">Set to</option>
        </select>
        <label htmlFor={`${id}-amount`} className="sr-only">
          Amount
        </label>
        <input
          id={`${id}-amount`}
          inputMode="numeric"
          placeholder="+10"
          aria-invalid={errors.amount ? true : undefined}
          className={`${adminInput} h-9 w-20`}
          {...register("amount")}
        />
        <button type="submit" disabled={isSubmitting} className={`${adminButton} h-9 px-3`}>
          Apply
        </button>
      </div>
      {(errors.amount?.message ?? formError) && (
        <p role="alert" className="mt-1 text-[12px] text-sale">
          {errors.amount?.message ?? formError}
        </p>
      )}
    </form>
  );
}

function NewVariantForm({ productId, colors }: { productId: string; colors: Color[] }) {
  const [addVariant] = useAddVariantMutation();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<VariantFormValues, unknown, VariantOutput>({
    resolver: zodResolver(variantSchema),
    defaultValues: { colorId: colors[0]?.id ?? "", size: "", sku: "", stock: "0" },
  });

  async function onSubmit(values: VariantOutput) {
    try {
      await addVariant({ productId, ...values }).unwrap();
      toast.success(`Added ${values.sku}`);
      reset({ colorId: getValues("colorId"), size: "", sku: "", stock: "0" });
    } catch (error) {
      const code = getApiErrorCode(error);
      if (code === "CONFLICT") {
        setError("sku", {
          type: "server",
          message: "This SKU, or this colour and size, already exists",
        });
        return;
      }
      if (code === "COLOR_PRODUCT_MISMATCH") {
        setError("colorId", { type: "server", message: getApiErrorMessage(error) });
        return;
      }
      const message = applyApiErrors(
        error,
        setError,
        ["colorId", "size", "sku", "stock"],
        "Could not add the size.",
      );
      if (message) toast.error(message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-4 grid gap-3 rounded-[18px] bg-soft p-3 sm:grid-cols-[1fr_0.6fr_1.2fr_0.6fr_auto] sm:items-start"
    >
      <FormField id="nv-color" label="Colour" error={errors.colorId}>
        {(aria) => (
          <select {...aria} className={adminInput} {...register("colorId")}>
            {colors.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <FormField id="nv-size" label="Size" error={errors.size}>
        {(aria) => <input {...aria} placeholder="M" className={adminInput} {...register("size")} />}
      </FormField>
      <FormField id="nv-sku" label="SKU" error={errors.sku}>
        {(aria) => (
          <input
            {...aria}
            placeholder="STU-ABC-OLIVE-M"
            className={`${adminInput} font-mono text-[13px]`}
            {...register("sku")}
          />
        )}
      </FormField>
      <FormField id="nv-stock" label="Stock" error={errors.stock}>
        {(aria) => (
          <input {...aria} inputMode="numeric" className={adminInput} {...register("stock")} />
        )}
      </FormField>
      <button type="submit" disabled={isSubmitting} className={`${adminButton} sm:mt-[26px]`}>
        <Plus aria-hidden className="size-4" /> Add size
      </button>
    </form>
  );
}
