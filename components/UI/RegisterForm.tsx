"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { LoaderCircle } from "lucide-react";
import { FormAlert, FormField, fieldInput, primaryButton } from "@/components/UI/FormField";
import { defaultHomeFor } from "@/lib/auth";
import { registerSchema, type RegisterValues } from "@/lib/authSchemas";
import { applyApiErrors } from "@/lib/formErrors";
import { useHydrated } from "@/lib/useHydrated";
import { zodResolver } from "@/lib/zodResolver";
import { getApiErrorCode } from "@/store/api/getApiErrorMessage";
import { useCurrentUser, useRegisterMutation } from "@/store/services/authApi";

const FIELDS = ["fullName", "email", "password"] as const;

export default function RegisterForm({ next = null }: { next?: string | null }) {
  const router = useRouter();
  const { user: liveUser } = useCurrentUser();
  const user = useHydrated() ? liveUser : null;
  const [registerUser] = useRegisterMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues, unknown, RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "", confirm: "" },
  });

  useEffect(() => {
    if (user) router.replace(next ?? defaultHomeFor(user));
  }, [user, next, router]);

  async function onSubmit({ fullName, email, password }: RegisterValues) {
    setFormError(null);
    try {
      const created = await registerUser({ fullName, email, password }).unwrap();
      toast.success(`Welcome to Studio, ${created.fullName.split(" ")[0] || "there"}`);
    } catch (error) {
      if (getApiErrorCode(error) === "EMAIL_TAKEN") {
        setError("email", {
          type: "server",
          message: "An account with this email already exists. Sign in instead.",
        });
        return;
      }
      setFormError(applyApiErrors(error, setError, FIELDS, "Could not create your account."));
    }
  }

  const query = next ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <FormField id="register-name" label="Full name" error={errors.fullName}>
        {(aria) => (
          <input
            {...aria}
            autoComplete="name"
            maxLength={120}
            className={fieldInput}
            {...register("fullName")}
          />
        )}
      </FormField>
      <FormField id="register-email" label="Email" error={errors.email}>
        {(aria) => (
          <input
            {...aria}
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder="you@example.com"
            className={fieldInput}
            {...register("email")}
          />
        )}
      </FormField>
      <FormField
        id="register-password"
        label="Password"
        error={errors.password}
        hint="8 to 72 characters, not your email"
      >
        {(aria) => (
          <input
            {...aria}
            type="password"
            autoComplete="new-password"
            maxLength={72}
            className={fieldInput}
            {...register("password")}
          />
        )}
      </FormField>
      <FormField id="register-confirm" label="Confirm password" error={errors.confirm}>
        {(aria) => (
          <input
            {...aria}
            type="password"
            autoComplete="new-password"
            maxLength={72}
            className={fieldInput}
            {...register("confirm")}
          />
        )}
      </FormField>
      {formError && <FormAlert>{formError}</FormAlert>}
      <p className="text-[13px] leading-relaxed text-muted">
        By creating an account you agree to how we handle your data in our{" "}
        <Link href="/privacy" className="font-medium text-ink underline underline-offset-4">
          Privacy Policy
        </Link>
        .
      </p>
      <button type="submit" disabled={isSubmitting || !!user} className={`${primaryButton} mt-2`}>
        {isSubmitting && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        {isSubmitting ? "Creating your account…" : user ? "Redirecting…" : "Create account"}
      </button>
      <p className="text-center text-[14px] text-muted">
        Already have an account?{" "}
        <Link href={`/login${query}`} className="font-medium text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  );
}
