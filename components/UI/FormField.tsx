import type { ReactNode } from "react";
import type { FieldError } from "react-hook-form";
import { cn } from "@/lib/utils";

export const fieldInput =
  "h-12 w-full rounded-[16px] border border-line bg-white px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-dim focus:border-ink focus:shadow-[0_0_0_3px_rgba(20,20,20,.08)] aria-[invalid=true]:border-sale disabled:bg-soft";

export const primaryButton =
  "press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-7 text-[15px] font-medium text-white hover:bg-black disabled:opacity-50";

interface AriaProps {
  id: string;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
}

interface FormFieldProps {
  id: string;
  label: string;
  error?: Pick<FieldError, "message"> | null;
  hint?: string;
  className?: string;
  children: (aria: AriaProps) => ReactNode;
}

export function FormField({ id, label, error, hint, className, children }: FormFieldProps) {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block pl-1 text-[13.5px] font-medium">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {hint && !error && (
        <span id={`${id}-hint`} className="mt-1.5 block pl-1 text-[12.5px] text-muted">
          {hint}
        </span>
      )}
      {error?.message && (
        <span id={`${id}-error`} role="alert" className="mt-1.5 block pl-1 text-[12.5px] text-sale">
          {error.message}
        </span>
      )}
    </div>
  );
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className={cn("rounded-[14px] bg-sale/[0.07] px-4 py-3 text-[14px] text-sale")}>
      {children}
    </p>
  );
}
