"use client";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max: number;
  disabled?: boolean;
  label: string;
  size?: "sm" | "md";
}

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  disabled,
  label,
  size = "md",
}: QuantityStepperProps) {
  const button = cn(
    "press grid place-items-center rounded-full hover:bg-white disabled:opacity-35",
    size === "sm" ? "size-7" : "size-10",
  );
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center rounded-full bg-soft p-1",
        size === "sm" ? "gap-1" : "gap-2",
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <Minus aria-hidden className="size-3.5" />
      </button>
      <span
        aria-live="polite"
        className={cn(
          "text-center font-medium tabular-nums",
          size === "sm" ? "w-5 text-[13px]" : "w-6 text-[15px]",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Plus aria-hidden className="size-3.5" />
      </button>
    </div>
  );
}
