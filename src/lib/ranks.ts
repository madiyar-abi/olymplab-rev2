import { makeT, type T } from "./i18n";

// Диапазоны рейтинга по рангам Codeforces и их привычные цвета (подстроены под обе темы).
export type RankBand = { min: number; max: number; label: string; color: string };

export const rankBands: RankBand[] = [
  { min: 0, max: 1199, label: "до 1200", color: "#8a8a8a" },
  { min: 1200, max: 1399, label: "1200–1399", color: "#22a34a" },
  { min: 1400, max: 1599, label: "1400–1599", color: "#10a69a" },
  { min: 1600, max: 1899, label: "1600–1899", color: "#4169ff" },
  { min: 1900, max: 2099, label: "1900–2099", color: "#b14fd1" },
  { min: 2100, max: 2399, label: "2100–2399", color: "#f08c00" },
  { min: 2400, max: 5000, label: "2400+", color: "#e5383b" },
];

export const rankColor = (rating: number) => rankBands.find((b) => rating <= b.max)!.color;

export function rangeLabel(min?: number, max?: number, t: T = makeT("ru")) {
  const band = rankBands.find((b) => b.min === (min ?? 0) && b.max === (max ?? 5000));
  if (band) return t(band.label);
  if (min !== undefined && max !== undefined) return `${min}–${max}`;
  return min !== undefined ? t("от {0}", min) : t("до {0}", max!);
}
