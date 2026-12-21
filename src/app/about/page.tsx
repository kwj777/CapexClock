import type { Metadata } from "next";
import Link from "next/link";
import PageByline from "@/components/PageByline";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { pageMetadata } from "@/lib/metadata";
import { AUTHOR, AUTHOR_JSON_LD, jsonLdString, PAGE_UPDATED, webPageJsonLd } from "@/lib/page-info";
import { CONTACT_EMAIL, LEGAL_STATE } from "@/lib/site";

const TITLE = "About CapexClock: Who Makes It and Where the Numbers Come From";
const DESCRIPTION =
  "CapexClock is a free CapEx forecaster for small rental owners, built and run by Kevin at Lunar Web Studio LLC. Who makes it, how it works and what it isn't.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/about" });

// The page's opening answer, 40 to 60 words so an assistant can quote it whole. Only facts the
// site states elsewhere, and only what Kevin says about himself on lunarwebstudio.com/about.
const ANSWER = `CapexClock is a free CapEx forecasting tool for landlords with anything from one rental to about 50 units. ${AUTHOR.name} builds and runs it through ${AUTHOR.studio.name}, a small ${LEGAL_STATE} software studio. It turns each building's components and install years into a 10-year replacement forecast and a monthly reserve per unit.`;

const pageJsonLd = {
  ...webPageJsonLd({ page: "/about", name: TITLE, description: DESCRIPTION, type: "AboutPage" }),
  mainEntity: AUTHOR_JSON_LD,
};

const link = "font-medium text-amber-700 underline underline-offset-2 hover:text-amber-800 dark:text-amber-400";
const h2 = "mt-10 text-xl font-semibold text-slate-950 dark:text-white";
const p = "mt-3 text-slate-600 dark:text-slate-300";

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(pageJsonLd) }} />
      <SiteHeader />
      <main id="main" className="flex-1">
        <article className="mx-auto w-full max-w-3xl px-4 pb-20 pt-6 sm:px-6">
          <h1 className="text-3xl font-semibold tracking-tight text-balance text-slate-950 sm:text-4xl dark:text-white">
            About CapexClock
          </h1>
          <p className="mt-4 text-lg text-pretty text-slate-600 dark:text-slate-300">{ANSWER}</p>
          <PageByline updated={PAGE_UPDATED["/about"]} className="mt-3" />

          <h2 className={h2}>Who makes CapexClock?</h2>
          <p className={p}>
            {AUTHOR.name} designs, builds and runs CapexClock through {AUTHOR.studio.name}, which also makes websites and
            apps for small businesses. {AUTHOR.name} trained in web and mobile development at Collin College and runs
            several other production apps and websites. Read more{" "}
            <a href={AUTHOR.studioAboutUrl} className={link}>
              about {AUTHOR.name} and the studio
            </a>
            .
          </p>

          <h2 className={h2}>Why does CapexClock exist?</h2>
          <p className={p}>
            Landlords with a handful of units rarely know when the roof, the water heaters or the HVAC will come due, or
            how much to set aside each month. Property management software tracks rent, not roofs, and a spreadsheet
            gets harder to keep up with every building you add. CapexClock is the missing piece: one list of what
            you&apos;ll have to replace, when, and what to save for it now.
          </p>

          <h2 className={h2}>Where do the numbers come from?</h2>
          <p className={p}>
            Each component starts with a typical lifespan range, and the forecast uses the middle of it until you change
            it for your building. The typical replacement costs we show for comparison are worked out from published cost
            guides, named on each{" "}
            <Link href="/lifespan" className={link}>
              component&apos;s lifespan page
            </Link>
            . The calculator itself only uses the costs you enter, in today&apos;s dollars with no inflation. Your monthly
            reserve is the smallest steady amount that has the cash ready for every replacement by the year it&apos;s due,
            looking 30 years ahead.
          </p>

          <h2 className={h2}>What doesn&apos;t CapexClock do?</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-slate-600 dark:text-slate-300">
            <li>It isn&apos;t an inspection. Lifespans are typical ranges for planning, not guarantees for your building.</li>
            <li>It isn&apos;t tax advice. For how to treat a cost on your return, ask your tax preparer.</li>
            <li>It doesn&apos;t connect to your bank, accounting or property management software. There&apos;s nothing to link.</li>
          </ul>

          <h2 className={h2}>Is CapexClock free?</h2>
          <p className={p}>
            Yes. The calculators, saved properties and PDF, Excel and CSV exports are free, with no limits during early
            access. We&apos;re testing two paid extras, described on the{" "}
            <Link href="/pricing" className={link}>
              pricing page
            </Link>
            .
          </p>

          <h2 className={h2}>What happens to my data?</h2>
          <p className={p}>
            The free calculators work without an account, and what you enter stays in your browser until you save it to
            one. Spreadsheets you import are read in your browser and never uploaded. We don&apos;t sell your data or share
            it with advertisers. The{" "}
            <Link href="/privacy" className={link}>
              privacy policy
            </Link>{" "}
            has the details.
          </p>

          <h2 className={h2}>How do I get in touch?</h2>
          <p className={p}>
            Email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
              {CONTACT_EMAIL}
            </a>
            . Questions, a number that looks wrong, or a component we should add are all welcome.
          </p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
