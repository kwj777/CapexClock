import type { ReactNode } from "react";

/** A page's heading, on the amber band. */
export const pageTitle = "text-3xl font-extrabold tracking-tight text-balance sm:text-4xl";
/** The answer or introduction under it. */
export const pageLead = "mt-3 max-w-3xl text-lg text-pretty";
/** Everything below the band on a reading page: lined up with the header, at a readable width. */
export const readingColumn = "mx-auto w-full max-w-6xl px-4 pb-20 pt-2 sm:px-6 [&>*]:max-w-3xl";

/** The amber band (night blue in dark mode) a page opens with, joined to <SiteHeader flush />. */
export default function PageBand({ children }: { children: ReactNode }) {
  return (
    <div className="focus-inherit bg-ground text-on-ground">
      <div className="mx-auto w-full max-w-6xl px-4 pb-9 pt-4 sm:px-6">{children}</div>
    </div>
  );
}
