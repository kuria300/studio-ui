import { ksh } from "@/lib/money";

export interface SummaryLine {
  key: string;
  name: string;
  detail: string;
  quantity: number;
  lineTotal: number;
}

export default function OrderSummary({
  lines,
  subtotal,
  deliveryLabel,
  deliveryFee,
  total,
  note,
}: {
  lines: SummaryLine[];
  subtotal: number;
  deliveryLabel: string;
  deliveryFee: number | null;
  total: number | null;
  note?: string;
}) {
  return (
    <div className="rounded-[32px] bg-white p-6">
      <h2 className="display text-[22px]">Summary</h2>
      <ul className="mt-4 divide-y divide-line">
        {lines.map((line) => (
          <li key={line.key} className="flex items-start justify-between gap-3 py-3 text-[14.5px]">
            <span className="min-w-0">
              <span className="block font-medium">{line.name}</span>
              <span className="text-[13px] text-muted">
                {line.detail} · Qty {line.quantity}
              </span>
            </span>
            <span className="shrink-0 tabular-nums">{ksh(line.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-3 space-y-2 border-t border-line pt-4 text-[14.5px]">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="tabular-nums">{ksh(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">{deliveryLabel}</dt>
          <dd className="tabular-nums">
            {deliveryFee === null ? "Not available" : deliveryFee === 0 ? "Free" : ksh(deliveryFee)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-ink pt-3">
          <dt className="font-medium">Total</dt>
          <dd className="display text-[24px] tabular-nums">{total === null ? "—" : ksh(total)}</dd>
        </div>
      </dl>
      {note && <p className="mt-3 text-[12.5px] leading-relaxed text-muted">{note}</p>}
    </div>
  );
}
