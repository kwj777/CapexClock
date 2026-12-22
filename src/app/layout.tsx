import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import Analytics from "@/components/Analytics";
import RememberCameFrom from "@/components/RememberCameFrom";
import { SHARED_OPEN_GRAPH, SHARED_TWITTER } from "@/lib/metadata";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

// "optional" keeps the fallback font on slow first loads instead of swapping
// late, which would push back Largest Contentful Paint.
const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  display: "optional",
});

// Defaults for every page. Titles, descriptions and URLs stay out of the share
// cards here: a page without its own openGraph gets them from its own title and
// description, never the home page's. Public pages set theirs with pageMetadata.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: SHARED_OPEN_GRAPH,
  twitter: SHARED_TWITTER,
};

// Static pages are rebuilt once a day, so the home page chart's years and the
// footer's © year move on with the calendar instead of waiting for a deploy.
export const revalidate = 86400;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7b32b" },
    { media: "(prefers-color-scheme: dark)", color: "#1d2850" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${schibsted.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {/* Above the page until a keyboard user tabs to it; every page's main area has id="main". */}
        <a
          href="#main"
          className="fixed top-3 left-3 z-50 -translate-y-[300%] rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg ring-2 ring-(--focus-ring) focus:translate-y-0 focus:outline-none dark:bg-slate-900 dark:text-white"
        >
          Skip to content
        </a>
        {children}
        <Analytics />
        <RememberCameFrom />
      </body>
    </html>
  );
}
