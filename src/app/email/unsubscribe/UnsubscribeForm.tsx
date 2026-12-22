"use client";

import Link from "next/link";
import { useActionState } from "react";
import { unsubscribedText, type UnsubscribeKind } from "@/lib/owner-emails/kinds";
import { CONTACT_EMAIL } from "@/lib/site";
import { unsubscribeAction, type UnsubscribeState } from "./actions";

const headingClass = "text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl";
const link = "text-ink underline underline-offset-2 hover:decoration-2";
const button =
  "rounded-md bg-accent px-5 py-2.5 text-base font-bold text-on-accent hover:bg-accent-hover disabled:opacity-60";

/** The question, its buttons, and once done, what was actually turned off. */
export default function UnsubscribeForm({
  token,
  kind,
  heading,
  intro,
}: {
  token: string;
  kind: UnsubscribeKind;
  heading: string;
  intro: string;
}) {
  const [state, action, pending] = useActionState<UnsubscribeState, FormData>(unsubscribeAction, "idle");
  const result = state === "idle" ? null : state.result;

  if (state !== "idle" && state.result === "done") {
    return (
      <>
        <h1 className={headingClass}>You&apos;re unsubscribed</h1>
        <p role="status" className="mt-4 text-lg text-ink">
          {/* Said for the button that was pressed: "Turn off all three" says all three are off. */}
          Done. {unsubscribedText(state.kind ?? kind)} You can turn emails back on any time in{" "}
          <Link href="/app" className={link}>
            My properties
          </Link>
          .
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className={headingClass}>{heading}</h1>
      <p className="mt-4 text-lg text-muted">{intro}</p>
      <form action={action} className="mt-6 flex flex-wrap gap-3">
        <input type="hidden" name="t" value={token} />
        <input type="hidden" name="k" value={kind} />
        <button type="submit" className={button} disabled={pending}>
          {pending ? "Unsubscribing…" : "Unsubscribe"}
        </button>
      </form>
      {kind !== "all" && (
        <form action={action} className="mt-3">
          <input type="hidden" name="t" value={token} />
          <input type="hidden" name="k" value="all" />
          <button
            type="submit"
            disabled={pending}
            className="text-sm text-muted underline underline-offset-2 hover:text-ink"
          >
            Turn off all three emails instead
          </button>
        </form>
      )}
      {result === "not_found" && (
        <p role="alert" className="mt-4 text-sm text-alert">
          This link doesn&apos;t match an account any more. Turn emails off in My properties, or email {CONTACT_EMAIL}.
        </p>
      )}
      {result === "error" && (
        <p role="alert" className="mt-4 text-sm text-alert">
          That didn&apos;t go through. Please try again, or email {CONTACT_EMAIL} and we&apos;ll turn it off.
        </p>
      )}
    </>
  );
}
