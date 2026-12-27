import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HISTORICAL_GAP, HISTORICAL_YEARS } from "@/data/historicalGap";
import { COUNTRY_CURRENCY, PAY_GAP } from "@/data/payGap";
import { getGapForYear, getNearestGap, MAX_YEAR, MIN_YEAR } from "@/lib/getGap";

describe("the data", () => {
  it("has the same countries in every table", () => {
    const codes = PAY_GAP.map((c) => c.isoA2).sort();
    expect(new Set(codes).size).toBe(codes.length);
    expect(Object.keys(HISTORICAL_GAP).sort()).toEqual(codes);
    expect(Object.keys(COUNTRY_CURRENCY).sort()).toEqual(codes);
  });

  it("lists the newest value of each series as the latest one", () => {
    for (const { isoA2, year, gap } of PAY_GAP) {
      expect([isoA2, Math.max(...Object.keys(HISTORICAL_GAP[isoA2]).map(Number))]).toEqual([
        isoA2,
        year,
      ]);
      expect([isoA2, HISTORICAL_GAP[isoA2][year]]).toEqual([isoA2, gap]);
    }
  });

  it("stays inside the years of the slider and plausible percentages", () => {
    expect([MIN_YEAR, MAX_YEAR, HISTORICAL_YEARS.length]).toEqual([2007, 2024, 18]);
    for (const series of Object.values(HISTORICAL_GAP)) {
      for (const [year, gap] of Object.entries(series)) {
        expect(HISTORICAL_YEARS).toContain(Number(year));
        expect(gap).toBeGreaterThan(-5);
        expect(gap).toBeLessThan(35);
      }
    }
  });

  it("has a shape on the map for every country", () => {
    const map = JSON.parse(readFileSync("src/data/europe.geojson", "utf8"));
    const shapes = map.features.map((f: { properties: { ISO2: string } }) => f.properties.ISO2);
    for (const { isoA2 } of PAY_GAP) expect(shapes).toContain(isoA2);
    expect(new Set(shapes).size).toBe(shapes.length);
  });
});

describe("looking up a gap", () => {
  it("only returns a value for the exact year", () => {
    expect(getGapForYear("DE", 2024)).toBe(15.6);
    expect(getGapForYear("CH", 2007)).toBeNull();
    expect(getGapForYear("XX", 2024)).toBeNull();
  });

  it("falls back to the closest year, before or after", () => {
    expect(getNearestGap("DE", 2015)).toEqual({ year: 2015, gap: 21.8 });
    expect(getNearestGap("CH", 2007)).toEqual({ year: 2008, gap: 18.4 });
    expect(getNearestGap("HR", 2012)).toEqual({ year: 2013, gap: 7.7 }); // not 2010
    expect(getNearestGap("GB", 2024)).toEqual({ year: 2018, gap: 19.8 });
    expect(getNearestGap("GR", 2012)).toEqual({ year: 2010, gap: 15 }); // 2010 and 2014 are as close
    expect(getNearestGap("XX", 2024)).toBeNull();
  });
});
