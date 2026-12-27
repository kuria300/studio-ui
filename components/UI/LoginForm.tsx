"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { LoaderCircle } from "lucide-react";
import { FormAlert, FormField, fieldInput, primaryButton } from "@/components/UI/FormField";
import { defaultHomeFor } from "@/lib/auth";
import { loginSchema, type LoginValues } from "@/lib/authSchemas";
import { applyApiErrors } from "@/lib/formErrors";
import { useHydrated } from "@/lib/useHydrated";
import { zodResolver } from "@/lib/zodResolver";
import { useCurrentUser, useLoginMutation } from "@/store/services/authApi";

const FIELDS = ["email", "password"] as const;

export default function LoginForm({ next = null }: { next?: string | null }) {
  const router = useRouter();
  const { user: liveUser } = useCurrentUser();
  const user = useHydrated() ? liveUser : null;
  const [login] = useLoginMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues, unknown, LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (user) router.replace(next ?? defaultHomeFor(user));
  }, [user, next, router]);

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      const signedIn = await login(values).unwrap();
      toast.success(`Welcome back, ${signedIn.fullName.split(" ")[0] || "there"}`);
    } catch (error) {
      setFormError(applyApiErrors(error, setError, FIELDS, "Could not sign you in. Try again."));
    }
  }

  const query = next ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <FormField id="login-email" label="Email" error={errors.email}>
        {(aria) => (
          <input
            {...aria}
            type="email"
            maxLength={254}
            autoComplete="email"
            placeholder="you@example.com"
            className={fieldInput}
            {...register("email")}
          />
        )}
      </FormField>
      <FormField id="login-password" label="Password" error={errors.password}>
        {(aria) => (
          <input
            {...aria}
            type="password"
            maxLength={72}
            autoComplete="current-password"
            className={fieldInput}
            {...register("password")}
          />
        )}
      </FormField>
      {formError && <FormAlert>{formError}</FormAlert>}
      <button type="submit" disabled={isSubmitting || !!user} className={`${primaryButton} mt-2`}>
        {isSubmitting && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        {isSubmitting ? "Signing in…" : user ? "Redirecting…" : "Sign in"}
      </button>
      <p className="text-center text-[14px] text-muted">
        New here?{" "}
        <Link
          href={`/register${query}`}
          className="font-medium text-ink underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
