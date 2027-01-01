import { rowStatuses, yearBars } from "@/components/calculator/row-status";
import { exampleDraft, forecastDraft, roundUpReserve } from "@/verticals/landlord";

/** One system in the home page's example building. */
export interface ExampleSystem {
  readonly slug: string;
  readonly name: string;
  readonly installed: string;
  /** Whole years until it's due; 0 when it's due this year or overdue. */
  readonly yearsLeft: number;
  /** Share of its life still left, 0 to 1. */
  readonly lifeLeft: number;
  /** "Overdue", or the year it's due. */
  readonly due: string;
  readonly cost: number;
}

export interface ExampleBuilding {
  readonly units: string;
  /** Soonest due first; overdue ones lead. */
  readonly systems: readonly ExampleSystem[];
  /** The ten forecast years. share is the year's cost against the biggest year, 0 to 1. */
  readonly years: readonly { readonly year: number; readonly total: number; readonly share: number }[];
  readonly biggest: { readonly year: number; readonly total: number };
  /** Monthly reserve per unit, rounded up as the calculator shows it. */
  readonly perUnit: number;
  readonly neededNow: number;
  readonly year: number;
}

/**
 * The building drawn on the home page: the calculator's own "Load an example" list, put through
 * the same forecast. A visitor who loads the example sees these figures. Its years move on with
 * the calendar, so the amounts stay the same.
 */
export function exampleBuilding(currentYear: number): ExampleBuilding {
  const draft = exampleDraft(currentYear);
  const { forecast, components } = forecastDraft(draft, currentYear);
  const statuses = rowStatuses(components, forecast);
  const componentById = new Map(components.map((c) => [c.id, c]));
  const systems = draft.rows.flatMap((row) => {
    const status = statuses.get(row.id);
    const component = componentById.get(row.id);
    if (!status || !component) return [];
    return [
      {
        slug: row.librarySlug ?? row.name,
        name: row.name,
        installed: row.installYear || draft.yearBuilt,
        yearsLeft: status.yearsLeft,
        lifeLeft: status.lifeLeft,
        due: status.due,
        cost: component.quantity * component.replacementCostEach,
        order: status.due === "Overdue" ? currentYear - 1 : Number(status.due),
      },
    ];
  });
  systems.sort((a, b) => a.order - b.order);
  const biggest = forecast.years.reduce((top, y) => (y.total > top.total ? y : top));
  return {
    units: draft.unitCount,
    systems: systems.map(({ slug, name, installed, yearsLeft, lifeLeft, due, cost }) => ({ slug, name, installed, yearsLeft, lifeLeft, due, cost })),
    years: yearBars(forecast),
    biggest: { year: biggest.year, total: biggest.total },
    perUnit: roundUpReserve(forecast.monthlyReservePerUnit ?? 0),
    neededNow: forecast.neededNow,
    year: currentYear,
  };
}
