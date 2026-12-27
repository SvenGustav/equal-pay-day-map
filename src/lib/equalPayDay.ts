// Equal Pay Day, counted the way BPW Germany counts it: the pay gap as a share of the days in the
// year, from 1 January. A gap of 16% gives 58 days in 2026, and day 58 is 27 February.
//
// This is a convention. To really catch up with a man's yearly pay, a woman would have to work
// gap / (1 - gap) of a year, which is longer: 70 days at 16%.

export function daysInYear(year: number): number {
  return new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;
}

/** Days from 1 January that women work unpaid. 0 when women earn as much as men, or more. */
export function daysUnpaid(gap: number, year: number): number {
  return Math.max(0, Math.round((gap / 100) * daysInYear(year)));
}

/** The last unpaid day, or null when there is none. */
export function equalPayDayFromGap(gap: number, year: number): Date | null {
  const days = daysUnpaid(gap, year);
  return days > 0 ? new Date(year, 0, days) : null;
}

export function formatEPD(
  d: Date | null,
  opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
) {
  return d ? new Intl.DateTimeFormat("en-GB", opts).format(d) : "None";
}
