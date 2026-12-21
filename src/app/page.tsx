import type { Metadata } from "next";
import Link from "next/link";
import ForecastMockup from "@/components/ForecastMockup";
import PageByline from "@/components/PageByline";
import SignupForm from "@/components/SignupForm";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { pageMetadata } from "@/lib/metadata";
import { AUTHOR, AUTHOR_JSON_LD, faqJsonLd, jsonLdString, PAGE_UPDATED, PUBLISHER_JSON_LD, webPageJsonLd } from "@/lib/page-info";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";

// The home page's own title. Other pages keep the site-wide default title from the layout.
const HOME_TITLE = "CapEx Reserve Calculator for Landlords | CapexClock";

export const metadata: Metadata = pageMetadata({ title: HOME_TITLE, description: SITE_DESCRIPTION, path: "/" });

// The page's opening answer to "What is CapexClock?", 40 to 60 words so an assistant can quote it
// whole. The FAQ below repeats it word for word.
const WHAT_IS =
  "CapexClock is a free CapEx forecaster for small rental owners. List your building's roofs, HVAC, water heaters and other components with the year each went in, and it turns them into a 10-year replacement forecast, a list of what's at risk now and a monthly reserve number per unit, so the next big expense isn't a surprise.";

const PROBLEMS = [
  {
    title: "Spreadsheets break as you add doors",
    body: "Every new building means another tab, another set of formulas, and another place for a stale install year to hide.",
  },
  {
    title: "Your PM software tracks rent, not roofs",
    body: "It knows who paid in March. It has no idea your boiler is 22 years old. CapexClock works alongside your PM software, with nothing to connect.",
  },
  {
    title: "You find out when a tenant calls",
    body: "Without a forecast, the first sign a system is dead is a no-heat call in January and a bill you didn't reserve for.",
  },
];

const STEPS = [
  {
    title: "Add your components",
    body: "List each building's roofs, HVAC, water heaters, and more, with the year each was installed.",
  },
  {
    title: "See what's due and when",
    body: "Get a rolling 10-year replacement forecast, year by year, with estimated costs.",
  },
  {
    title: "Know what to reserve",
    body: "Get one number: about how much to set aside per unit, per month.",
  },
];

const TOOLS = [
  {
    href: "/capex-calculator",
    title: "CapEx calculator",
    body: "List your building's components and install years. Get a 10-year replacement forecast and a monthly reserve per unit.",
  },
  {
    href: "/reserve-calculator",
    title: "Reserve calculator",
    body: "Already know what's coming up? Enter each expense and when it's due to see what to set aside each month.",
  },
  {
    href: "/lifespan",
    title: "Component lifespans",
    body: "How long roofs, furnaces, water heaters and 22 other components typically last, what they cost to replace, and the signs they're near the end.",
  },
];

const POPULAR_LIFESPANS = [
  { slug: "asphalt-shingle-roof", label: "roof" },
  { slug: "tank-water-heater", label: "water heater" },
  { slug: "gas-furnace", label: "furnace" },
  { slug: "central-ac", label: "central AC" },
  { slug: "boiler", label: "boiler" },
];

const FAQ = [
  { q: "What is CapexClock?", a: WHAT_IS },
  { q: "Is it free?", a: "Yes. The calculator, saved properties and exports are free." },
  {
    q: "Who is it for?",
    a: "Landlords with anything from a single rental to about 50 units. It works for bigger portfolios too.",
  },
  { q: "Do I need to connect my accounting software?", a: "No." },
  {
    q: "Can I use it now?",
    a: "Yes. The calculator is open to everyone, and a free account saves your properties. We're deciding what to build next, like replacement reminders and a condition report for lenders and buyers. Join the early access list to hear first.",
  },
  {
    q: "Where does my data go?",
    a: "The free calculators work without an account. What you enter stays in your browser until you save it to an account. We don't sell your data or share it with advertisers.",
  },
  {
    q: "How much should a landlord set aside for CapEx per door each month?",
    a: "It depends on the building. Rules of thumb like 5% to 10% of rent or $100 a door can be plenty for a newer building and far too low for an older one. A better number comes from each component's replacement cost and the years until it's due, which is what the free CapEx calculator works out, per unit.",
  },
  {
    q: "What's the difference between CapEx and repairs?",
    a: "CapEx is the big, occasional replacement of a whole system or major component, like a new roof, furnace or water heater. A repair keeps something working the way it already was, like fixing a leak or swapping a thermostat. Keeping them apart stops repairs draining your replacement reserve. For how to treat a cost on your taxes, ask your tax preparer.",
  },
  {
    q: "Who makes CapexClock?",
    a: `${AUTHOR.name}, who builds and runs it through ${AUTHOR.studio.name}, a small software studio in Texas.`,
  },
];


// Who and what the site is, for search engines and AI assistants: the home page otherwise
// carries only the FAQ, so nothing on it says CapexClock is a free web app or who publishes it.
const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CapexClock",
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  dateModified: PAGE_UPDATED["/"],
  author: AUTHOR_JSON_LD,
  publisher: PUBLISHER_JSON_LD,
};

const pageJsonLd = webPageJsonLd({ page: "/", name: HOME_TITLE, description: SITE_DESCRIPTION });

function CtaButton({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/capex-calculator"
      className={`inline-flex items-center justify-center rounded-lg bg-amber-500 px-6 py-3 text-base font-semibold text-slate-950 shadow-sm transition hover:bg-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${className}`}
    >
      Get my monthly reserve number (free, no signup)
    </Link>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqJsonLd(FAQ)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(appJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(pageJsonLd) }} />

      <SiteHeader />

      <main id="main" className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-balance text-slate-950 dark:text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              Know exactly how much to reserve for capex, per unit, every month.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-pretty text-slate-600 dark:text-slate-300">{WHAT_IS}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <CtaButton />
              <span className="text-sm text-slate-500 dark:text-slate-400">For self-managing landlords, from one rental to 100+ units</span>
            </div>
          </div>
          <ForecastMockup />
        </section>

        {/* Problem */}
        <section className="border-y border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
              The big expenses are predictable. Most owners just aren&apos;t tracking them.
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PROBLEMS.map((p) => (
                <div key={p.title} className="rounded-xl bg-white p-6 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
                  <h3 className="font-semibold text-slate-950 dark:text-white">{p.title}</h3>
                  <p className="mt-2 text-slate-600 dark:text-slate-400">{p.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 max-w-3xl text-lg text-pretty text-slate-700 dark:text-slate-300">
              Still reserving a flat 5–10% of rent? That rule ignores how old your roof, boiler and water heaters
              actually are. CapexClock builds your reserve from your building&apos;s real components and install years,
              so you can see whether your number is too low before a big bill proves it.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">How does CapexClock work?</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950 font-mono text-sm font-semibold text-white dark:bg-amber-500 dark:text-slate-950">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-slate-600 dark:text-slate-400">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 max-w-3xl rounded-xl bg-slate-50 p-6 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <h3 className="font-semibold text-slate-950 dark:text-white">Where do the numbers come from?</h3>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Each component starts with a typical lifespan range, and the forecast uses the middle of it until you
              change it for your building. The calculator works out your reserve only from the replacement costs you enter, in
              today&apos;s dollars with no inflation: the smallest monthly amount that has enough saved for each
              replacement by the year it&apos;s due. The typical cost ranges we show for comparison come from published
              cost guides, named on each{" "}
              <Link
                href="/lifespan"
                className="font-medium text-amber-700 underline underline-offset-2 hover:text-amber-800 dark:text-amber-400"
              >
                component&apos;s lifespan page
              </Link>
              .
            </p>
          </div>
          <div className="mt-12">
            <CtaButton />
          </div>
        </section>

        {/* Free tools */}
        <section className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
              What can I use for free?
            </h2>
            <p className="mt-3 max-w-2xl text-lg text-slate-600 dark:text-slate-300">No signup needed.</p>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TOOLS.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  className="group rounded-xl bg-white p-6 ring-1 ring-slate-200 transition hover:ring-amber-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:bg-slate-900 dark:ring-slate-800 dark:focus-visible:ring-offset-slate-950 dark:hover:ring-amber-500"
                >
                  <h3 className="font-semibold text-slate-950 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-400">
                    {t.title} <span aria-hidden="true">→</span>
                  </h3>
                  <p className="mt-2 text-slate-600 dark:text-slate-400">{t.body}</p>
                </Link>
              ))}
            </div>
            <p className="mt-8 text-slate-600 dark:text-slate-400">
              Popular:{" "}
              {POPULAR_LIFESPANS.map((l, i) => (
                <span key={l.slug}>
                  {i > 0 && " · "}
                  <Link
                    href={`/lifespan/${l.slug}`}
                    className="font-medium text-amber-700 underline underline-offset-2 hover:text-amber-800 dark:text-amber-400"
                  >
                    How long does a {l.label} last?
                  </Link>
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* Signup */}
        <section id="signup" className="scroll-mt-8 bg-slate-950 dark:border-y dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
            <div className="text-white">
              <h2 className="text-3xl font-semibold tracking-tight">Using the calculator? Get reminders before something&apos;s due</h2>
              <p className="mt-4 max-w-md text-lg text-slate-300">
                The calculator is free to use today. We&apos;re deciding what to build next, like replacement
                reminders and a condition report for lenders and buyers. Join the list to hear first. Your
                answers help us build the right thing first.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-6 sm:p-8 dark:bg-slate-950 dark:ring-1 dark:ring-slate-800">
              <SignupForm />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Frequently asked questions
          </h2>
          <dl className="mt-8 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {FAQ.map(({ q, a }) => (
              <div key={q} className="py-5">
                <dt className="font-semibold text-slate-950 dark:text-white">{q}</dt>
                <dd className="mt-1.5 text-slate-600 dark:text-slate-400">{a}</dd>
              </div>
            ))}
          </dl>
          <PageByline updated={PAGE_UPDATED["/"]} className="mt-8" />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
