import { renderToStaticMarkup } from "react-dom/server";
import { exampleDraft, forecastDraft, roundUpReserve } from "@/verticals/landlord";
import BuildingCutaway from "../BuildingCutaway";
import { exampleBuilding } from "../example-building";

describe("the home page's example building", () => {
  it("shows what the calculator's example shows", () => {
    for (const year of [2026, 2027, 2031]) {
      const building = exampleBuilding(year);
      const { forecast } = forecastDraft(exampleDraft(), year);
      expect(building.perUnit).toBe(roundUpReserve(forecast.monthlyReservePerUnit!));
      expect(building.neededNow).toBe(forecast.neededNow);
      expect(building.years.map((y) => y.total)).toEqual(forecast.years.map((y) => y.total));
      expect(building.systems).toHaveLength(6);
    }
  });

  it("lists 2026's systems soonest first", () => {
    const building = exampleBuilding(2026);
    expect(building.systems.map((s) => [s.name, s.due, s.yearsLeft, s.cost])).toEqual([
      ["Refrigerator", "Overdue", 0, 13200],
      ["Tank water heater", "2026", 0, 16800],
      ["Parking lot seal coat", "2027", 1, 2000],
      ["Carpet", "2028", 2, 38400],
      ["Asphalt shingle roof", "2030", 4, 38000],
      ["Gas furnace", "2030", 4, 50400],
    ]);
    expect(building.perUnit).toBe(224);
    expect(building.biggest).toEqual({ year: 2030, total: 88400 });
  });

  it("moves on with the calendar", () => {
    const next = exampleBuilding(2027).systems;
    expect(next.find((s) => s.slug === "tank-water-heater")).toMatchObject({ due: "Overdue", yearsLeft: 0 });
    expect(next.find((s) => s.slug === "asphalt-shingle-roof")).toMatchObject({ due: "2030", yearsLeft: 3 });
  });

  it("puts a badge on every system", () => {
    const html = renderToStaticMarkup(<BuildingCutaway building={exampleBuilding(2026)} />);
    for (const label of ["Roof", "Furnace", "Water", "Fridge", "Carpet", "Parking"]) expect(html).toContain(`${label}</tspan>`);
    expect(html).toContain("Asphalt shingle roof 4");
  });
});
