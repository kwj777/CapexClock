"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { formatMoney, formatReserve } from "@/components/calculator/format";
import type { ComponentRow, PropertyRow } from "@/lib/supabase/database.types";
import { byNeedsMoneyFirst, countNoun, LANDLORD_LABELS, summarizePortfolio } from "@/verticals/landlord";
import { keptPropertyIds } from "./unsaved";

const card = "rounded-lg border border-line bg-card p-5";

function subscribe(): () => void {
  return () => {};
}

// Follows edits kept by the editor in other tabs.
function subscribeToStorage(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/** Properties with unsaved edits kept in this browser, as one string so it compares by value. */
function keptSnapshot(userId: string | null): string {
  if (!userId) return "";
  try {
    return keptPropertyIds(window.localStorage, userId, Date.now()).join(",");
  } catch {
    return "";
  }
}

/** Says which properties the per-unit figure leaves out. */
function missingUnitsNote(properties: readonly PropertyRow[]): string {
  if (properties.length > 3) return `Leaves out ${properties.length} properties with no unit count.`;
  const names = properties.map((p) => p.name);
  if (names.length === 1) return `Leaves out ${names[0]}, which has no unit count.`;
  return `Leaves out ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}, which have no unit count.`;
}

/**
 * Portfolio totals and property cards. Forecasts use the browser's year, like the
 * property editor, so both pages agree around New Year. The server's year is only
 * used for the first paint.
 */
/** Each name once, so "Tank water heater" in three units isn't listed three times. */
function atRiskNames(atRisk: readonly { name: string }[]): string[] {
  return [...new Set(atRisk.map((a) => a.name))];
}

export default function Portfolio({
  properties,
  components,
  userId,
  serverYear,
}: {
  properties: PropertyRow[];
  components: ComponentRow[];
  userId: string | null;
  serverYear: number;
}) {
  const startYear = useSyncExternalStore(subscribe, () => new Date().getFullYear(), () => serverYear);
  const kept = useSyncExternalStore(subscribeToStorage, () => keptSnapshot(userId), () => "");
  const unsaved = useMemo(() => new Set(kept.split(",")), [kept]);
  // The property that needs money first comes first.
  const { summaries, totals } = useMemo(() => {
    const portfolio = summarizePortfolio(properties, components, startYear);
    return { ...portfolio, summaries: [...portfolio.summaries].sort(byNeedsMoneyFirst) };
  }, [properties, components, startYear]);
  const missing = totals.missingUnits;

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Monthly reserve, all properties" value={formatMoney(totals.monthlyRoundedUp)} emphasis />
        <Stat
          label="Per unit, per month"
          value={totals.perUnit === null ? "Add units" : formatReserve(totals.perUnit)}
          note={totals.perUnit !== null && missing.length > 0 ? missingUnitsNote(missing) : undefined}
          emphasis
        />
        <Stat
          label={`Needed in ${startYear}`}
          value={formatMoney(totals.neededNow)}
          note="Overdue or due this year"
        />
        <Stat label="Items at risk" value={String(totals.atRisk)} note="Past end of life or within 2 years" />
      </div>

      {summaries.length > 1 && (
        <p className="mt-8 text-sm text-muted">
          Sorted by what each property needs in {startYear}, most first.
        </p>
      )}
      <ul className={`${summaries.length > 1 ? "mt-3" : "mt-8"} grid gap-4 md:grid-cols-2`}>
        {summaries.map(({ property, forecast, excluded, componentCount }) => (
          <li key={property.id}>
            {/* The whole card opens the property through the name's link, stretched over it, so
                screen readers hear the name as a heading and a link rather than every figure. */}
            <div
              className={`${card} relative transition hover:border-accent has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-(--focus-ring)`}
            >
              <h2 className="text-lg font-semibold text-ink">
                <Link
                  href={`/app/properties/${property.id}`}
                  className="after:absolute after:inset-0 after:rounded-lg focus:outline-none"
                >
                  {property.name}
                </Link>
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                {property.unit_count > 0
                  ? `${property.unit_count} ${countNoun(LANDLORD_LABELS.divisor, property.unit_count)}`
                  : "No unit count"}{" "}
                · {componentCount} component{componentCount === 1 ? "" : "s"}
                {excluded > 0 && ` · ${excluded} not counted yet (missing details)`}
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="text-muted">Monthly</dt>
                  <dd className="font-semibold text-ink">
                    {formatReserve(forecast.monthlyReserve)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Per unit</dt>
                  <dd className="font-semibold text-ink">
                    {forecast.monthlyReservePerUnit === null ? "–" : formatReserve(forecast.monthlyReservePerUnit)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Needed {startYear}</dt>
                  <dd className="font-semibold text-ink">
                    {formatMoney(forecast.neededNow)}
                  </dd>
                </div>
              </dl>
              {forecast.atRisk.length > 0 && (
                <p className="mt-3 text-sm text-warn">
                  {forecast.atRisk.length} at risk: {atRiskNames(forecast.atRisk).slice(0, 3).join(", ")}
                  {atRiskNames(forecast.atRisk).length > 3 && "…"}
                </p>
              )}
              {unsaved.has(property.id) && (
                <p className="mt-3 text-sm font-medium text-ink">
                  You have unsaved changes to this property on this device. Open it to save them.
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Stat({
  label,
  value,
  note,
  emphasis = false,
}: {
  label: string;
  value: string;
  note?: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={`rounded-lg p-5 ${
        emphasis
          ? "bg-panel text-white"
          : "border border-line bg-card"
      }`}
    >
      <p className={`text-sm ${emphasis ? "text-on-panel-muted" : "text-muted"}`}>{label}</p>
      <p className={`mt-1 text-3xl font-semibold ${emphasis ? "" : "text-ink"}`}>
        {value}
      </p>
      {note && (
        <p className={`mt-1 text-xs ${emphasis ? "text-on-panel-muted" : "text-muted"}`}>{note}</p>
      )}
    </div>
  );
}
