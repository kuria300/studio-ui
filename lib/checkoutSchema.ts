import { z } from "zod";

export const checkoutSchema = z.object({
  paymentMethod: z.enum(["MPESA", "CARD"]),
  deliveryOption: z.enum(["STANDARD", "NEXT_DAY"]),
  phone: z
    .string()
    .trim()
    .max(20, "Use at most 20 characters")
    .refine(
      (value) => /^(?:\+?254|0)[17]\d{8}$/.test(value.replace(/[\s-]/g, "")),
      "Enter a Kenyan mobile number, e.g. 0712 345 678",
    ),
  addressLine1: z
    .string()
    .trim()
    .min(3, "Enter your street, building or estate")
    .max(120, "Use at most 120 characters"),
  addressLine2: z.string().trim().max(120, "Use at most 120 characters"),
  town: z.string().trim().min(2, "Enter your town or area").max(60, "Use at most 60 characters"),
  county: z.string().min(1, "Choose a county"),
  notes: z.string().trim().max(300, "Use at most 300 characters"),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
