import Link from "next/link";
import { presaleLinksFromEnv } from "@/lib/paid-ideas";
import { supabaseEnv } from "@/lib/supabase/env";
import { CONTACT_EMAIL } from "@/lib/site";
import AccountLink from "./AccountLink";
import CountMeNote from "./CountMeNote";

// Stripe's customer portal, where founding members cancel. Baked in at build time.
const PORTAL = presaleLinksFromEnv().portal;

const navLink =
  "whitespace-nowrap text-[0.95rem] font-semibold text-on-ground underline-offset-4 hover:underline";

const TOOLS = [
  { href: "/capex-calculator", label: "CapEx calculator", short: "Calculator" },
  { href: "/reserve-calculator", label: "Reserve calculator", short: "Reserve calculator" },
  { href: "/lifespan", label: "Lifespans", short: "Lifespans" },
];

/** flush: the page starts with a section in the header's own color, so no gap goes between them. */
export function SiteHeader({ flush = false }: { flush?: boolean }) {
  const tools = (short: boolean) =>
    TOOLS.map((t) => (
      <Link key={t.href} href={t.href} className={navLink}>
        {short ? t.short : t.label}
      </Link>
    ));
  return (
    <header className={`focus-inherit bg-ground text-on-ground ${flush ? "" : "mb-6"}`}>
      <div className="mx-auto w-full max-w-6xl px-4 pb-4 pt-5 sm:px-6 md:pb-5">
        {/* Wraps instead of pushing "Sign in" off screen at large text sizes. */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <ClockMark className="h-7 w-7 text-on-ground [--mark-arc:#fff] dark:[--mark-arc:#f7b32b]" />
            CapexClock
          </Link>
          <nav aria-label="Free tools" className="hidden items-center gap-5 md:flex">
            {tools(false)}
          </nav>
          <div className="flex items-center gap-4 sm:gap-5">
            <Link href="/pricing" className={navLink}>
              Pricing
            </Link>
            {/* Below lg the landing page's own signup section covers this. */}
            <Link href="/#signup" className={`${navLink} hidden lg:inline`}>
              Early access
            </Link>
            {supabaseEnv() && <AccountLink className={navLink} />}
          </div>
        </div>
        {/* Phones and tablets get the tools on their own row so nothing is squeezed. */}
        <nav aria-label="Free tools" className="mt-3 flex flex-wrap gap-x-4 gap-y-2 md:hidden">
          {tools(true)}
        </nav>
      </div>
    </header>
  );
}

const footerLink = "underline-offset-4 hover:underline";
const footerList = "flex flex-col gap-y-1 *:py-1";

export function SiteFooter() {
  return (
    <footer className="focus-inherit bg-panel text-[0.95rem] text-on-panel-muted">
      <div className="mx-auto grid w-full max-w-6xl gap-x-10 gap-y-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.5fr_1fr_1fr_auto]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight text-white">
            <ClockMark className="h-7 w-7" />
            CapexClock
          </Link>
          <p className="mt-3">
            © {new Date().getFullYear()} CapexClock, by{" "}
            <a href="https://lunarwebstudio.com/" className="underline underline-offset-4 hover:text-white">
              Lunar Web Studio
            </a>{" "}
            LLC
          </p>
          <CountMeNote />
        </div>
        {/* Links are padded so each tap target is more than its line of text. */}
        <nav className={footerList} aria-label="Tools">
          <Link href="/capex-calculator" className={footerLink}>
            CapEx calculator
          </Link>
          <Link href="/reserve-calculator" className={footerLink}>
            Reserve calculator
          </Link>
          <Link href="/lifespan" className={footerLink}>
            Component lifespans
          </Link>
          <Link href="/capex-spreadsheet-template" className={footerLink}>
            CapEx spreadsheet template
          </Link>
        </nav>
        <nav className={footerList} aria-label="More about CapexClock">
          <Link href="/blog" className={footerLink}>
            Blog
          </Link>
          <Link href="/capexclock-vs-spreadsheet" className={footerLink}>
            CapexClock vs a spreadsheet
          </Link>
          <Link href="/about" className={footerLink}>
            About
          </Link>
          <Link href="/pricing" className={footerLink}>
            Pricing
          </Link>
        </nav>
        <div className={footerList}>
          <Link href="/terms" className={footerLink}>
            Terms
          </Link>
          <Link href="/privacy" className={footerLink}>
            Privacy
          </Link>
          {PORTAL && (
            <a href={PORTAL} className={footerLink}>
              Manage or cancel membership
            </a>
          )}
          <a href={`mailto:${CONTACT_EMAIL}`} className={footerLink}>
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </footer>
  );
}

/** The logo. The ring is amber unless --mark-arc says otherwise (white on the amber header). */
export function ClockMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth="3.6" />
      <path d="M16 3A13 13 0 1 1 3 16" fill="none" stroke="var(--mark-arc, #f7b32b)" strokeWidth="3.6" strokeLinecap="round" />
      <path d={DOLLAR} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

const DOLLAR =
  "M19.6 12.2C19 10.9 17.7 10.3 16 10.3C13.9 10.3 12.5 11.4 12.5 12.9C12.5 16.6 19.7 15.1 19.7 19.1C19.7 20.7 18.2 21.8 16 21.8C14.1 21.8 12.8 21.1 12.2 19.8M16 8.2V23.8";
