"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { formatCostRange } from "@/components/calculator/format";
import { CostSources, SourceLink } from "@/components/CostSources";
import { track } from "@/lib/analytics";
import {
  ASSUMPTION_SOURCES,
  ESTIMATE_BUILDING_UNITS,
  FLOOR_SQ_FT_PER_APARTMENT,
  GIVE_OR_TAKE_YEARS,
  LANDLORD_LABELS,
  PARKING_SQ_FT_PER_APARTMENT,
  quickEstimate,
  quickSystems,
  readQuickInputs,
  smallBuildingShare,
  SPREAD_REPLACEMENTS,
  TICKED_BY_DEFAULT,
  TYPICAL_COST_SOURCES,
  typicalCostBasis,
  type LibraryComponent,
  type QuickSystem,
  type TypicalCost,
} from "@/verticals/landlord";
import { shownEvent, SHOWN_AFTER_MS } from "./estimate-shown";
import { estimateText, quickPrompt } from "./estimate-text";
import { keepSaved, loadSaved, parseSavedQuick, QUICK_STORAGE_KEY, useInBrowser } from "./reserve-storage";
import { useTabShown } from "./ReserveTabs";

const input =
  "mt-1 block w-full rounded-md border border-field bg-card px-2.5 py-2 text-sm text-ink placeholder:text-muted aria-invalid:border-red-500";
const label = "text-sm font-medium text-muted";
const groundLink = "font-semibold underline underline-offset-2 hover:decoration-2";
const link = "font-medium text-ink underline underline-offset-2 hover:decoration-2";

/** Library categories in library order, each with its systems. */
function byCategory(systems: QuickSystem[]): [string, QuickSystem[]][] {
  const groups = new Map<string, QuickSystem[]>();
  for (const s of systems) groups.set(s.item.category, [...(groups.get(s.item.category) ?? []), s]);
  return [...groups];
}

/** A per-unit monthly range from the building's size, age and systems, priced at typical costs. */
export default function QuickEstimate({
  library,
  typicalCosts,
}: {
  library: LibraryComponent[];
  typicalCosts: TypicalCost[];
}) {
  const systems = useMemo(() => quickSystems(library, typicalCosts), [library, typicalCosts]);
  const [units, setUnits] = useState("");
  const [yearBuilt, setYearBuilt] = useState("");
  const [ticked, setTicked] = useState<ReadonlySet<string>>(
    () => new Set(systems.map((s) => s.item.slug).filter((slug) => TICKED_BY_DEFAULT.has(slug))),
  );
  // What was typed here last time, read once the page is in the browser (the
  // built page starts blank). Saving waits until then, so it never wipes it.
  const inBrowser = useInBrowser();
  const [restored, setRestored] = useState(false);
  if (inBrowser && !restored) {
    setRestored(true);
    const saved = loadSaved(QUICK_STORAGE_KEY, parseSavedQuick);
    if (saved) {
      const known = new Set(systems.map((s) => s.item.slug));
      setUnits(saved.units);
      setYearBuilt(saved.yearBuilt);
      setTicked(new Set(saved.ticked.filter((slug) => known.has(slug))));
    }
  }
  useEffect(() => {
    if (!restored) return;
    const defaults = systems.filter((s) => TICKED_BY_DEFAULT.has(s.item.slug));
    const changed = ticked.size !== defaults.length || defaults.some((s) => !ticked.has(s.item.slug));
    keepSaved(QUICK_STORAGE_KEY, units.trim() || yearBuilt.trim() || changed ? { units, yearBuilt, ticked: [...ticked] } : null);
  }, [restored, systems, units, yearBuilt, ticked]);

  // A year built is only checked once the owner leaves the field, so typing "1998" never flags "19".
  const [editingYear, setEditingYear] = useState(false);
  const [currentYear] = useState(() => new Date().getFullYear());
  const baseId = useId();
  const unitsErrorId = `${baseId}-units-error`;
  const yearErrorId = `${baseId}-year-error`;

  const inputs = readQuickInputs(units, yearBuilt, currentYear);
  const showYearProblem = inputs.yearBuiltProblem !== null && !editingYear;
  const estimate = useMemo(
    () =>
      inputs.units !== null && inputs.yearBuilt !== null
        ? quickEstimate(systems, ticked, inputs.units, inputs.yearBuilt, currentYear)
        : null,
    [systems, ticked, inputs.units, inputs.yearBuilt, currentYear],
  );
  const shown =
    estimate && inputs.units !== null
      ? { systems: estimate.systems, units: inputs.units, text: estimateText(estimate, inputs.units) }
      : null;
  const prompt = quickPrompt(inputs, showYearProblem);

  // Screen readers hear the new range once typing pauses, not on every keystroke,
  // and nothing until the owner changes something.
  const summary = shown ? shown.text.spoken : prompt;
  const [spoken, setSpoken] = useState("");
  const spokenSummary = useRef(summary);
  useEffect(() => {
    if (summary === spokenSummary.current) return;
    const timer = window.setTimeout(() => {
      spokenSummary.current = summary;
      setSpoken(summary);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [summary]);

  // Once per page view, after an estimate has stayed on screen for a moment, so
  // typing a unit count digit by digit doesn't send it early. Only while this
  // tab is showing: a range restored from last time is also there when the page
  // opens on the expense list, and switching tabs starts the wait again.
  const sent = useRef(false);
  const shownSystems = shown?.systems ?? null;
  const tabShown = useTabShown();
  useEffect(() => {
    const event = shownEvent(shownSystems, tabShown, sent.current);
    if (!event) return;
    const timer = window.setTimeout(() => {
      sent.current = true;
      void track("quick_estimate_shown", event);
    }, SHOWN_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [summary, shownSystems, tabShown]);

  function toggle(slug: string, on: boolean) {
    setTicked((t) => {
      const next = new Set(t);
      if (on) next.add(slug);
      else next.delete(slug);
      return next;
    });
  }

  if (systems.length === 0) {
    // No library item has a typical cost: they've all been taken out in the dashboard.
    return (
      <div className="rounded-lg border border-line bg-card p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-ink">Quick estimate</h2>
        <p className="mt-2 text-sm text-muted">
          The quick estimate isn&apos;t available right now.{" "}
          <Link href="/capex-calculator" className={link}>
            The full CapEx calculator
          </Link>{" "}
          works from your own costs and dates.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {spoken}
      </p>
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-ink">Quick estimate</h2>
        <p className="mt-1 text-sm text-muted">
          Enter your building&apos;s size and age, and untick any system it doesn&apos;t have. We price each one at
          typical costs.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:max-w-md">
          <label>
            <span className={label}>Rental units</span>
            <input
              className={input}
              inputMode="numeric"
              placeholder="e.g. 12"
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              aria-invalid={inputs.unitsProblem !== null || undefined}
              aria-describedby={inputs.unitsProblem ? unitsErrorId : undefined}
            />
          </label>
          <label>
            <span className={label}>Year built</span>
            <input
              className={input}
              inputMode="numeric"
              placeholder="e.g. 1998"
              value={yearBuilt}
              onChange={(e) => setYearBuilt(e.target.value)}
              onFocus={() => setEditingYear(true)}
              onBlur={() => setEditingYear(false)}
              aria-invalid={showYearProblem || undefined}
              aria-describedby={showYearProblem ? yearErrorId : undefined}
            />
          </label>
          {inputs.unitsProblem && (
            <p id={unitsErrorId} className="col-span-2 text-xs text-alert">
              {inputs.unitsProblem}
            </p>
          )}
          {showYearProblem && (
            <p id={yearErrorId} className="col-span-2 text-xs text-alert">
              {inputs.yearBuiltProblem}
            </p>
          )}
        </div>
      </div>

      {/* Beside the inputs and the list on wide screens, and stays in view; right under the inputs on phones. */}
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="focus-inherit rounded-lg bg-ground p-5 text-on-ground sm:p-6 lg:sticky lg:top-6">
          {shown ? (
            <>
              <p className="text-sm font-semibold">Save each month, per unit</p>
              <p className="mt-1 text-5xl leading-none font-extrabold tracking-[-0.03em]">{shown.text.perUnit}</p>
              <p className="mt-2 text-sm">
                That&apos;s {shown.text.building} a month for{" "}
                {shown.units === 1
                  ? `the 1 ${LANDLORD_LABELS.divisor.one}`
                  : `all ${shown.units.toLocaleString("en-US")} ${LANDLORD_LABELS.divisor.many}`}, from typical costs
                for {shown.systems === 1 ? "1 system" : `${shown.systems} systems`}.
              </p>
              <p className="mt-4 rounded-lg bg-tint p-3 text-sm text-on-ground">
                These are typical costs, not quotes. Your building&apos;s real costs and install years can move this a lot
                either way.{" "}
                <Link href="/capex-calculator" className={groundLink}>
                  Use the full CapEx calculator
                </Link>{" "}
                with your own costs and dates for a number to plan on.
                {smallBuildingShare(ticked, shown.units) &&
                  ` Roof, siding and other whole-building costs are shared out as if for a ${ESTIMATE_BUILDING_UNITS}-unit building, so a smaller building's share per unit is usually a bit higher.`}
              </p>
              <p className="mt-4 text-sm">
                Want a reminder before these come due?{" "}
                <Link href="/#signup" className={groundLink}>
                  Get early access
                </Link>
                .
              </p>
            </>
          ) : (
            <>
              <p className="text-sm">{prompt}</p>
              <p className="mt-4 text-sm">
                Already have quotes and install years?{" "}
                <Link href="/capex-calculator" className={groundLink}>
                  The full CapEx calculator
                </Link>{" "}
                uses your own numbers.
              </p>
            </>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <fieldset className="min-w-0">
          <legend className="text-xl font-bold text-ink">
            Which systems does the building have?
          </legend>
          <p className="mt-1 text-sm text-muted">
            Typical installed costs in today&apos;s dollars, from the cost guides named under each one. A heat pump heats
            and cools, so untick central AC if heat pumps do the cooling.
          </p>
          {/* Scrolls sideways rather than pushing the page wide at large text sizes. */}
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Systems and their typical replacement costs</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className={`${label} py-2 pr-2`}>
                    System
                  </th>
                  <th scope="col" className={`${label} py-2 pr-2`}>
                    Typical cost
                  </th>
                  <th scope="col" className={`${label} py-2`}>
                    Lasts
                  </th>
                </tr>
              </thead>
              {byCategory(systems).map(([category, items]) => (
                <tbody key={category} className="border-b border-line">
                  <tr>
                    <th
                      scope="rowgroup"
                      colSpan={3}
                      className="pt-4 pb-1 text-xs font-semibold tracking-wide text-muted uppercase"
                    >
                      {category}
                    </th>
                  </tr>
                  {items.map((s) => (
                    <tr key={s.item.slug}>
                      <th scope="row" className="py-2 pr-2 text-left align-top font-normal">
                        <label className="flex items-start gap-2 text-ink">
                          <input
                            type="checkbox"
                            checked={ticked.has(s.item.slug)}
                            onChange={(e) => toggle(s.item.slug, e.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-ink"
                          />
                          <span>{s.item.name}</span>
                        </label>
                      </th>
                      <td className="py-2 pr-2 align-top">
                        <span className="text-ink">
                          {formatCostRange(s.cost.low, s.cost.high)}
                        </span>
                        <span className="block text-xs text-muted">
                          {s.cost.per === "apartment" ? "per apartment" : `per sq ft, ${s.perApartment} sq ft per apartment`}
                        </span>
                        <Basis text={typicalCostBasis(s.cost)} />
                        <CostSources sources={TYPICAL_COST_SOURCES.get(s.item.slug)} />
                      </td>
                      <td className="py-2 align-top whitespace-nowrap text-muted">
                        {s.item.lifeLow}–{s.item.lifeHigh} yrs
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
          {/* Sticks to the bottom of the screen while the list is in view, so ticking a box shows what it changes. */}
          <p className="sticky bottom-0 lg:hidden -mx-4 mt-2 border-t border-line bg-page/95 px-4 py-3 text-sm font-medium text-ink backdrop-blur-sm sm:-mx-6 sm:px-6">
            {shown ? (
              <>
                About {shown.text.perUnit} per unit a month ·{" "}
                {shown.systems === 1 ? "1 system" : `${shown.systems} systems`}
              </>
            ) : (
              <span className="font-normal text-muted">{prompt}</span>
            )}
          </p>
        </fieldset>

        <section className="mt-8" aria-labelledby={`${baseId}-how`}>
          <h3 id={`${baseId}-how`} className="text-xl font-bold text-ink">
            How the estimate works
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted">
            <li>
              {SPREAD_REPLACEMENTS
                ? `Each system you tick has been replaced on schedule since the building was built. No two last exactly the same time, so each one's life is spread across its typical lifespan, and each replacement can land up to ${GIVE_OR_TAKE_YEARS} years early or late. Those add up over the years, so the older the building, the more evenly each system's next replacement is spread over the years ahead. Nothing is overdue.`
                : "Each system you tick has been replaced on schedule since the building was built, at the middle of its typical lifespan. So nothing is overdue."}
            </li>
            <li>
              The monthly amount is worked out like the full calculator&apos;s: the smallest steady amount, starting from
              nothing saved, that has the cash ready for every replacement after this year, looking 30 years ahead. A
              system due in the next year or two raises it a lot.
            </li>
            <li>The low figure uses every low cost, and the high figure every high cost. No inflation.</li>
            <li>
              Costs for the whole building, like the roof, are shared out per apartment for a{" "}
              {`${ESTIMATE_BUILDING_UNITS}-unit`}, two-story building. A bigger building usually costs less per apartment,
              and a smaller one more.
            </li>
            <li>
              Carpet and vinyl plank cover {FLOOR_SQ_FT_PER_APARTMENT} sq ft per apartment: a 900 sq ft apartment (
              <SourceLink source={ASSUMPTION_SOURCES.apartmentSize} />) less its kitchen and bathroom. Parking is{" "}
              {PARKING_SQ_FT_PER_APARTMENT} sq ft per apartment: 1.5 spaces (
              <SourceLink source={ASSUMPTION_SOURCES.parkingSpaces} />) of about 325 sq ft each, driving lanes included (
              <SourceLink source={ASSUMPTION_SOURCES.parkingArea} />
              ).
            </li>
            <li>If you tick more than one kind of roof, heating, water heater or floor, each covers an equal share.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

function Basis({ text }: { text: string | null }) {
  if (!text) return null;
  return <span className="block text-xs text-muted">Based on {text}</span>;
}
