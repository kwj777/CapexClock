import Link from "next/link";
import type { ReactNode } from "react";
import { AUTHOR, formatDay } from "@/lib/page-info";

/**
 * "By Kevin, Lunar Web Studio · Last updated December 21, 2026" under a page's heading. The date is the one the
 * page also gives as dateModified (src/lib/page-info.ts), so what people see and what search
 * engines read can't disagree.
 */
export default function PageByline({ updated, label = "Last updated", className = "" }: { updated: string; label?: string; className?: string }) {
  return (
    <p className={`text-sm text-slate-500 dark:text-slate-400 ${className}`}>
      By{" "}
      <Link href={AUTHOR.aboutPath} rel="author" className="underline underline-offset-2 hover:text-slate-900 dark:hover:text-white">
        {AUTHOR.name}
      </Link>
      {`, ${AUTHOR.byline}`}
      {" · "}
      {label} <time dateTime={updated}>{formatDay(updated)}</time>
    </p>
  );
}

/** The 40 to 60 word answer a page opens with, the one an assistant can quote whole. */
export function DirectAnswer({ question, children, className = "" }: { question: string; children: ReactNode; className?: string }) {
  return (
    <section aria-label={question} className={`rounded-xl bg-amber-50 p-5 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-900 ${className}`}>
      <h2 className="text-base font-semibold text-slate-950 dark:text-white">{question}</h2>
      <p className="mt-1.5 text-pretty text-slate-700 dark:text-slate-200">{children}</p>
    </section>
  );
}
