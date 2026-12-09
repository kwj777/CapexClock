import type { CameFromField } from "./came-from";
import type { UseNote } from "./uses";

/**
 * Tells GoSocially (the marketing tool at gosocially.netlify.app) about each
 * new CapexClock account, so its Reports page counts CapexClock signups by
 * week and by where they came from. Called from src/app/app/report-signup.ts.
 *
 * Setting (Netlify environment variable, server-only): GOSOCIALLY_SIGNUP_KEY,
 * CapexClock's signup key from GoSocially (Apps > CapexClock brief >
 * Signups). Without it nothing is sent.
 *
 * Only the account's random id, when it was made and the link tags are sent,
 * never an email address. A browser marked ?count-me=off (Kevin's own, see
 * count-me.ts) sends its account as a test, which GoSocially doesn't count.
 */

export const SIGNUP_URL = "https://gosocially.netlify.app/.netlify/functions/signup";
export const ACTIVE_URL = "https://gosocially.netlify.app/.netlify/functions/active";
export const USES_URL = "https://gosocially.netlify.app/.netlify/functions/uses";

/** Accounts first signed in longer ago than this get no link tags: today's visit didn't bring them. */
export const SOURCE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export type AccountSignup = {
  userId: string;
  /** When the account first signed in (email confirmed), else when it was made. */
  firstSignInAt: string;
  cameFrom?: Partial<Record<CameFromField, string>>;
  tester?: boolean;
};

/** What's sent to GoSocially for one account. */
export function signupBody(signup: AccountSignup, now = Date.now()): Record<string, unknown> {
  if (signup.tester) return { id: signup.userId, tester: true };
  const at = Date.parse(signup.firstSignInAt);
  const recent = Number.isFinite(at) && now - at < SOURCE_WINDOW_MS;
  return {
    id: signup.userId,
    ...(Number.isFinite(at) ? { occurred_at: new Date(at).toISOString() } : {}),
    ...(recent ? (signup.cameFrom ?? {}) : {}),
  };
}

/** Sends one account. Never throws; false when nothing reached GoSocially. */
export async function reportSignup(signup: AccountSignup, key = process.env.GOSOCIALLY_SIGNUP_KEY?.trim()): Promise<boolean> {
  if (!key) return false;
  try {
    const response = await fetch(SIGNUP_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(signupBody(signup)),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!response.ok) console.error(`[gosocially] Couldn't report a new account: HTTP ${response.status}`);
    return response.ok;
  } catch (problem) {
    console.error(`[gosocially] Couldn't report a new account: ${problem instanceof Error ? problem.name : "error"}`);
    return false;
  }
}

/** What's sent to GoSocially when a signed-in owner opens the app. */
export function activeBody(userId: string, tester = false): Record<string, unknown> {
  return tester ? { id: userId, tester: true } : { id: userId };
}

/**
 * Tells GoSocially a signed-in owner used CapexClock today, for its 30-day,
 * weekly and monthly active-users report. Sent at most once a day per browser
 * (TrackWelcome). Only the account's random id; GoSocially keeps a scrambled
 * copy. Never throws; false when nothing reached GoSocially.
 */
export async function reportActive(userId: string, tester = false, key = process.env.GOSOCIALLY_SIGNUP_KEY?.trim()): Promise<boolean> {
  if (!key || !userId) return false;
  try {
    const response = await fetch(ACTIVE_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(activeBody(userId, tester)),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!response.ok) console.error(`[gosocially] Couldn't report an active owner: HTTP ${response.status}`);
    return response.ok;
  } catch (problem) {
    console.error(`[gosocially] Couldn't report an active owner: ${problem instanceof Error ? problem.name : "error"}`);
    return false;
  }
}

/** What's sent to GoSocially for one browser's usage notes (uses.ts): the uses and their days, nothing else. */
export function usesBody(notes: UseNote[]): { uses: (UseNote & { platform: "web" })[] } {
  return { uses: notes.map((note) => ({ day: note.day, event: note.event, detail: note.detail, platform: "web" })) };
}

/**
 * Tells GoSocially which parts of CapexClock a browser used (uses.ts), for its
 * Reports > App usage. Only the use names and days are sent: no id, email or
 * anything typed. "sent" when GoSocially has them (or they're not to be sent:
 * no key, or GoSocially turned them down, which sending again wouldn't
 * change), "later" when it couldn't take them yet. Never throws.
 */
export async function reportUses(notes: UseNote[], key = process.env.GOSOCIALLY_SIGNUP_KEY?.trim()): Promise<"sent" | "later"> {
  if (!notes.length || !key) return "sent";
  try {
    const response = await fetch(USES_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(usesBody(notes)),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (response.ok) return "sent";
    console.error(`[gosocially] Couldn't report usage notes: HTTP ${response.status}`);
    return response.status === 400 ? "sent" : "later";
  } catch (problem) {
    console.error(`[gosocially] Couldn't report usage notes: ${problem instanceof Error ? problem.name : "error"}`);
    return "later";
  }
}
