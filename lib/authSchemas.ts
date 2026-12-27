import { z } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "Enter your email")
  .max(254, "Use at most 254 characters")
  .pipe(z.email("Enter a valid email"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(72, "Use at most 72 characters"),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Enter your full name")
      .max(120, "Use at most 120 characters"),
    email,
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .max(72, "Use at most 72 characters")
      .refine((value) => new Set(value).size >= 4, "Use at least 4 different characters"),
    confirm: z.string(),
  })
  .refine((v) => v.password.toLowerCase() !== v.email.trim().toLowerCase(), {
    message: "Your password cannot be your email address",
    path: ["password"],
  })
  .refine((v) => v.password === v.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

export type LoginValues = z.input<typeof loginSchema>;
export type RegisterValues = z.input<typeof registerSchema>;
