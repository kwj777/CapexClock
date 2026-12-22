import Link from "next/link";
import type { ReactNode } from "react";
import { AUTHOR, formatDay } from "@/lib/page-info";

/**
 * "By Kevin, Lunar Web Studio · Last updated December 21, 2026" under a page's heading. The date is the one the
 * page also gives as dateModified (src/lib/page-info.ts), so what people see and what search
 * engines read can't disagree.
 */
export default function PageByline({ updated, label = "Last updated", onGround = false, className = "" }: { updated: string; label?: string; /** On the amber band under the header. */ onGround?: boolean; className?: string }) {
  return (
    <p className={`text-sm ${onGround ? "text-on-ground-muted" : "text-muted"} ${className}`}>
      By{" "}
      <Link href={AUTHOR.aboutPath} rel="author" className="underline underline-offset-2 hover:decoration-2">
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
    <section aria-label={question} className={`rounded-lg bg-tint p-5 ring-1 ring-line ${className}`}>
      <h2 className="text-base font-semibold text-ink">{question}</h2>
      <p className="mt-1.5 text-pretty text-ink">{children}</p>
    </section>
  );
}
