import { z } from "zod";
import { SILHOUETTES } from "@/lib/types";

const slug = z
  .string()
  .trim()
  .min(1, "Enter a slug")
  .max(100, "100 characters at most")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

const wholeNumber = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,9}$/, `Enter ${label} as a whole number`)
    .transform(Number);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `${max} characters at most`)
    .transform((v) => (v === "" ? undefined : v));

export const categorySchema = z.object({
  slug,
  name: z.string().trim().min(1, "Enter a name").max(80, "80 characters at most"),
  position: z
    .string()
    .trim()
    .regex(/^\d{0,5}$/, "Use a whole number")
    .transform((v) => (v === "" ? undefined : Number(v))),
});
export type CategoryFormValues = z.input<typeof categorySchema>;

export const productSchema = z
  .object({
    slug,
    name: z.string().trim().min(1, "Enter a product name").max(150, "150 characters at most"),
    description: z
      .string()
      .trim()
      .min(1, "Enter a one-line description")
      .max(300, "300 characters at most"),
    categoryId: z.string().min(1, "Choose a category"),
    price: wholeNumber("the price"),
    compareAtPrice: z
      .string()
      .trim()
      .regex(/^(\d{1,9})?$/, "Enter a whole number, or leave empty")
      .transform((v) => (v === "" ? null : Number(v))),
    badge: z
      .string()
      .trim()
      .max(60, "60 characters at most")
      .transform((v) => (v === "" ? null : v)),
    badgeDark: z.boolean(),
    silhouette: z.enum(SILHOUETTES),
    isActive: z.boolean(),
    details: z.object({
      fabric: optionalText(2000),
      fit: optionalText(2000),
      sustainability: optionalText(2000),
      shipping: optionalText(2000),
      specs: z
        .array(
          z.object({
            key: z.string().trim().max(100, "100 characters at most"),
            value: z.string().trim().max(200, "200 characters at most"),
          }),
        )
        .max(20, "20 specs at most"),
    }),
  })
  .superRefine((v, ctx) => {
    if (v.compareAtPrice !== null && v.compareAtPrice <= v.price) {
      ctx.addIssue({
        code: "custom",
        path: ["compareAtPrice"],
        message: "The was-price must be higher than the price",
      });
    }
  })
  .transform(({ details, ...rest }) => {
    const specs = details.specs
      .filter((s) => s.key !== "" && s.value !== "")
      .map((s): [string, string] => [s.key, s.value]);
    const cleaned = {
      fabric: details.fabric,
      fit: details.fit,
      sustainability: details.sustainability,
      shipping: details.shipping,
      ...(specs.length > 0 ? { specs } : {}),
    };
    const hasDetails = Object.values(cleaned).some((value) => value !== undefined);
    return { ...rest, details: hasDetails ? cleaned : null };
  });
export type ProductFormValues = z.input<typeof productSchema>;
export type ProductFormOutput = z.output<typeof productSchema>;

const hex = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour such as #1d1d1f")
  .transform((v) => v.toLowerCase());

export const colorSchema = z.object({
  name: z.string().trim().min(1, "Enter a colour name").max(50, "50 characters at most"),
  hex,
});
export type ColorFormValues = z.input<typeof colorSchema>;

export const variantSchema = z.object({
  colorId: z.string().min(1, "Choose a colour"),
  size: z.string().trim().min(1, "Enter a size").max(20, "20 characters at most"),
  sku: z
    .string()
    .trim()
    .toUpperCase()
    .min(1, "Enter a SKU")
    .max(64, "64 characters at most")
    .regex(/^[A-Z0-9-]+$/, "Letters, numbers and hyphens only"),
  stock: wholeNumber("stock"),
});
export type VariantFormValues = z.input<typeof variantSchema>;

export const stockSchema = z
  .object({
    mode: z.enum(["set", "delta"]),
    amount: z
      .string()
      .trim()
      .regex(/^-?\d{1,7}$/, "Enter a whole number"),
  })
  .superRefine((v, ctx) => {
    const n = Number(v.amount);
    if (v.mode === "set" && n < 0)
      ctx.addIssue({ code: "custom", path: ["amount"], message: "Stock cannot be negative" });
    if (v.mode === "delta" && n === 0)
      ctx.addIssue({ code: "custom", path: ["amount"], message: "Enter a change other than 0" });
  })
  .transform((v) => (v.mode === "set" ? { stock: Number(v.amount) } : { delta: Number(v.amount) }));
export type StockFormValues = z.input<typeof stockSchema>;

export const imageSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Enter an image URL")
    .max(2048, "2048 characters at most")
    .refine(
      (v) => (v.startsWith("/") && !v.startsWith("//")) || /^https?:\/\//i.test(v),
      "Use a path starting with / or an http(s) URL",
    ),
  alt: z.string().trim().min(1, "Describe the photo").max(200, "200 characters at most"),
  colorId: z.string().transform((v) => (v === "" ? undefined : v)),
});
export type ImageFormValues = z.input<typeof imageSchema>;

export const photoDetailsSchema = z.object({
  alt: z
    .string()
    .trim()
    .max(200, "200 characters at most")
    .transform((v) => (v === "" ? undefined : v)),
  colorId: z.string().transform((v) => (v === "" ? undefined : v)),
});
export type PhotoDetailsValues = z.input<typeof photoDetailsSchema>;

export const photoEditSchema = z.object({
  alt: imageSchema.shape.alt,
  colorId: z.string().transform((v) => (v === "" ? null : v)),
});
export type PhotoEditValues = z.input<typeof photoEditSchema>;
