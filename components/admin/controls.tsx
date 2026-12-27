"use client";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const adminInput =
  "h-10 w-full rounded-[12px] border border-line bg-white px-3 text-[14px] outline-none transition-[border-color,box-shadow] focus:border-ink focus:shadow-[0_0_0_3px_rgba(20,20,20,.08)] aria-[invalid=true]:border-sale";

export const adminButton =
  "press inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-4 text-[13.5px] font-medium text-white hover:bg-black disabled:opacity-50";

export const adminGhostButton =
  "press inline-flex h-10 items-center justify-center gap-2 rounded-full bg-soft px-4 text-[13.5px] font-medium hover:bg-soft2 disabled:opacity-50";

export const adminDangerButton =
  "press inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-sale hover:bg-sale/[0.08] disabled:opacity-50";

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-10 shrink-0 rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-free" : "bg-soft2",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-[var(--ease-spring)]",
          checked ? "translate-x-[18px]" : "translate-x-0.5",
        )}
      />
    </button>
  );
}

export function Pager({
  page,
  pages,
  total,
  onPage,
}: {
  page: number;
  pages: number;
  total: number;
  onPage: (page: number) => void;
}) {
  if (pages <= 1) return <p className="mt-3 px-1 text-[13px] text-muted">{total} in total</p>;
  return (
    <div className="mt-4 flex items-center justify-between gap-3 px-1 text-[13px] text-muted">
      <span>
        Page {page} of {pages}, {total} in total
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className={adminGhostButton}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className={adminGhostButton}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] bg-white p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="display text-[20px]">{title}</h2>
          {description && <p className="mt-1 text-[13.5px] text-muted">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
