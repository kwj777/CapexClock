import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import posts from "@/lib/blog-posts.json";
import type { BlogPost } from "@/lib/blog";
import { faqJsonLd, formatDay, PAGE_UPDATED, webPageJsonLd, type DatedPage } from "@/lib/page-info";

const root = process.cwd();

/** The files whose words each dated page shows. Change one and the page's date has to move too. */
const FILES: Record<DatedPage, string[]> = {
  "/": ["src/app/page.tsx"],
  "/capex-calculator": ["src/app/capex-calculator/page.tsx"],
  "/reserve-calculator": ["src/app/reserve-calculator/page.tsx"],
  "/capex-spreadsheet-template": ["src/app/capex-spreadsheet-template/page.tsx", "src/app/capex-spreadsheet-template/faq.ts"],
  "/lifespan": ["src/app/lifespan/page.tsx"],
  "/lifespan/*": ["src/app/lifespan/[component]/page.tsx", "src/verticals/landlord/library/content.ts"],
  "/pricing": ["src/app/pricing/page.tsx"],
  "/about": ["src/app/about/page.tsx"],
  "/capexclock-vs-spreadsheet": ["src/app/capexclock-vs-spreadsheet/page.tsx"],
};

/** The date of the last commit that touched the file, or null without a full git history (e.g. a shallow clone). */
function lastCommitDay(file: string): string | null {
  try {
    if (execFileSync("git", ["rev-parse", "--is-shallow-repository"], { cwd: root }).toString().trim() !== "false") return null;
    return execFileSync("git", ["log", "-1", "--format=%cs", "--", file], { cwd: root }).toString().trim() || null;
  } catch {
    return null;
  }
}

const words = (s: string) => s.trim().split(/\s+/).length;

describe("page dates", () => {
  it("has a date for every page it lists, as YYYY-MM-DD", () => {
    expect(Object.keys(FILES).sort()).toEqual(Object.keys(PAGE_UPDATED).sort());
    for (const date of Object.values(PAGE_UPDATED)) expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("shows each page's own date, the one it gives as dateModified", () => {
    for (const [page, files] of Object.entries(FILES)) {
      expect([page, readFileSync(join(root, files[0]), "utf8").includes(`PAGE_UPDATED["${page}"]`)]).toEqual([page, true]);
    }
  });

  it("moves a page's date when its words change (bump it in src/lib/page-info.ts)", () => {
    for (const [page, files] of Object.entries(FILES) as [DatedPage, string[]][]) {
      for (const file of files) {
        const last = lastCommitDay(file);
        if (last) expect([file, last <= PAGE_UPDATED[page]]).toEqual([file, true]);
      }
    }
  });

  it("formats a date as a calendar day, whatever the time zone", () => {
    expect(formatDay("2026-12-21")).toBe("December 21, 2026");
    expect(formatDay("2027-01-01")).toBe("January 1, 2027");
  });
});

describe("structured data", () => {
  it("names the author and publisher, with the page's date", () => {
    const data = webPageJsonLd({ page: "/about", name: "About", description: "d", type: "AboutPage" });
    expect(data).toMatchObject({
      "@type": "AboutPage",
      url: "https://capexclock.com/about",
      dateModified: PAGE_UPDATED["/about"],
      author: { "@type": "Person", name: "Kevin", url: "https://capexclock.com/about" },
      publisher: { "@type": "Organization", name: "CapexClock" },
    });
    expect(webPageJsonLd({ page: "/", name: "Home", description: "d" }).url).toBe("https://capexclock.com/");
  });

  it("turns questions into FAQPage data word for word", () => {
    expect(faqJsonLd([{ q: "Is it free?", a: "Yes." }])).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [{ "@type": "Question", name: "Is it free?", acceptedAnswer: { "@type": "Answer", text: "Yes." } }],
    });
  });
});

describe("blog short answers", () => {
  it("are 40 to 60 words, so an assistant can quote one whole", () => {
    for (const p of posts as BlogPost[]) {
      if (p.answer) expect([p.slug, words(p.answer) >= 40 && words(p.answer) <= 60]).toEqual([p.slug, true]);
    }
  });
});
