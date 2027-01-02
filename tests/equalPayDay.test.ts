import { describe, expect, it } from "vitest";
import { daysInYear, daysUnpaid, equalPayDayFromGap, formatEPD } from "@/lib/equalPayDay";

const date = (gap: number, year: number) =>
  formatEPD(equalPayDayFromGap(gap, year), { day: "numeric", month: "long" });

describe("Equal Pay Day", () => {
  // Published by BPW Germany for the gap that the statistics office had announced.
  it.each([
    [16, 2026, 58, "27 February"],
    [18, 2025, 66, "7 March"],
    [18, 2024, 66, "6 March"], // a leap year: 66 days end a day earlier in March
  ])("%d%% in %d is day %d, %s", (gap, year, days, expected) => {
    expect(daysUnpaid(gap, year)).toBe(days);
    expect(date(gap, year)).toBe(expected);
  });

  it("is day N of the year when there are N unpaid days", () => {
    expect(date(0.3, 2021)).toBe("1 January");
    expect(date(8.5, 2025)).toBe("31 January");
    expect(date(100, 2025)).toBe("31 December");
    expect(date(100, 2024)).toBe("31 December");
  });

  it("does not exist when women earn as much as men, or more", () => {
    for (const gap of [0, -0.8, -1.3]) {
      expect(daysUnpaid(gap, 2025)).toBe(0);
      expect(equalPayDayFromGap(gap, 2025)).toBeNull();
      expect(date(gap, 2025)).toBe("None");
    }
  });

  it("knows leap years", () => {
    expect([2000, 2008, 2024, 2025, 2100].map(daysInYear)).toEqual([366, 366, 366, 365, 365]);
  });
});
