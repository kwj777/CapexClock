import type { Component, LandlordForecast } from "@/verticals/landlord";

/** When a row's component is next replaced, as its one-line summary shows it. */
export interface RowStatus {
  /** The install year the forecast used: the row's own, or the year built when that's blank. */
  readonly installYear: number;
  /** Whole years until it's due; 0 when it's due this year or overdue. */
  readonly yearsLeft: number;
  /** Share of its life still left, 0 to 1. */
  readonly lifeLeft: number;
  /** "Overdue", or the year it's due. */
  readonly due: string;
}

/** Each forecast component's status by row id. Rows the forecast leaves out aren't in it. */
export function rowStatuses(
  components: readonly Component[],
  forecast: Pick<LandlordForecast, "nextReplacements" | "startYear">,
): ReadonlyMap<string, RowStatus> {
  const byId = new Map(components.map((c) => [c.id, c]));
  return new Map(
    forecast.nextReplacements.flatMap((next): [string, RowStatus][] => {
      const component = byId.get(next.componentId);
      if (!component) return [];
      const yearsLeft = Math.max(0, next.year - forecast.startYear);
      return [
        [
          next.componentId,
          {
            installYear: component.installYear,
            yearsLeft,
            lifeLeft: Math.min(1, yearsLeft / component.usefulLifeYears),
            due: next.overdue ? "Overdue" : String(next.year),
          },
        ],
      ];
    }),
  );
}

/** The forecast years as plain bars. share is the year's cost against the biggest year, 0 to 1. */
export function yearBars(forecast: Pick<LandlordForecast, "years">): { year: number; total: number; share: number }[] {
  const top = Math.max(0, ...forecast.years.map((y) => y.total));
  return forecast.years.map((y) => ({ year: y.year, total: y.total, share: top > 0 ? y.total / top : 0 }));
}
