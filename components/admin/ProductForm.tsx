"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import { Panel, adminButton, adminGhostButton, adminInput } from "@/components/admin/controls";
import Silhouette from "@/components/UI/Silhouette";
import { FormAlert, FormField } from "@/components/UI/FormField";
import { productSchema, type ProductFormOutput, type ProductFormValues } from "@/lib/adminSchemas";
import { applyApiErrors } from "@/lib/formErrors";
import { SILHOUETTES, type AdminProductDetail } from "@/lib/types";
import { cn } from "@/lib/utils";
import { zodResolver } from "@/lib/zodResolver";
import {
  useAdminCategoriesQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
} from "@/store/services/adminApi";
import { getApiErrorCode, getApiErrorMessage } from "@/store/api/getApiErrorMessage";

const FIELDS = [
  "slug",
  "name",
  "description",
  "categoryId",
  "price",
  "compareAtPrice",
  "badge",
  "badgeDark",
  "silhouette",
  "isActive",
  "details.fabric",
  "details.fit",
  "details.sustainability",
  "details.shipping",
] as const;

const textarea = `${adminInput} h-auto min-h-[88px] py-2.5 leading-relaxed`;

function toFormValues(product: AdminProductDetail | null): ProductFormValues {
  return {
    slug: product?.slug ?? "",
    name: product?.name ?? "",
    description: product?.description ?? "",
    categoryId: product?.category.id ?? "",
    price: product ? String(product.price) : "",
    compareAtPrice: product?.compareAtPrice != null ? String(product.compareAtPrice) : "",
    badge: product?.badge ?? "",
    badgeDark: product?.badgeDark ?? false,
    silhouette: product?.silhouette ?? "HOODIE",
    isActive: product?.isActive ?? true,
    details: {
      fabric: product?.details?.fabric ?? "",
      fit: product?.details?.fit ?? "",
      sustainability: product?.details?.sustainability ?? "",
      shipping: product?.details?.shipping ?? "",
      specs: (product?.details?.specs ?? []).map(([key, value]) => ({ key, value })),
    },
  };
}

export default function ProductForm({ product }: { product: AdminProductDetail | null }) {
  const router = useRouter();
  const { data: categories } = useAdminCategoriesQuery();
  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProductFormValues, unknown, ProductFormOutput>({
    resolver: zodResolver(productSchema),
    defaultValues: toFormValues(product),
  });
  const specs = useFieldArray({ control, name: "details.specs" });
  const silhouette = useWatch({ control, name: "silhouette" });

  async function onSubmit(values: ProductFormOutput) {
    setFormError(null);
    try {
      if (product) {
        const saved = await updateProduct({ id: product.id, ...values }).unwrap();
        reset(toFormValues(saved));
        toast.success(`Saved ${saved.name}`);
      } else {
        const created = await createProduct(values).unwrap();
        toast.success(`Created ${created.name}. Add its colours and sizes next.`);
        router.replace(`/admin/products/${created.id}`);
      }
    } catch (error) {
      const code = getApiErrorCode(error);
      if (code === "CONFLICT") {
        setError("slug", { type: "server", message: "Another product already uses this slug" });
        return;
      }
      if (code === "INVALID_PRICE") {
        setError("compareAtPrice", { type: "server", message: getApiErrorMessage(error) });
        return;
      }
      setFormError(applyApiErrors(error, setError, FIELDS, "Could not save the product."));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
      <Panel
        title={product ? "Product" : "New product"}
        description="What the shop shows on cards and the product page."
        actions={
          <label className="flex items-center gap-2 text-[14px] font-medium">
            <input type="checkbox" className="size-4 accent-[#1a7f45]" {...register("isActive")} />
            Live in the shop
          </label>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <FormField id="p-name" label="Name" error={errors.name}>
            {(aria) => <input {...aria} className={adminInput} {...register("name")} />}
          </FormField>
          <FormField
            id="p-slug"
            label="Slug"
            hint="The product's address: /products/<slug>"
            error={errors.slug}
          >
            {(aria) => <input {...aria} className={adminInput} {...register("slug")} />}
          </FormField>
          <FormField
            id="p-description"
            label="One-line description"
            error={errors.description}
            className="md:col-span-2"
          >
            {(aria) => (
              <input
                {...aria}
                maxLength={300}
                className={adminInput}
                {...register("description")}
              />
            )}
          </FormField>
          <FormField id="p-category" label="Category" error={errors.categoryId}>
            {(aria) => (
              <Controller
                control={control}
                name="categoryId"
                render={({ field }) => (
                  <select {...aria} {...field} className={adminInput}>
                    <option value="">Choose a category</option>
                    {categories?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              />
            )}
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="p-price" label="Price (KSh)" error={errors.price}>
              {(aria) => (
                <input
                  {...aria}
                  inputMode="numeric"
                  className={adminInput}
                  {...register("price")}
                />
              )}
            </FormField>
            <FormField
              id="p-compare"
              label="Was-price (KSh)"
              hint="Optional; must be higher"
              error={errors.compareAtPrice}
            >
              {(aria) => (
                <input
                  {...aria}
                  inputMode="numeric"
                  className={adminInput}
                  {...register("compareAtPrice")}
                />
              )}
            </FormField>
          </div>
          <FormField
            id="p-badge"
            label="Badge"
            hint="Optional, e.g. Bestseller"
            error={errors.badge}
          >
            {(aria) => <input {...aria} className={adminInput} {...register("badge")} />}
          </FormField>
          <label className="flex items-center gap-2 self-end pb-2.5 text-[14px]">
            <input type="checkbox" className="size-4 accent-[#141414]" {...register("badgeDark")} />
            Dark badge (for deals)
          </label>
        </div>

        <fieldset className="mt-5">
          <legend className="mb-2 pl-1 text-[13.5px] font-medium">
            Silhouette (shown when there is no photo)
          </legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {SILHOUETTES.map((s) => (
              <label
                key={s}
                className={cn(
                  "press flex cursor-pointer flex-col items-center gap-1 rounded-[16px] border border-line p-2 text-[12px] capitalize has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink",
                  silhouette === s && "border-ink bg-soft",
                )}
              >
                <input type="radio" value={s} className="sr-only" {...register("silhouette")} />
                <Silhouette kind={s} hex="#6b6f3e" flat className="size-12" />
                {s.toLowerCase()}
              </label>
            ))}
          </div>
        </fieldset>
      </Panel>

      <Panel
        title="Details"
        description="The product page's accordion. Leave a section empty to hide it."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <FormField id="p-fabric" label="Fabric & construction" error={errors.details?.fabric}>
            {(aria) => <textarea {...aria} className={textarea} {...register("details.fabric")} />}
          </FormField>
          <FormField id="p-fit" label="Fit & silhouette" error={errors.details?.fit}>
            {(aria) => <textarea {...aria} className={textarea} {...register("details.fit")} />}
          </FormField>
          <FormField
            id="p-sustainability"
            label="Organic & sustainability"
            error={errors.details?.sustainability}
          >
            {(aria) => (
              <textarea {...aria} className={textarea} {...register("details.sustainability")} />
            )}
          </FormField>
          <FormField id="p-shipping" label="Shipping & returns" error={errors.details?.shipping}>
            {(aria) => (
              <textarea {...aria} className={textarea} {...register("details.shipping")} />
            )}
          </FormField>
        </div>
        <div className="mt-5">
          <p className="mb-2 pl-1 text-[13.5px] font-medium">Specs</p>
          <div className="space-y-2">
            {specs.fields.map((field, index) => (
              <div key={field.id} className="flex gap-2">
                <label className="sr-only" htmlFor={`spec-k-${index}`}>
                  Spec name
                </label>
                <input
                  id={`spec-k-${index}`}
                  placeholder="Weight"
                  className={adminInput}
                  {...register(`details.specs.${index}.key`)}
                />
                <label className="sr-only" htmlFor={`spec-v-${index}`}>
                  Spec value
                </label>
                <input
                  id={`spec-v-${index}`}
                  placeholder="480 GSM heavyweight"
                  className={adminInput}
                  {...register(`details.specs.${index}.value`)}
                />
                <button
                  type="button"
                  onClick={() => specs.remove(index)}
                  aria-label="Remove spec"
                  className={`${adminGhostButton} w-10 shrink-0 px-0`}
                >
                  <X aria-hidden className="size-4" />
                </button>
              </div>
            ))}
            {specs.fields.length < 20 && (
              <button
                type="button"
                onClick={() => specs.append({ key: "", value: "" })}
                className={adminGhostButton}
              >
                <Plus aria-hidden className="size-4" /> Add spec
              </button>
            )}
          </div>
        </div>
      </Panel>

      {formError && <FormAlert>{formError}</FormAlert>}
      <div className="sticky bottom-3 z-10 flex justify-end gap-2 rounded-full bg-white/85 p-2 backdrop-blur">
        {product && (
          <button
            type="button"
            disabled={!isDirty || isSubmitting}
            onClick={() => reset(toFormValues(product))}
            className={adminGhostButton}
          >
            Discard changes
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting || (!!product && !isDirty)}
          className={adminButton}
        >
          {isSubmitting ? "Saving…" : product ? "Save product" : "Create product"}
        </button>
      </div>
    </form>
  );
}
