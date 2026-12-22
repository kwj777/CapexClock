import { CONTACT_EMAIL, LEGAL_NAME, SITE_URL } from "@/lib/site";

/**
 * When each public page's words last changed, as YYYY-MM-DD. The page shows it as "Last updated"
 * and gives the same date to search engines and AI assistants as dateModified, so the two always
 * agree. Bump a page's date whenever you change what it says; src/lib/__tests__/page-info.test.ts
 * fails if a page's file has a commit newer than its date. /lifespan/* covers every component page
 * (the template and the notes in src/verticals/landlord/library/content.ts). /terms and /privacy
 * keep their own "Last updated" lines.
 */
export const PAGE_UPDATED = {
  "/": "2026-12-22",
  "/capex-calculator": "2026-12-22",
  "/reserve-calculator": "2026-12-22",
  "/capex-spreadsheet-template": "2026-12-22",
  "/lifespan": "2026-12-22",
  "/lifespan/*": "2026-12-22",
  "/pricing": "2026-12-22",
  "/about": "2026-12-22",
  "/capexclock-vs-spreadsheet": "2026-12-22",
} as const satisfies Record<string, string>;

export type DatedPage = keyof typeof PAGE_UPDATED;

/**
 * The person behind CapexClock, as named on the about page and in every byline: "By Kevin, Lunar
 * Web Studio", the format Kevin chose for all his sites (December 2026). Only what Kevin says
 * publicly on lunarwebstudio.com/about: Kevin's first name, the studio and its about page.
 */
export const AUTHOR = {
  name: "Kevin",
  role: "who builds and runs CapexClock",
  aboutPath: "/about",
  studio: { name: LEGAL_NAME, url: "https://lunarwebstudio.com/" },
  byline: "Lunar Web Studio",
  studioAboutUrl: "https://lunarwebstudio.com/about",
} as const;

// The same @id Lunar Web Studio's own pages give Kevin, so assistants see one person across sites.
export const AUTHOR_JSON_LD = {
  "@type": "Person",
  "@id": "https://lunarwebstudio.com/about#kevin",
  name: AUTHOR.name,
  url: `${SITE_URL}${AUTHOR.aboutPath}`,
  description: "Builds and runs CapexClock.",
  worksFor: { "@type": "Organization", name: AUTHOR.studio.name, url: AUTHOR.studio.url },
  sameAs: [AUTHOR.studioAboutUrl],
} as const;

export const PUBLISHER_JSON_LD = {
  "@type": "Organization",
  name: "CapexClock",
  url: `${SITE_URL}/`,
  email: CONTACT_EMAIL,
  parentOrganization: { "@type": "Organization", name: AUTHOR.studio.name, url: AUTHOR.studio.url },
} as const;

/** "December 21, 2026" from "2026-12-21", read as a calendar day so no time zone moves it. */
export function formatDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" });
}

/** WebPage data for one public page: its URL, author, publisher and the same date the page shows. */
export function webPageJsonLd({
  page,
  path = page,
  name,
  description,
  type = "WebPage",
}: {
  page: DatedPage;
  path?: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage";
}) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url: `${SITE_URL}${path === "/" ? "/" : path}`,
    dateModified: PAGE_UPDATED[page],
    author: AUTHOR_JSON_LD,
    publisher: PUBLISHER_JSON_LD,
  };
}

/** A list of questions and answers as FAQPage data, matching the text shown on the page. */
export function faqJsonLd(faq: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

/** JSON-LD as a string that is safe inside a <script> element. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
