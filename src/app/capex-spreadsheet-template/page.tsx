import type { Metadata } from "next";
import Link from "next/link";
import SetupOffer from "@/components/import/SetupOffer";
import TemplateImport from "@/components/import/TemplateImport";
import TemplateLink from "@/components/import/TemplateLink";
import PageBand, { pageLead, pageTitle } from "@/components/PageBand";
import PageByline from "@/components/PageByline";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { EXAMPLE_BUILDING, exampleRows } from "@/lib/export/component-list";
import { COUNTED_PER_TEXT, FORMAT_COLUMNS } from "@/lib/import/format";
import { getLibrary } from "@/lib/library/source";
import { pageMetadata } from "@/lib/metadata";
import { jsonLdString, PAGE_UPDATED, webPageJsonLd } from "@/lib/page-info";
import { supabaseEnv } from "@/lib/supabase/env";
import { CONDITION_TEXT } from "@/verticals/landlord";
import { FAQ, faqJsonLd } from "./faq";

const TITLE = "Free CapEx Tracking Spreadsheet for Rentals (Excel Template)";
const DESCRIPTION =
  "Free CapEx tracking spreadsheet for rentals: download the Excel template (works in Google Sheets) with a filled-in example. Nothing to install, no signup.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/capex-spreadsheet-template" });

const pageJsonLd = webPageJsonLd({ page: "/capex-spreadsheet-template", name: TITLE, description: DESCRIPTION });

const link = "font-medium text-ink underline underline-offset-2 hover:decoration-2";
const sectionHeading = "text-2xl font-extrabold tracking-tight text-balance text-ink";
const downloadButton =
  "inline-flex items-center justify-center rounded-md px-5 py-3 text-base font-bold ring-1 transition";
const cellClass = "px-3 py-2 align-top";

export default async function SpreadsheetTemplatePage() {
  const library = await getLibrary();
  const example = exampleRows();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd()).replace(/</g, "\\u003c") }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(pageJsonLd) }} />
      <SiteHeader flush />
      <main id="main" className="flex-1">
        <PageBand>
          <h1 className={pageTitle}>
            Free CapEx tracking spreadsheet template for rental properties
          </h1>
          <p className={pageLead}>
            A CapEx spreadsheet has one row for each big item you&apos;ll replace someday: what it is, how many, the
            year it went in, how long it lasts and what a replacement costs today. This free template has those columns
            and opens in Excel, Google Sheets and Numbers. Fill it in, then{" "}
            <a href="#import-heading" className="underline underline-offset-2 hover:decoration-2">
              import it
            </a>{" "}
            to see what&apos;s due over the next 10 years and how much to set aside each month. Free, no signup.
          </p>
          <PageByline updated={PAGE_UPDATED["/capex-spreadsheet-template"]} onGround className="mt-2" />
          <div className="mt-6 flex flex-wrap gap-3">
            <TemplateLink
              file="template"
              format="xlsx"
              where="template_page"
              className={`${downloadButton} bg-[#17203a] text-white ring-transparent hover:bg-[#26325a] dark:bg-accent dark:text-on-accent dark:hover:bg-accent-hover`}
            >
              Download the template (Excel)
            </TemplateLink>
            <TemplateLink
              file="example"
              format="xlsx"
              where="template_page"
              className={`${downloadButton} ring-current hover:underline`}
            >
              Download the filled-in example (Excel)
            </TemplateLink>
          </div>
          <p className="mt-2 text-sm text-on-ground-muted">
            The Excel files open in Excel, Google Sheets and Numbers. Prefer CSV? Get the{" "}
            <TemplateLink file="template" format="csv" where="template_page">
              template as CSV
            </TemplateLink>{" "}
            or the{" "}
            <TemplateLink file="example" format="csv" where="template_page">
              example as CSV
            </TemplateLink>
            . The import reads both.
          </p>
          <p className="mt-2 text-sm text-on-ground-muted">
            Already have a spreadsheet?{" "}
            <a href="#import-heading" className="underline underline-offset-2 hover:decoration-2">
              Import it&nbsp;↓
            </a>{" "}
            or{" "}
            <a href="#setup-offer" className="underline underline-offset-2 hover:decoration-2">
              send it to us
            </a>{" "}
            and we&apos;ll set it up, free for early users.
          </p>
        </PageBand>
        <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-2 sm:px-6">
          <section className="mt-14 max-w-3xl" aria-labelledby="columns-heading">
            <h2 id="columns-heading" className={sectionHeading}>
              What columns does the template have, and why?
            </h2>
            <p className="mt-3 text-muted">
              The template has {FORMAT_COLUMNS.length} columns. For a forecast, each row needs a Component and a Cost each,
              and a Useful life for anything we don&apos;t know by name. Leave Install year blank to use the year built,
              and leave Quantity blank on anything counted per unit to use the unit count. The rest make it more useful.
              Typical lifespans for each item are in our{" "}
              <Link href="/lifespan" className={link}>
                lifespan chart
              </Link>
              .
            </p>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {FORMAT_COLUMNS.map((c) => (
                <div key={c.heading} className="grid gap-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="font-semibold text-ink">{c.heading}</dt>
                  <dd className="text-muted">
                    <p className="text-ink">{c.what}</p>
                    <p className="mt-1">{c.why}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-14" aria-labelledby="example-heading">
            <h2 id="example-heading" className={sectionHeading}>
              What does a filled-in example look like?
            </h2>
            <p className="mt-3 max-w-3xl text-muted">
              {EXAMPLE_BUILDING.name.replace(/^Example: /, "A ")}, built in {EXAMPLE_BUILDING.yearBuilt}. The download
              has every column, with the building&apos;s name, units and year built on each row.
            </p>
            {/* The table is cut at a column edge on phones, so it looks complete; say it isn't. */}
            <p aria-hidden="true" className="mt-4 text-sm text-muted md:hidden">
              8 columns, swipe sideways to see them all →
            </p>
            <div
              role="region"
              // Its own name, not the section's again, so the two regions can be told apart.
              aria-label="Example rows (scrolls sideways)"
              tabIndex={0}
              className="mt-2 overflow-x-auto md:mt-5 rounded-lg border border-line"
            >
              <table className="w-full min-w-[44rem] text-left text-sm">
                <thead className="bg-tint text-ink">
                  <tr>
                    {["Component", "Quantity", "Counted per", "Install year", "Useful life", "Cost each", "Condition", "Notes"].map((h) => (
                      <th key={h} scope="col" className={`${cellClass} font-semibold`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-ink">
                  {example.map((r) => (
                    <tr key={r.id}>
                      <th scope="row" className={`${cellClass} font-medium text-ink`}>
                        {r.name}
                      </th>
                      <td className={`${cellClass}`}>
                        {r.unitLabel === "per_unit" && r.followsUnitCount ? (
                          // Blank in the download too: blank means the unit count, and follows it.
                          <span className="text-muted">Blank: one per unit</span>
                        ) : (
                          Number(r.quantity).toLocaleString("en-US")
                        )}
                      </td>
                      <td className={cellClass}>{COUNTED_PER_TEXT[r.unitLabel]}</td>
                      <td className={`${cellClass}`}>
                        {r.installYear}
                        {r.installYearIsGuess && <span className="text-muted"> (a guess)</span>}
                      </td>
                      <td className={`${cellClass}`}>{r.usefulLife}</td>
                      <td className={`${cellClass}`}>${Number(r.costEach).toLocaleString("en-US")}</td>
                      <td className={cellClass}>
                        {r.condition ? CONDITION_TEXT[r.condition] : ""}
                        {r.scenario === "replace_now" && <span className="block text-muted">Replace now</span>}
                      </td>
                      <td className={cellClass}>{r.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-14 max-w-3xl" aria-labelledby="import-heading">
            <h2 id="import-heading" className={`${sectionHeading} scroll-mt-6`}>
              How do I turn my spreadsheet into a forecast?
            </h2>
            <p className="mt-3 mb-5 text-muted">
              Already have a sheet? Excel and CSV files both work, in these columns or your own. You see every row
              before anything is added, and the rows go into the{" "}
              <Link href="/capex-calculator" className={link}>
                free CapEx calculator
              </Link>
              .
            </p>
            <TemplateImport library={library} accountsEnabled={supabaseEnv() !== null} />
            <SetupOffer where="template_page" id="setup-offer" className="mt-6 scroll-mt-6" />
          </section>

          <section className="mt-16 max-w-3xl" aria-labelledby="tracking-heading">
            <h2 id="tracking-heading" className={sectionHeading}>
              How do I record a replacement when it happens?
            </h2>
            <p className="mt-3 text-muted">
              When you replace something, change its Install year to this year and its Cost each to what you actually
              paid. Put the date, contractor and invoice number in Notes. Next year&apos;s forecast then starts from the
              real replacement, not the old guess. If you use the calculator, download your component list, make the
              changes there and import it again; rows update in place.
            </p>
          </section>

          <section className="mt-14 max-w-3xl" aria-labelledby="no-install-heading">
            <h2 id="no-install-heading" className={sectionHeading}>
              Do I need to install CapEx software?
            </h2>
            <p className="mt-3 text-muted">
              The template is a plain Excel file that opens in Excel, Google Sheets and Numbers. If you want the
              forecast worked out for you, the free{" "}
              <Link href="/capex-calculator" className={link}>
                CapEx calculator
              </Link>{" "}
              runs in your browser: there&apos;s nothing to download or install, and your sheet is read in your
              browser, not uploaded.
            </p>
          </section>

          <section className="mt-16 max-w-3xl" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className={sectionHeading}>
              Questions about the template
            </h2>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {FAQ.map(({ q, a }) => (
                <div key={q} className="py-5">
                  <dt className="text-lg font-bold text-ink">{q}</dt>
                  <dd className="mt-1.5 text-muted">{a}</dd>
                </div>
              ))}
            </dl>
          </section>

          <p className="mt-10 max-w-3xl text-muted">
            More free tools: the{" "}
            <Link href="/capex-calculator" className={link}>
              CapEx calculator
            </Link>
            , the{" "}
            <Link href="/reserve-calculator" className={link}>
              reserve calculator
            </Link>{" "}
            for expenses you already know about, and{" "}
            <Link href="/lifespan" className={link}>
              typical lifespans
            </Link>{" "}
            for {library.length} building components. Not sure how much to save? Read{" "}
            <Link href="/blog/how-much-to-set-aside-for-capex-on-a-rental" className={link}>
              how much to set aside for CapEx on a rental
            </Link>
            , and check{" "}
            <Link href="/blog/how-long-do-rental-property-systems-last" className={link}>
              how long common systems last
            </Link>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
