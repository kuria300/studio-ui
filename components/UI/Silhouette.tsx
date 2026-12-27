import type { Silhouette as SilhouetteKind } from "@/lib/types";
import { cn } from "@/lib/utils";

const PATHS: Record<SilhouetteKind, string> = {
  HOODIE: "M30 24 40 16q-2-12 10-13 12 1 10 13l10 8 15 19-10 8-5-6v42H30V45l-5 6-10-8Z",
  TEE: "M32 20 44 15q6 8 12 0l12 5 16 14-10 10-6-6v46H32V38l-6 6-10-10Z",
  SHOE: "M10 68q0-16 12-19l16 2q6-11 17-8l8 5q18 6 25 11 5 4 3 9Z",
  COAT: "M38 12 50 18 62 12 74 16 82 24 88 70 80 72 74 38V92H26V38l-6 34-8-2 6-46 8-8Z",
  PANTS: "M31 12h38l5 78H57L50 40l-7 50H26Z",
  BEANIE: "M24 64q0-40 26-42 26 2 26 42Z",
};

interface SilhouetteProps {
  kind: SilhouetteKind;
  hex: string;
  className?: string;
  flat?: boolean;
}

export default function Silhouette({ kind, hex, className, flat }: SilhouetteProps) {
  const sheen = `sheen-${kind}-${hex.replace("#", "")}`;
  const d = PATHS[kind];
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cn("block", className)}>
      <defs>
        <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
      </defs>
      {!flat && <ellipse cx="50" cy="95" rx="32" ry="3" fill="rgba(0,0,0,.13)" />}
      <path d={d} fill={hex} stroke="rgba(0,0,0,.25)" strokeWidth=".8" strokeLinejoin="round" />
      {kind === "SHOE" && <rect x="8" y="66" width="84" height="8" rx="4" fill="rgba(0,0,0,.4)" />}
      {kind === "BEANIE" && (
        <rect
          x="22"
          y="60"
          width="56"
          height="14"
          rx="4"
          fill={hex}
          stroke="rgba(0,0,0,.25)"
          strokeWidth=".8"
        />
      )}
      {kind === "BEANIE" && (
        <rect x="22" y="60" width="56" height="14" rx="4" fill="rgba(0,0,0,.18)" />
      )}
      <path d={d} fill={`url(#${sheen})`} />
      {kind === "BEANIE" && (
        <rect x="22" y="60" width="56" height="14" rx="4" fill={`url(#${sheen})`} />
      )}
    </svg>
  );
}

export const tintFor = (hex: string) => `color-mix(in srgb, ${hex} 16%, #f5f5f3)`;
