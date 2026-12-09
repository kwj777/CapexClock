"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { countsThisBrowser, initAnalytics } from "@/lib/analytics";
import { noteUse, pageUse, startUses } from "@/lib/uses";

export default function Analytics() {
  const pathname = usePathname();

  // GoSocially's daily counts of what's used (src/lib/uses.ts): opening one of the tools.
  useEffect(() => {
    if (!countsThisBrowser()) return;
    const use = pageUse(pathname);
    if (!use) return;
    noteUse("open");
    noteUse(use);
  }, [pathname]);

  useEffect(() => (countsThisBrowser() ? startUses() : undefined), []);

  useEffect(() => {
    // ?count-me= is saved right away; only PostHog itself waits for a quiet moment.
    countsThisBrowser();
    const start = () => void initAnalytics();
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 2000);
    return () => clearTimeout(id);
  }, []);
  return null;
}
