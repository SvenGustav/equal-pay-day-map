import { HISTORICAL_GAP, HISTORICAL_YEARS } from "@/data/historicalGap";

export const MIN_YEAR = HISTORICAL_YEARS[0];
export const MAX_YEAR = HISTORICAL_YEARS[HISTORICAL_YEARS.length - 1];

/**
 * Returns the pay gap for the requested year, or null if no data.
 * Strict: only returns a value when that exact year is available
 * (so sparse-data countries gray out, which is informative).
 */
export function getGapForYear(iso2: string, year: number): number | null {
  return HISTORICAL_GAP[iso2]?.[year] ?? null;
}

/** The available year closest to the requested one, the earlier of two that are equally close. */
export function getNearestGap(iso2: string, year: number): { gap: number; year: number } | null {
  const series = HISTORICAL_GAP[iso2] ?? {};
  let best: number | null = null;
  for (const y of Object.keys(series).map(Number)) {
    if (best == null || Math.abs(y - year) < Math.abs(best - year)) best = y;
  }
  return best == null ? null : { gap: series[best], year: best };
}
