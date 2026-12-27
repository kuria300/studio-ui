export type Build = 0 | 1 | 2;

export const BUILDS: { value: Build; label: string }[] = [
  { value: 0, label: "Slim" },
  { value: 1, label: "Athletic" },
  { value: 2, label: "Broad" },
];

export const HEIGHT_MIN = 150;
export const HEIGHT_MAX = 205;

export function recommendedRow(heightCm: number, build: Build, rowCount: number): number {
  const base =
    heightCm < 165 ? 0 : heightCm < 175 ? 1 : heightCm < 185 ? 2 : heightCm < 192 ? 3 : 4;
  return Math.min(Math.max(base + (build - 1), 0), Math.max(rowCount - 1, 0));
}
