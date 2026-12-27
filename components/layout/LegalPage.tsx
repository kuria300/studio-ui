import type { ReactNode } from "react";
import { BUSINESS, businessDetailsMissing } from "@/lib/site";

export default function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated?: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <article className="mx-auto max-w-[72ch] rounded-[40px] bg-soft px-6 py-10 sm:px-12 sm:py-14">
        <h1 className="display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.05]">{title}</h1>
        {updated && <p className="mt-3 text-[13px] text-dim">Last updated {updated}</p>}
        {intro && <div className="mt-6 text-[16px] leading-relaxed text-muted">{intro}</div>}
        <div className="legal mt-8 space-y-8 text-[15px] leading-relaxed text-muted [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:text-[18px] [&_h2]:font-semibold [&_h2]:text-ink [&_li]:mt-1.5 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
      </article>
    </main>
  );
}

export function ToBeCompleted() {
  if (!businessDetailsMissing()) return null;
  return (
    <aside
      role="note"
      className="rounded-[20px] border border-dashed border-sale/40 bg-white p-4 text-[14px] text-ink"
    >
      <strong>To be completed before launch.</strong> Some business details (legal name, address,
      contact email, data protection officer, ODPC registration) are not filled in yet. They are
      marked &ldquo;to be confirmed&rdquo; below.
    </aside>
  );
}

export function Detail({ value }: { value: (typeof BUSINESS)[keyof typeof BUSINESS] }) {
  return value ? <>{value}</> : <mark className="rounded bg-sale/10 px-1 text-sale">to be confirmed</mark>;
}
