import type { Metadata } from "next";
import Link from "next/link";
import PageBand, { pageLead, pageTitle, readingColumn } from "@/components/PageBand";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Page not found | CapexClock",
};

const link = "text-ink underline underline-offset-2 hover:decoration-2";

// Mistyped or old links, and anything that calls notFound() outside /app.
export default function NotFound() {
  return (
    <>
      <SiteHeader flush />
      <main id="main" className="flex-1">
        <PageBand>
          <h1 className={pageTitle}>
            We couldn&apos;t find that page
          </h1>
          <p className={pageLead}>
            The link may be mistyped, or the page may have moved.
          </p>
        </PageBand>
        <div className={readingColumn}>
          <Link
            href="/capex-calculator"
            className="mt-8 inline-block rounded-md bg-accent px-5 py-3 font-bold text-on-accent hover:bg-accent-hover"
          >
            Try the free calculator
          </Link>
          <p className="mt-6 text-muted">
            Or see{" "}
            <Link href="/lifespan" className={link}>
              how long roofs, HVAC and water heaters last
            </Link>
            , or go to the{" "}
            <Link href="/" className={link}>
              home page
            </Link>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
