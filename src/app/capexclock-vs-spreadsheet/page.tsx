import type { Metadata } from "next";
import Link from "next/link";
import PageByline from "@/components/PageByline";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getLibrary } from "@/lib/library/source";
import { pageMetadata } from "@/lib/metadata";
import { faqJsonLd, jsonLdString, PAGE_UPDATED, webPageJsonLd } from "@/lib/page-info";

export const revalidate = 3600;

const TITLE = "CapexClock vs a CapEx Spreadsheet: Which Should a Landlord Use?";
const DESCRIPTION =
  "A spreadsheet or a CapEx calculator for your rentals? What each does well, side by side, and how to use both: CapexClock imports and exports Excel files.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/capexclock-vs-spreadsheet" });

// The page's opening answer, 40 to 60 words so an assistant can quote it whole.
const ANSWER =
  "A spreadsheet gives you full control if you're happy to build and check the formulas yourself. CapexClock does the forecasting for you: list each component and when it went in, and it shows what's due over 10 years and the monthly reserve per unit. Both are free, and CapexClock imports and exports Excel files, so you can use both.";

/** Each row says only what CapexClock does today (see the calculator's own FAQ) and what any spreadsheet app does. */
const rows = (components: number): { what: string; sheet: string; clock: string }[] => [
  { what: "Cost", sheet: "Free if you already have Excel, Google Sheets or Numbers.", clock: "Free, with no limits during early access." },
  {
    what: "Getting started",
    sheet: "You choose the columns and write the formulas.",
    clock: `Pick from ${components} common components, each with a typical lifespan and a typical cost to compare with.`,
  },
  {
    what: "10-year forecast",
    sheet: "Yours to build, usually one column per year.",
    clock: "Worked out for you, year by year, with a chart.",
  },
  {
    what: "Monthly reserve",
    sheet: "Usually each cost divided by the months until it's due, added up.",
    clock: "The smallest steady monthly amount that has the cash ready for every replacement, looking 30 years ahead, per unit.",
  },
  {
    what: "Unknown install years",
    sheet: "Whatever you decide to type.",
    clock: "Uses the year the building was built and marks the item as an estimate, so you know which dates to check.",
  },
  {
    what: "What's at risk now",
    sheet: "Yours to work out.",
    clock: "Lists anything overdue or due this year, and shows what replacing it all now would do to your cash and reserve.",
  },
  {
    what: "Several buildings",
    sheet: "A tab or a section per building.",
    clock: "A free account saves each building as a property. A spreadsheet of up to 20 buildings imports in one go.",
  },
  {
    what: "Sharing",
    sheet: "Send the file.",
    clock: "Download a PDF, Excel or CSV copy.",
  },
  {
    what: "Where your data lives",
    sheet: "In your file.",
    clock: "In your browser until you save it to a free account. Imported files are read in your browser, never uploaded.",
  },
];

const FAQ = [
  {
    q: "Is CapexClock better than a spreadsheet for tracking CapEx?",
    a: "It depends on what you want to do yourself. A spreadsheet is the better fit if you enjoy building your own formulas or need a layout nobody else uses. CapexClock is the better fit if you want the forecast, the at-risk list and the monthly reserve worked out without writing any formulas.",
  },
  {
    q: "Can I keep my spreadsheet and still use CapexClock?",
    a: "Yes. Import your Excel or CSV file, or paste rows from Google Sheets, and CapexClock guesses which column is which and lets you check every row first. When you want the list back in a spreadsheet, download it as Excel, edit it, and import it again: rows keep their CapexClock ID and update in place.",
  },
  {
    q: "Is there a free CapEx spreadsheet template?",
    a: "Yes. The free CapexClock template is an Excel file with the columns to track and a filled-in example. It opens in Excel, Google Sheets and Numbers, and the calculator imports it without any column changes.",
  },
  {
    q: "Does either one account for inflation?",
    a: "CapexClock doesn't: costs are in today's dollars, so you update them from new quotes once a year. A spreadsheet can include inflation if you add the formula yourself.",
  },
];

const link = "font-medium text-amber-700 underline underline-offset-2 hover:text-amber-800 dark:text-amber-400";
const h2 = "text-xl font-semibold text-slate-950 dark:text-white";

export default async function VsSpreadsheetPage() {
  const library = await getLibrary();
  const pageJsonLd = webPageJsonLd({ page: "/capexclock-vs-spreadsheet", name: TITLE, description: DESCRIPTION });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqJsonLd(FAQ)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(pageJsonLd) }} />
      <SiteHeader />
      <main id="main" className="flex-1">
        <article className="mx-auto w-full max-w-4xl px-4 pb-20 pt-6 sm:px-6">
          <h1 className="text-3xl font-semibold tracking-tight text-balance text-slate-950 sm:text-4xl dark:text-white">
            CapexClock vs a CapEx spreadsheet: which should you use?
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-pretty text-slate-600 dark:text-slate-300">{ANSWER}</p>
          <PageByline updated={PAGE_UPDATED["/capexclock-vs-spreadsheet"]} className="mt-3" />

          <section className="mt-10" aria-labelledby="compare-heading">
            <h2 id="compare-heading" className={h2}>
              How do they compare?
            </h2>
            {/* On a phone each row stacks, with its own labels, so nothing scrolls sideways. */}
            <div className="mt-4 rounded-xl ring-1 ring-slate-200 dark:ring-slate-800">
              <table className="w-full text-left text-sm max-sm:block">
                <thead className="bg-slate-50 text-slate-950 max-sm:sr-only dark:bg-slate-900 dark:text-white">
                  <tr>
                    <th scope="col" className="w-1/5 px-3 py-2 font-semibold">
                      <span className="sr-only">What</span>
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      A spreadsheet
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      CapexClock
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600 max-sm:block dark:divide-slate-800 dark:text-slate-300">
                  {rows(library.length).map((r) => (
                    <tr key={r.what} className="max-sm:block max-sm:py-2">
                      <th scope="row" className="px-3 py-2 align-top font-semibold text-slate-950 max-sm:block max-sm:pb-0 dark:text-white">
                        {r.what}
                      </th>
                      <td className="px-3 py-2 align-top max-sm:block max-sm:py-1">
                        <span className="font-medium text-slate-800 sm:hidden dark:text-slate-200">A spreadsheet: </span>
                        {r.sheet}
                      </td>
                      <td className="px-3 py-2 align-top max-sm:block max-sm:py-1">
                        <span className="font-medium text-slate-800 sm:hidden dark:text-slate-200">CapexClock: </span>
                        {r.clock}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <section>
              <h2 className={h2}>When is a spreadsheet the better choice?</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-slate-600 dark:text-slate-300">
                <li>You like building your own formulas and checking them.</li>
                <li>You track things CapexClock doesn&apos;t, like inflation or loan payments, in the same file.</li>
                <li>You want to work offline in a file you already use.</li>
              </ul>
            </section>
            <section>
              <h2 className={h2}>When is CapexClock the better choice?</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-slate-600 dark:text-slate-300">
                <li>You want the forecast and monthly reserve without writing formulas.</li>
                <li>You don&apos;t know every install year and want the guesses marked.</li>
                <li>Your spreadsheet has grown a tab per building and is getting hard to trust.</li>
              </ul>
            </section>
          </div>

          <section className="mt-10 max-w-3xl">
            <h2 className={h2}>How do I use both?</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Keep your list in the free{" "}
              <Link href="/capex-spreadsheet-template" className={link}>
                CapEx spreadsheet template
              </Link>
              , or in your own sheet, and import it into the{" "}
              <Link href="/capex-calculator" className={link}>
                CapEx calculator
              </Link>{" "}
              whenever you want a fresh forecast. Your sheet is read in your browser and never uploaded. To check your
              lifespans first, see{" "}
              <Link href="/lifespan" className={link}>
                how long building components last
              </Link>
              .
            </p>
          </section>

          <section className="mt-10 max-w-3xl" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className={h2}>
              Common questions
            </h2>
            <dl className="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {FAQ.map(({ q, a }) => (
                <div key={q} className="py-4">
                  <dt className="font-semibold text-slate-950 dark:text-white">{q}</dt>
                  <dd className="mt-1 text-slate-600 dark:text-slate-400">{a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
