import type { Metadata } from "next";
import Link from "next/link";
import { formatMoney } from "@/components/calculator/format";
import BuildingCutaway from "@/components/home/BuildingCutaway";
import { exampleBuilding, type ExampleBuilding } from "@/components/home/example-building";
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

const h2 = "text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-[2.6rem] sm:leading-[1.08]";
const h3 = "text-xl font-bold text-ink";
const textLink = "font-semibold text-ink underline underline-offset-2 hover:decoration-2";

/** onGround: navy on the amber hero. Everywhere else, and at night, the button is amber. */
function CtaButton({ onGround = false }: { onGround?: boolean }) {
  const colors = onGround
    ? "bg-[#17203a] text-white hover:bg-[#26325a] dark:bg-accent dark:text-on-accent dark:hover:bg-accent-hover focus-visible:ring-offset-ground"
    : "bg-accent text-on-accent hover:bg-accent-hover focus-visible:ring-offset-page";
  return (
    <Link
      href="/capex-calculator"
      className={`inline-flex min-h-13 items-center justify-center rounded-md px-6 py-3 text-center text-[1.06rem] font-bold text-balance transition focus:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) focus-visible:ring-offset-2 ${colors}`}
    >
      Get my monthly reserve number (free, no signup)
    </Link>
  );
}

/** A small working picture for each of the three steps, all from the example building. */
function StepPicture({ step, building }: { step: number; building: ExampleBuilding }) {
  if (step === 0)
    return (
      <ul className="space-y-2">
        {building.systems.slice(-3).map((s) => (
          <li key={s.slug} className="flex justify-between gap-2 rounded bg-card px-3 py-2 text-[0.95rem] ring-1 ring-line">
            {s.name} <strong>{s.installed}</strong>
          </li>
        ))}
      </ul>
    );
  if (step === 1)
    return (
      <div
        className="flex items-end gap-1.5"
        role="img"
        aria-label={`Example costs by year. The biggest is ${formatMoney(building.biggest.total)} in ${building.biggest.year}.`}
      >
        {building.years.map((y, i) => (
          <div key={y.year} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <div className="flex h-26 w-full items-end">
              <div
                className={`min-h-0.5 w-full ${y.year === building.biggest.year ? "bg-accent" : i === 0 ? "bg-[#b8321a] dark:bg-[#e8694d]" : "bg-ink"}`}
                style={{ height: `${y.share * 100}%` }}
              />
            </div>
            <span className="text-[0.8rem]">{`’${String(y.year).slice(2)}`}</span>
          </div>
        ))}
      </div>
    );
  return (
    <p>
      <span className="block text-7xl font-extrabold tracking-tighter">{formatMoney(building.perUnit)}</span>
      <span className="mt-1 block font-semibold">per unit, per month</span>
    </p>
  );
}

export default function Home() {
  const building = exampleBuilding(new Date().getFullYear());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqJsonLd(FAQ)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(appJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(pageJsonLd) }} />

      <SiteHeader flush />

      <main id="main" className="flex-1 text-[1.06rem]">
        {/* Hero: the ground of the drawing runs into the navy strip below it. */}
        <section className="focus-inherit overflow-hidden bg-ground text-on-ground">
          <div className="mx-auto grid w-full max-w-6xl items-end gap-x-10 gap-y-8 px-4 pt-8 sm:px-6 lg:grid-cols-[0.92fr_1.08fr]">
            <div className="lg:pb-28">
              <h1 className="text-[2.3rem] leading-[1.04] font-extrabold tracking-[-0.03em] text-balance sm:text-5xl lg:text-[3.4rem]">
                Know exactly how much to reserve for capex, per unit, every month.
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-on-ground-muted">{WHAT_IS}</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                <CtaButton onGround />
                <span className="text-[0.95rem] text-on-ground-muted">For self-managing landlords, from one rental to 100+ units</span>
              </div>
            </div>
            <div className="mx-auto w-full max-w-2xl">
              <BuildingCutaway building={building} />
            </div>
          </div>
        </section>
        <section aria-label="Example building" className="bg-panel text-white">
          <div className="mx-auto w-full max-w-6xl px-4 pb-9 pt-6 sm:px-6">
            <ul className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
              {building.systems.map((s) => (
                <li key={s.slug}>
                  <span className={`block text-2xl font-extrabold ${s.yearsLeft === 0 ? "text-[#ffb09c]" : ""}`}>{s.due}</span>
                  <span className="mt-0.5 block font-semibold">{s.name}</span>
                  <span className="block text-on-panel-muted">{formatMoney(s.cost)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[0.95rem] text-on-panel-muted">
              Badges show years left. Example {building.units}-unit building: reserve{" "}
              <strong className="text-white">{formatMoney(building.perUnit)} per unit, a month</strong>
              {building.neededNow > 0 && `, plus ${formatMoney(building.neededNow)} needed in ${building.year}`}.
            </p>
          </div>
        </section>

        {/* Problem */}
        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-22">
          <h2 className={`max-w-3xl ${h2}`}>
            The big expenses are predictable. Most owners just aren&apos;t tracking them.
          </h2>
          <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {PROBLEMS.map((p) => (
              <div key={p.title} className="border-t-4 border-ink pt-4">
                <h3 className={h3}>{p.title}</h3>
                <p className="mt-2 text-muted">{p.body}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="bg-tint">
          <p className="mx-auto w-full max-w-6xl px-4 py-12 text-xl leading-relaxed font-medium text-pretty sm:px-6 sm:text-[1.6rem] sm:leading-[1.42] lg:py-15">
            <span className="block max-w-[980px]">
              Still reserving a flat 5–10% of rent? That rule ignores how old your roof, boiler and water heaters
              actually are. CapexClock builds your reserve from your building&apos;s real components and install years,
              so you can see whether your number is too low before a big bill proves it.
            </span>
          </p>
        </section>

        {/* How it works */}
        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-22">
          <h2 className={h2}>How does CapexClock work?</h2>
          <ol className="mt-9 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <div className="flex h-44 flex-col justify-center rounded-md bg-tint p-5">
                  <StepPicture step={i} building={building} />
                </div>
                <h3 className={`mt-4 ${h3}`}>
                  {i + 1}. {s.title}
                </h3>
                <p className="mt-1.5 text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-13 grid gap-x-12 gap-y-4 border-t border-line pt-8 lg:grid-cols-[1fr_2.1fr]">
            <h3 className={h3}>Where do the numbers come from?</h3>
            <div>
              <p className="text-muted">
                Each component starts with a typical lifespan range, and the forecast uses the middle of it until you
                change it for your building. The calculator works out your reserve only from the replacement costs you enter, in
                today&apos;s dollars with no inflation: the smallest monthly amount that has enough saved for each
                replacement by the year it&apos;s due. The typical cost ranges we show for comparison come from published
                cost guides, named on each{" "}
                <Link href="/lifespan" className={textLink}>
                  component&apos;s lifespan page
                </Link>
                .
              </p>
              <div className="mt-7">
                <CtaButton />
              </div>
            </div>
          </div>
        </section>

        {/* Free tools */}
        <section className="bg-tint">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-22">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
              <h2 className={h2}>What can I use for free?</h2>
              <p className="text-lg text-muted">No signup needed.</p>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-[1.35fr_1fr_1fr]">
              {TOOLS.map((t, i) => (
                <Link
                  key={t.href}
                  href={t.href}
                  className={`group flex flex-col justify-between gap-7 rounded-md p-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) focus-visible:ring-offset-2 focus-visible:ring-offset-tint ${i === 0 ? "bg-panel text-white" : "bg-card text-ink"}`}
                >
                  <div>
                    <h3 className="text-[1.4rem] leading-tight font-bold underline-offset-4 group-hover:underline">{t.title}</h3>
                    <p className={`mt-2.5 ${i === 0 ? "text-on-panel-muted" : "text-muted"}`}>{t.body}</p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center self-end rounded-full bg-accent text-on-accent transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  >
                    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M3 10H16M10.5 4.5 16 10 10.5 15.5" />
                    </svg>
                  </span>
                </Link>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-muted">
              Popular:
              {POPULAR_LIFESPANS.map((l) => (
                <Link key={l.slug} href={`/lifespan/${l.slug}`} className={textLink}>
                  How long does a {l.label} last?
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Signup */}
        <section id="signup" className="bg-brick">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-x-16 gap-y-9 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-22">
            <div className="text-white">
              <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-[2.6rem] sm:leading-[1.08]">
                Using the calculator? Get reminders before something&apos;s due
              </h2>
              <p className="mt-5 max-w-lg text-lg text-[#ffe9e2]">
                The calculator is free to use today. We&apos;re deciding what to build next, like replacement
                reminders and a condition report for lenders and buyers. Join the list to hear first. Your
                answers help us build the right thing first.
              </p>
            </div>
            <div className="rounded-md bg-card p-5 text-base sm:p-8">
              <SignupForm />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto grid w-full max-w-6xl gap-x-12 gap-y-7 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_2.1fr] lg:py-22">
          <h2 className={h2}>Frequently asked questions</h2>
          <div>
            <dl className="divide-y divide-line border-y border-line">
              {FAQ.map(({ q, a }) => (
                <div key={q} className="py-4.5">
                  <dt className="text-lg font-bold text-ink">{q}</dt>
                  <dd className="mt-1.5 text-muted">{a}</dd>
                </div>
              ))}
            </dl>
            <PageByline updated={PAGE_UPDATED["/"]} className="mt-8" />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
