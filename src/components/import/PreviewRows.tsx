"use client";

import { memo, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { FixField, Preview, PreviewRow, RowStatus } from "@/lib/import/preview";
import { clip } from "@/lib/import/text";
import {
  detailsText,
  FIX_LABEL,
  issueBeforeCreate,
  NEEDS_YOU_TEXT,
  rowLabel,
  rowNumbers,
  skippedLines,
  STATUS_TEXT,
} from "@/lib/import/wording";

const inputClass =
  "block w-full rounded-md border border-field bg-card px-2.5 py-2 text-sm text-ink placeholder:text-muted ";
const headingClass = "text-sm font-semibold text-ink";

const SECTIONS: { status: RowStatus; blurb: string; badge: string }[] = [
  {
    status: "needs_you",
    blurb: NEEDS_YOU_TEXT.section,
    badge: "bg-accent text-on-accent",
  },
  {
    status: "changed",
    blurb: "We read these a little differently from the sheet. Check what changed.",
    badge: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-300",
  },
  {
    status: "ready",
    blurb: "Read just as the sheet has them.",
    badge: "bg-tint text-ink",
  },
];

/** Long lists show this many rows until the owner asks for the rest. */
const SHOWN_AT_FIRST = 50;

export interface PreviewRowsProps {
  preview: Preview;
  /** Rows whose item is already in the draft. */
  duplicateIds: ReadonlySet<string>;
  /** What each row does to the list, for a component list download, by preview row id. */
  listNotes?: ReadonlyMap<string, string>;
  /** Where focus goes when the last row that needed fixing is fixed. */
  fallbackFocusId: string;
  onFix: (row: PreviewRow, values: Partial<Record<FixField, string>>) => void;
  /**
   * The rows are saved as soon as they're created (My properties), so a row that
   * needs the owner holds its property back instead of going in as a guess.
   */
  beforeCreate?: boolean;
  /** A year built is known for this building (a BuildingInfo key), so a blank install year can use it. */
  hasYearBuilt?: (building: string) => boolean;
  /** One below the review's own headings. */
  headingLevel?: 4 | 5;
}

const asIs = (text: string) => text;
const always = () => true;

/** The preview's rows by status, Needs you first, then the skipped rows. */
function PreviewRows({
  preview,
  duplicateIds,
  listNotes,
  fallbackFocusId,
  onFix,
  beforeCreate = false,
  hasYearBuilt = always,
  headingLevel = 5,
}: PreviewRowsProps) {
  const Heading = `h${headingLevel}` as const;
  const baseId = useId();
  const formId = (rowId: string) => `${baseId}-${rowId}-fix`;
  // After a fix, focus stays with the row if it still needs something, else moves to the next one.
  const pendingFocus = useRef<{ fixed: string; next: string | null } | null>(null);
  const needsYou = preview.rows.filter((r) => r.status === "needs_you");

  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    const stillNeeds = needsYou.some((r) => r.id === pending.fixed);
    const form = document.getElementById(formId(stillNeeds ? pending.fixed : (pending.next ?? "")));
    const target = form?.querySelector<HTMLElement>("input, button") ?? document.getElementById(fallbackFocusId);
    target?.focus();
  });

  function fix(row: PreviewRow, values: Partial<Record<FixField, string>>) {
    const at = needsYou.findIndex((r) => r.id === row.id);
    pendingFocus.current = { fixed: row.id, next: needsYou[at + 1]?.id ?? needsYou[at - 1]?.id ?? null };
    onFix(row, values);
  }

  const skipped = skippedLines(preview.skipped);
  return (
    <div className="space-y-6">
      {SECTIONS.map(({ status, blurb, badge }) => {
        const rows = preview.rows.filter((r) => r.status === status);
        if (rows.length === 0) return null;
        return (
          <RowSection
            key={status}
            title={STATUS_TEXT[status]}
            count={rows.length}
            blurb={beforeCreate && status === "needs_you" ? NEEDS_YOU_TEXT.beforeCreate : blurb}
            badge={badge}
            headingLevel={headingLevel}
          >
            {(shown) =>
              rows.slice(0, shown).map((r) => (
                <Row
                  key={r.id}
                  row={r}
                  duplicate={duplicateIds.has(r.id)}
                  listNote={listNotes?.get(r.id)}
                  formId={formId(r.id)}
                  yearBuiltKnown={hasYearBuilt(r.building)}
                  onFix={fix}
                  say={beforeCreate ? issueBeforeCreate : asIs}
                />
              ))
            }
          </RowSection>
        );
      })}
      {skipped.length > 0 && (
        <div>
          <Heading className={headingClass}>Skipped ({preview.counts.skipped.toLocaleString("en-US")})</Heading>
          <p className="text-sm text-muted">These rows aren&apos;t added.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
            {skipped.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default memo(PreviewRows);

function RowSection({
  title,
  count,
  blurb,
  badge,
  headingLevel,
  children,
}: {
  title: string;
  count: number;
  blurb: string;
  badge: string;
  headingLevel: 4 | 5;
  children: (shown: number) => ReactNode;
}) {
  const Heading = `h${headingLevel}` as const;
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? count : SHOWN_AT_FIRST;
  return (
    // A plain block, not a region: the review around it is already one.
    <div>
      <Heading className={headingClass}>
        <span className={`mr-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${badge}`}>{title}</span>
        {/* Read as "Needs you, 2 rows", not "Needs you 2 rows". */}
        <span className="sr-only">, </span>
        {count.toLocaleString("en-US")} {count === 1 ? "row" : "rows"}
      </Heading>
      <p className="mt-1 text-sm text-muted">{blurb}</p>
      <ul className="mt-2 divide-y divide-line">{children(shown)}</ul>
      {count > SHOWN_AT_FIRST && !showAll && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-2 text-sm font-medium text-ink underline underline-offset-2 hover:decoration-2"
        >
          Show all {count.toLocaleString("en-US")} rows
        </button>
      )}
    </div>
  );
}

function Row({
  row,
  duplicate,
  listNote,
  formId,
  yearBuiltKnown,
  onFix,
  say,
}: {
  row: PreviewRow;
  duplicate: boolean;
  listNote: string | undefined;
  formId: string;
  yearBuiltKnown: boolean;
  onFix: (row: PreviewRow, values: Partial<Record<FixField, string>>) => void;
  /** An issue's words as shown here. */
  say: (text: string) => string;
}) {
  const { name, notes } = row.row;
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <p className="min-w-0 text-sm font-medium wrap-anywhere text-ink">
          {name || "No name yet"}
          {duplicate && (
            <>
              {" "}
              <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-xs font-normal text-on-accent">
                Already in your list
              </span>
            </>
          )}
        </p>
        <p className="text-xs text-muted">{rowNumbers(row.sheetRows)}</p>
      </div>
      <p className="mt-0.5 text-sm wrap-anywhere text-muted">{detailsText(row.row, row.lifeIsTypical, yearBuiltKnown)}</p>
      {listNote && (
        <p className="mt-0.5 text-sm font-medium wrap-anywhere text-emerald-800 dark:text-emerald-300">{listNote}</p>
      )}
      {notes && (
        <p className="mt-0.5 text-xs whitespace-pre-line wrap-anywhere text-muted">
          Notes: {clip(notes, 300)}
        </p>
      )}
      {row.changes.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs wrap-anywhere text-muted">
          {row.changes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
      {row.status === "needs_you" && <FixForm row={row} formId={formId} onFix={onFix} say={say} />}
    </li>
  );
}

/** What a row needs, with a box for each field the owner can fix here. */
function FixForm({
  row,
  formId,
  onFix,
  say,
}: {
  row: PreviewRow;
  formId: string;
  onFix: (row: PreviewRow, values: Partial<Record<FixField, string>>) => void;
  say: (text: string) => string;
}) {
  const [values, setValues] = useState<Partial<Record<FixField, string>>>({});
  // A name question is answered above; its words are shown here without a box.
  const asked = row.question ? row.issues.filter((i) => i.field === "name") : [];
  const fixable = row.issues.filter((i) => !asked.includes(i));
  const fields = [...new Set(fixable.map((i) => i.field))];
  // Every row has boxes with the same labels, so each one also names its row.
  const label = rowLabel(row);

  function submit(event: FormEvent) {
    event.preventDefault();
    onFix(row, values);
  }

  return (
    <form
      id={formId}
      aria-label={`Fix ${label}`}
      onSubmit={submit}
      className="mt-2 rounded-lg bg-tint p-3 ring-1 ring-line"
    >
      {asked.map((issue) => (
        <p key={issue.text} className="text-sm wrap-anywhere text-warn">
          {say(issue.text)}
        </p>
      ))}
      {fields.map((field) => {
        const inputId = `${formId}-${field}`;
        const textId = `${inputId}-why`;
        return (
          <div key={field} className="mt-2 first:mt-0">
            <label htmlFor={inputId} className="text-xs font-medium text-ink">
              {FIX_LABEL[field]}
              <span className="sr-only"> for {label}</span>
            </label>
            <input
              id={inputId}
              className={`${inputClass} mt-1 sm:max-w-xs`}
              inputMode={field === "name" ? undefined : field === "costEach" || field === "quantity" ? "decimal" : "numeric"}
              value={values[field] ?? ""}
              aria-invalid="true"
              aria-describedby={textId}
              onChange={(e) => setValues((v) => ({ ...v, [field]: e.target.value }))}
            />
            <p id={textId} className="mt-1 text-sm wrap-anywhere text-warn">
              {fixable
                .filter((i) => i.field === field)
                .map((i) => say(i.text))
                .join(" ")}
            </p>
          </div>
        );
      })}
      {fields.length > 0 && (
        <button
          type="submit"
          className="mt-3 rounded-md bg-card px-3 py-1.5 text-sm font-semibold text-ink ring-1 ring-field hover:bg-tint"
        >
          Apply<span className="sr-only"> to {label}</span>
        </button>
      )}
    </form>
  );
}
