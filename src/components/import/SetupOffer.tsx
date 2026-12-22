"use client";

import Link from "next/link";
import { useState } from "react";
import { track } from "@/lib/analytics";
import { CONTACT_EMAIL } from "@/lib/site";
import { SETUP_OFFER, setupOfferHref, type SetupOfferWhere } from "@/lib/setup-offer";

/** The done-for-you import offer, next to the import. */
export default function SetupOffer({ where, id, className = "" }: { where: SetupOfferWhere; id?: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  // For a computer with no mail app, where the link does nothing: the address to paste.
  async function copy() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
    } catch {
      // Copying blocked: the address is still on screen.
    }
  }

  return (
    <aside
      id={id}
      aria-label="We can set up your buildings"
      className={`rounded-lg border border-line bg-tint p-4 text-sm text-ink ${className}`}
    >
      <p className="font-semibold text-ink">{SETUP_OFFER.heading}</p>
      <p className="mt-1">
        {SETUP_OFFER.before}{" "}
        <a
          href={setupOfferHref(CONTACT_EMAIL)}
          // Opens the mail app and the page stays. The event goes at once: a phone
          // pauses the page while the mail app is open, which would hold it.
          onClick={() => void track("setup_offer_clicked", { where }, { sendNow: true })}
          className="font-medium text-warn underline underline-offset-2"
        >
          {CONTACT_EMAIL}
        </a>{" "}
        {SETUP_OFFER.after} {SETUP_OFFER.reply} We delete your file within 30 days of sending it back (see our{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
          privacy page
        </Link>
        ).
      </p>
      <p className="mt-2">
        <button
          type="button"
          onClick={() => void copy()}
          className="font-medium text-warn underline underline-offset-2"
        >
          Copy the address
        </button>
        <span role="status" className="ml-2 text-muted">
          {copied ? "Copied." : ""}
        </span>
      </p>
    </aside>
  );
}
