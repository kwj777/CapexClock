import type { Metadata } from "next";
import Link from "next/link";
import LifespanChart from "@/components/lifespan/LifespanChart";
import { lifespanChartRows } from "@/components/lifespan/lifespan-chart";
import PlanEveryReplacement from "@/components/lifespan/PlanEveryReplacement";
import PageByline from "@/components/PageByline";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getLibrary, getTypicalCosts } from "@/lib/library/source";
import { pageMetadata } from "@/lib/metadata";
import { faqJsonLd, jsonLdString, PAGE_UPDATED, webPageJsonLd } from "@/lib/page-info";
import { subjectFor, type LibraryComponent } from "@/verticals/landlord";

export const revalidate = 3600;

const TITLE = "How Long Do Building Components Last? Lifespan and Cost Chart";
const DESCRIPTION =
  "Typical useful life and replacement cost of roofs, HVAC, water heaters, appliances, flooring and more in a rental building, in one sortable chart.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/lifespan" });

/** "a tank water heater 8 to 12" for each of these that's in the library, in this order. */
function examples(library: LibraryComponent[], slugs: readonly string[]): string[] {
  return slugs.flatMap((slug) => {
    const item = library.find((c) => c.slug === slug);
    return item ? [`${subjectFor(item).noun} ${item.lifeLow} to ${item.lifeHigh}`] : [];
  });
}

function joinList(items: string[]): string {
  return items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/**
 * The page's opening answer and its questions, written from the library itself so the numbers
 * always match the chart, even after a row is edited in the Supabase dashboard.
 */
function answers(library: LibraryComponent[]) {
  const low = Math.min(...library.map((c) => c.lifeLow));
  const high = Math.max(...library.map((c) => c.lifeHigh));
  const some = examples(library, ["tank-water-heater", "gas-furnace", "asphalt-shingle-roof"]);
  const answer =
    `The big components in a rental typically last ${low} to ${high} years` +
    (some.length ? `: ${joinList(some)}. ` : ". ") +
    `How long yours lasts depends on installation, use and upkeep. ` +
    `The chart below gives the typical life and replacement cost of all ${library.length} components we track.`;
  const big = examples(library, ["asphalt-shingle-roof", "gas-furnace", "central-ac", "tank-water-heater"]);
  const faq = [
    ...(big.length
      ? [
          {
            q: "How long do roofs, HVAC systems and water heaters last in a rental?",
            a: `Typically, in years: ${joinList(big)}. Each component's page explains what shortens its life and the signs it's near the end.`,
          },
        ]
      : []),
    {
      q: "Why might mine last longer or shorter than the chart says?",
      a: "Where yours falls depends on how it was installed, how hard it's used and how well it's kept up. The calculator starts from the middle of each range, and you can change it for your building.",
    },
    {
      q: "Are these replacement costs quotes?",
      a: "No. They're typical installed prices in today's dollars, worked out from the cost guides named on each component's page. Costs vary a lot by region and building, so use your own quotes where you have them. The calculator only uses the costs you enter.",
    },
  ];
  return { answer, faq };
}

const link = "text-amber-700 underline underline-offset-2 hover:text-amber-800 dark:text-amber-400";
const sectionHeading = "text-xl font-semibold text-slate-950 dark:text-white";

export default async function LifespanIndex() {
  const [library, typicalCosts] = await Promise.all([getLibrary(), getTypicalCosts()]);
  const rows = lifespanChartRows(library, typicalCosts);
  const { answer, faq } = answers(library);
  const pageJsonLd = webPageJsonLd({ page: "/lifespan", name: TITLE, description: DESCRIPTION });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqJsonLd(faq)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(pageJsonLd) }} />
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto w-full max-w-3xl px-4 pb-20 pt-6 sm:px-6">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            How long do building components last?
          </h1>
          <p className="mt-4 text-lg text-pretty text-slate-600 dark:text-slate-300">{answer}</p>
          <PageByline updated={PAGE_UPDATED["/lifespan"]} className="mt-3" />
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Pick one to see what affects it and when yours is likely due, or put all of yours into the{" "}
            <Link href="/capex-calculator" className={link}>
              free CapEx calculator
            </Link>
            .
          </p>

          <section className="mt-10" aria-labelledby="chart-heading">
            <h2 id="chart-heading" className={sectionHeading}>
              How long does each component last, and what does it cost?
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Choose a column heading to sort the chart.</p>
            <div className="mt-4">
              <LifespanChart rows={rows} />
            </div>
          </section>

          <section className="mt-10" aria-labelledby="numbers-heading">
            <h2 id="numbers-heading" className={sectionHeading}>
              Where do these numbers come from?
            </h2>
            <div className="mt-3 space-y-3 text-slate-600 dark:text-slate-300">
              <p>
                Typical life is the usual range for each component. Where yours falls depends on how it was installed,
                how hard it&apos;s used and how well it&apos;s kept up. The calculator starts from the middle of the
                range, and you can change it for your building.
              </p>
              <p>
                Replacement costs are typical installed prices in today&apos;s dollars, from a basic job to a typical
                upper end, worked out from the cost guides named under each one. Items in each apartment are priced per
                apartment, so the windows figure covers all the windows in one apartment. Flooring and paving are priced
                per sq ft. Building-wide items like the roof or a boiler get a price that doesn&apos;t depend on the
                building&apos;s size, such as a price per sq ft of roof.
              </p>
              <p>
                Costs vary a lot by region and building, so use your own quotes where you have them. These figures are
                for comparing: the calculator only uses the costs you enter.
              </p>
            </div>
          </section>

          <section className="mt-10" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className={sectionHeading}>
              Common questions
            </h2>
            <dl className="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {faq.map(({ q, a }) => (
                <div key={q} className="py-4">
                  <dt className="font-semibold text-slate-950 dark:text-white">{q}</dt>
                  <dd className="mt-1 text-slate-600 dark:text-slate-400">{a}</dd>
                </div>
              ))}
            </dl>
          </section>

          <PlanEveryReplacement className="mt-12" />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
