import type { MetadataRoute } from "next";
import { livePosts } from "@/lib/blog";
import { getLibrary } from "@/lib/library/source";
import { PAGE_UPDATED, type DatedPage } from "@/lib/page-info";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const library = await getLibrary();
  const posts = livePosts();
  // Each page's lastModified is the date it shows as "Last updated" (src/lib/page-info.ts).
  type Frequency = MetadataRoute.Sitemap[number]["changeFrequency"];
  const page = (path: Exclude<DatedPage, "/lifespan/*">, changeFrequency: Frequency, priority: number) => ({
    url: `${SITE_URL}${path}`,
    lastModified: PAGE_UPDATED[path],
    changeFrequency,
    priority,
  });
  return [
    page("/", "weekly", 1),
    page("/capex-calculator", "weekly", 0.9),
    page("/capex-spreadsheet-template", "monthly", 0.8),
    page("/reserve-calculator", "monthly", 0.8),
    page("/lifespan", "monthly", 0.7),
    page("/capexclock-vs-spreadsheet", "monthly", 0.6),
    page("/pricing", "monthly", 0.5),
    page("/about", "monthly", 0.4),
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    ...library.map((c) => ({
      url: `${SITE_URL}/lifespan/${c.slug}`,
      lastModified: PAGE_UPDATED["/lifespan/*"],
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.6, ...(posts[0] && { lastModified: posts[0].date }) },
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updated ?? p.date, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
