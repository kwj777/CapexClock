import type { Metadata } from "next";
import Link from "next/link";
import PageByline from "@/components/PageByline";
import QuickEstimate from "@/components/reserve/QuickEstimate";
import ReserveCalculator from "@/components/reserve/ReserveCalculator";
import ReserveTabs from "@/components/reserve/ReserveTabs";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getLibrary, getTypicalCosts } from "@/lib/library/source";
import { pageMetadata } from "@/lib/metadata";
import { faqJsonLd, jsonLdString, PAGE_UPDATED, webPageJsonLd } from "@/lib/page-info";
import { SPREAD_REPLACEMENTS } from "@/verticals/landlord";

const TITLE = "Reserve Calculator for Rental Properties | CapexClock";
const DESCRIPTION =
  "Estimate a monthly reserve per unit from your building's age and systems, or list known expenses and when they're due. Free, no signup.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/reserve-calculator" });

// The page's opening answer, 40 to 60 words so an assistant can quote it whole.
const ANSWER =
  "A rental property should keep enough in reserve to pay for each major replacement when it comes due. This calculator gives you a monthly amount two ways: a quick estimate from your building's age and the systems it has, priced at typical costs, or an exact figure from the expenses you list, when each is due and what you've already saved.";

const FAQ = [
  {
    q: "How does the quick estimate work?",
    a: `It takes each system you tick to have been replaced on schedule since the building was built${
      SPREAD_REPLACEMENTS ? ", with its replacements spread across its typical lifespan rather than all in one year" : ""
    }. It prices each at typical low and high installed costs and works out the monthly amount the same way as the full calculator. Building-wide items like the roof are shared out per apartment for a 12-unit building. Typical costs are not quotes, so use your own numbers in the CapEx calculator to plan.`,
  },
  {
    q: "How is the monthly amount calculated for listed expenses?",
    a: "It's the smallest monthly deposit that has enough saved for each expense by the year it's due, after counting your current balance. When an expensive item comes early, the amount is set by that item rather than by the average, so you never run short. Once that item is paid you'll need less, and the calculator shows about how much.",
  },
  {
    q: "What does 0 years until due mean?",
    a: "The expense is due now. It's paid from your current balance first, and any gap is shown as short right now because there's no time to save for it.",
  },
  {
    q: "Does it include inflation or interest?",
    a: "No. Enter costs in today's dollars. Update your costs each year as quotes change.",
  },
  {
    q: "How much should a rental property keep in reserves?",
    a: "Enough to pay for every major replacement when it comes due. A rule of thumb like a percent of rent can be far too low for an older building, which is why this calculator works from your building's own systems and expenses.",
  },
];

const pageJsonLd = webPageJsonLd({ page: "/reserve-calculator", name: TITLE, description: DESCRIPTION });

export default async function ReserveCalculatorPage() {
  const [library, typicalCosts] = await Promise.all([getLibrary(), getTypicalCosts()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqJsonLd(FAQ)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(pageJsonLd) }} />
      <SiteHeader flush />
      <main id="main" className="flex-1">
        <div className="focus-inherit bg-ground text-on-ground">
          <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-4 sm:px-6">
            <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              Reserve calculator for rental properties
            </h1>
            <p className="mt-3 max-w-4xl text-pretty">{ANSWER} Free, no signup.</p>
            <PageByline updated={PAGE_UPDATED["/reserve-calculator"]} onGround className="mt-2" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
          <div className="mt-8">
            <ReserveTabs
              panels={{
                quick: <QuickEstimate library={library} typicalCosts={typicalCosts} />,
                expenses: <ReserveCalculator />,
              }}
            />
          </div>
          <section className="mt-16 max-w-3xl" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-3xl font-extrabold tracking-tight text-balance text-ink">
              How does the reserve calculator work?
            </h2>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {FAQ.map(({ q, a }) => (
                <div key={q} className="py-5">
                  <dt className="text-lg font-bold text-ink">{q}</dt>
                  <dd className="mt-2 text-muted">{a}</dd>
                </div>
              ))}
            </dl>
          </section>
          <p className="mt-10 text-muted">
            Not sure how long your components last? See{" "}
            <Link href="/lifespan" className="font-medium text-ink underline underline-offset-2 hover:decoration-2">
              typical lifespans
            </Link>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
