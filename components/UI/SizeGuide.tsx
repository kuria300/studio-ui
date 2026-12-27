"use client";
import { useState } from "react";
import { BUILDS, HEIGHT_MAX, HEIGHT_MIN, recommendedRow, type Build } from "@/lib/sizeFit";
import type { SizeGuide as SizeGuideData } from "@/lib/types";
import { cn } from "@/lib/utils";

const UNIT_LABEL: Record<string, string> = { in: "inches", cm: "centimetres" };

interface SizeGuideProps {
  guide: SizeGuideData;
  onApply?: (size: string) => void;
  availableSizes?: string[];
}

export default function SizeGuide({ guide, onApply, availableSizes }: SizeGuideProps) {
  const [height, setHeight] = useState(178);
  const [build, setBuild] = useState<Build>(1);
  const rows = guide.rows;
  const index = recommendedRow(height, build, rows.length);
  const recommended = rows[index];
  const roomier = rows[index + 1];
  const canApply =
    !!onApply && !!recommended && (!availableSizes || availableSizes.includes(recommended.size));

  return (
    <div className="space-y-5">
      <div className="overflow-x-auto rounded-[20px] bg-soft p-1.5">
        <table className="w-full min-w-[320px] text-left text-[14px] tabular-nums">
          <caption className="px-3 pb-1 pt-2 text-left text-[13px] text-muted">
            Garment measurements in {UNIT_LABEL[guide.unit] ?? guide.unit}
          </caption>
          <thead className="text-[12.5px] text-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                Size
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Chest
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Length
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Sleeve
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.size}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "transition-colors duration-300",
                  i === index && "bg-white font-semibold shadow-[0_1px_0_rgba(0,0,0,.04)]",
                )}
              >
                <th scope="row" className="rounded-l-[14px] px-3 py-2.5 font-semibold">
                  {row.size}
                </th>
                <td className="px-3 py-2.5">{row.chest}</td>
                <td className="px-3 py-2.5">{row.length}</td>
                <td className="rounded-r-[14px] px-3 py-2.5">{row.sleeve}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-[20px] border border-line p-4">
        <h3 className="text-[15px] font-semibold">Find your fit</h3>
        <label
          htmlFor="fit-height"
          className="mt-3 flex items-baseline justify-between text-[14px]"
        >
          <span className="text-muted">Your height</span>
          <span className="font-semibold tabular-nums">{height} cm</span>
        </label>
        <input
          id="fit-height"
          type="range"
          min={HEIGHT_MIN}
          max={HEIGHT_MAX}
          value={height}
          onChange={(e) => setHeight(Number(e.target.value))}
          className="mt-2 w-full accent-ink"
        />
        <div
          role="radiogroup"
          aria-label="Build"
          className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-soft p-1"
        >
          {BUILDS.map((b) => (
            <button
              key={b.value}
              type="button"
              role="radio"
              aria-checked={build === b.value}
              onClick={() => setBuild(b.value)}
              className={cn(
                "press h-9 rounded-full text-[13.5px] font-medium text-muted",
                build === b.value && "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,.08)]",
              )}
            >
              {b.label}
            </button>
          ))}
        </div>
        {recommended && (
          <p className="mt-4 text-[14.5px] leading-relaxed" aria-live="polite">
            We recommend size <strong className="font-semibold">{recommended.size}</strong> for a
            standard fit
            {roomier ? (
              <>
                , or <strong className="font-semibold">{roomier.size}</strong> for a runway drape.
              </>
            ) : (
              "."
            )}
          </p>
        )}
        {onApply && recommended && (
          <button
            type="button"
            disabled={!canApply}
            onClick={() => onApply(recommended.size)}
            className="press mt-4 h-12 w-full rounded-full bg-ink text-[14.5px] font-medium text-white disabled:opacity-40"
          >
            {canApply
              ? `Apply size ${recommended.size} & continue`
              : `Size ${recommended.size} is not stocked`}
          </button>
        )}
      </div>
    </div>
  );
}
