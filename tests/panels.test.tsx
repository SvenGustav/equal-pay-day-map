import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CountrySummary, SalaryCalculator, ShareablePanel } from "@/components/Calculator";

const text = (element: ReactElement) =>
  renderToStaticMarkup(element)
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ");

const show = (selectedIso2: string, year: number, salary = 50000) => ({
  summary: text(<CountrySummary {...{ selectedIso2, year }} onSelectIso={() => {}} />),
  salary: text(<SalaryCalculator {...{ selectedIso2, year, salary }} onSalaryChange={() => {}} />),
  card: text(<ShareablePanel {...{ selectedIso2, year, salary }} />),
});

describe("the panels", () => {
  it("agree on the date, the days and the money", () => {
    const { summary, salary, card } = show("DE", 2024);
    expect(summary).toContain("Equal Pay Day · 2025 26 February");
    expect(summary).toContain("57 days into the year");
    expect(card).toContain("26 February The day in 2025 women in Germany catch up to men's 2024");
    expect(salary).toContain("57 of 365");
    expect(salary).toContain("A woman earns €42,200 Annual difference €7,800");
    expect(card).toContain("Women lose €7,800");
  });

  it("say so when women earn more, instead of inventing a date", () => {
    const { summary, salary, card } = show("LU", 2024);
    expect(summary).toContain("Equal Pay Day · 2025 None");
    expect(summary).toContain("in Luxembourg earned 0.8% more than the average man");
    expect(salary).toContain("Annual difference +€400");
    expect(card).toContain("Women earn more by €400");
    expect(card).toContain("Women in Luxembourg earned 0.8% more than men in 2024");
    expect(card).not.toContain("-");
  });

  it("use the closest year and never show a date that does not exist", () => {
    const { summary, card } = show("CH", 2007);
    expect(summary).toContain("No data for 2007; using nearest year (2008)");
    expect(card).toContain("The day in 2009 women in Switzerland catch up to men's 2008 earnings");
    expect(show("GB", 2023).card).toContain("13 March The day in 2019");
  });

  it("count the days of a leap year", () => {
    expect(show("EE", 2007).salary).toContain("113 of 366");
  });
});
