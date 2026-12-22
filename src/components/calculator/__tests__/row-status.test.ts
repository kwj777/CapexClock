import { exampleDraft, forecastDraft } from "@/verticals/landlord";
import { rowStatuses, yearBars } from "../row-status";

const draft = exampleDraft();
const { components, forecast } = forecastDraft(draft, 2026);
const statuses = rowStatuses(components, forecast);
const status = (name: RegExp) => statuses.get(draft.rows.find((r) => name.test(r.name))!.id);

describe("a row's one-line status", () => {
  it("counts the years left and the share of its life left", () => {
    expect(status(/shingle/)).toEqual({ installYear: 2008, yearsLeft: 4, lifeLeft: 4 / 22, due: "2030" });
  });

  it("shows 0 years for one due this year, and says when one is overdue", () => {
    expect(status(/water heater/)).toMatchObject({ yearsLeft: 0, due: "2026" });
    // Its install year is blank, so the year built is used.
    expect(status(/Refrigerator/)).toMatchObject({ installYear: 1998, yearsLeft: 0, due: "Overdue" });
  });

  it("leaves out rows the forecast can't use", () => {
    const missingCost = { ...draft, rows: [{ ...draft.rows[0], costEach: "" }] };
    const made = forecastDraft(missingCost, 2026);
    expect(rowStatuses(made.components, made.forecast).size).toBe(0);
  });
});

describe("the year bars", () => {
  it("measures each year against the biggest", () => {
    const bars = yearBars(forecast);
    expect(bars).toHaveLength(10);
    expect(bars.find((b) => b.year === 2030)).toEqual({ year: 2030, total: 88400, share: 1 });
    expect(bars.map((b) => b.total)).toEqual(forecast.years.map((y) => y.total));
  });

  it("draws nothing when nothing is due", () => {
    expect(yearBars({ years: forecast.years.map((y) => ({ ...y, total: 0 })) }).every((b) => b.share === 0)).toBe(true);
  });
});
