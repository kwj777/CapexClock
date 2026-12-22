import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SignOutButton from "@/components/account/SignOutButton";
import TrackWelcome from "@/components/account/TrackWelcome";
import { ClockMark, SiteFooter } from "@/components/SiteChrome";
import { supabaseEnv } from "@/lib/supabase/env";
import { getAccount } from "./account";

export const metadata: Metadata = {
  title: "My properties | CapexClock",
  robots: { index: false },
};

// Padded to a comfortable tap size; nowrap so "My properties" never splits over two lines.
const navLink =
  "whitespace-nowrap py-2 text-sm font-semibold text-on-ground underline-offset-4 hover:underline";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  // Accounts aren't set up on this deployment.
  if (!supabaseEnv()) notFound();
  const { id: userId, email } = await getAccount();

  return (
    <>
      <header className="focus-inherit bg-ground text-on-ground">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5 sm:px-6">
          <nav className="flex flex-wrap items-center gap-x-5">
            <Link href="/app" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
              <ClockMark className="h-6 w-6 [--mark-arc:#fff] dark:[--mark-arc:#f7b32b]" />
              CapexClock
            </Link>
            {/* Phones go there with the logo, which keeps the header to one row. */}
            <Link href="/app" className={`${navLink} hidden sm:inline`}>
              My properties
            </Link>
            <Link href="/capex-calculator" className={navLink}>
              Calculator
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            {email && <span className="hidden text-sm text-on-ground-muted sm:inline">{email}</span>}
            <SignOutButton className={navLink} />
          </div>
        </div>
      </header>
      <Suspense>
        <TrackWelcome userId={userId} />
      </Suspense>
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
