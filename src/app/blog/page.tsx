import type { Metadata } from "next";
import Link from "next/link";
import PlanEveryReplacement from "@/components/lifespan/PlanEveryReplacement";
import PageBand, { pageLead, pageTitle } from "@/components/PageBand";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { formatPostDate, livePosts } from "@/lib/blog";
import { pageMetadata } from "@/lib/metadata";

// Hourly, so a post dated in the future (already deployed, see src/lib/blog.ts) appears on its date.
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "CapEx Blog for Small Rental Owners",
  description:
    "Plain-English guides to capital expenditures, replacement reserves and component lifespans for owners of 1 to 50 rental units.",
  path: "/blog",
});

export default function BlogIndex() {
  const posts = livePosts();
  return (
    <>
      <SiteHeader flush />
      <main id="main" className="flex-1">
        <PageBand>
          <h1 className={pageTitle}>CapEx blog</h1>
          <p className={pageLead}>
            Plain-English guides to planning for roofs, HVAC, water heaters and the other big replacements in a small rental
            portfolio.
          </p>
        </PageBand>
        <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-2 sm:px-6">
          {posts.length === 0 ? (
            <p className="mt-10 text-muted">The first post is on its way.</p>
          ) : (
            <ul className="mt-10 grid gap-5 md:grid-cols-2">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/blog/${p.slug}`}
                    className="block h-full rounded-lg border border-line bg-card p-5 hover:border-accent"
                  >
                    <span className="block text-xl font-bold text-balance text-ink">{p.title}</span>
                    <span className="mt-1 block text-muted">{p.description}</span>
                    <time dateTime={p.date} className="mt-2 block text-sm text-muted">
                      {formatPostDate(p.date)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <PlanEveryReplacement className="mt-12" />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
