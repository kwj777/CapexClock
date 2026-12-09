/**
 * Usage notes: which parts of CapexClock people use, as anonymous daily counts
 * for GoSocially's Reports > App usage (Kevin's marketing tool).
 *
 * Every event the site already tracks (track() in analytics.ts, such as
 * calculator_started or pdf_exported) is also noted here, at most once a day
 * per browser, and so is opening one of the tools (the calculators, the
 * lifespan pages, the spreadsheet template, the app). Notes wait in local
 * storage and go to /api/uses (src/app/api/uses/route.ts, which adds the
 * signup key and passes them on) about 15 seconds after the first new one,
 * and as a beacon when the page is hidden, so a short visit is counted too.
 *
 * Nothing in a note says who used it: no id, no email, no property, nothing
 * anyone typed. Names are lower case letters, digits and _ (details also -),
 * so nothing else fits in one. A browser that isn't counted (?count-me=off,
 * or the Global Privacy Control signal) makes no notes.
 */

export type UseNote = { day: string; event: string; detail: string };

export const USE_NAME = /^[a-z][a-z0-9_]{0,39}$/;
export const USE_DETAIL = /^[a-z0-9_-]{0,60}$/;
/** GoSocially takes up to 100 notes at a time. */
export const NOTES_MAX = 100;
/** GoSocially takes notes up to 3 days late, by its own date; 2 by the browser's is safe everywhere. */
const KEPT_DAYS = 2;
const SEND_AFTER_MS = 15_000;
export const USES_PATH = "/api/uses";
export const NOTED_KEY = "capexclock:uses-noted";
export const WAITING_KEY = "capexclock:uses-waiting";

/** A real calendar day, YYYY-MM-DD ("2026-11-31" isn't one). */
export function isDay(day: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const ms = Date.parse(`${day}T00:00:00Z`);
  return !Number.isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === day;
}

const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** The notes worth passing on from what a browser sent: the right shape, each once, at most 100. */
export function cleanNotes(input: unknown): UseNote[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const notes: UseNote[] = [];
  for (const item of input) {
    if (notes.length >= NOTES_MAX) break;
    if (typeof item !== "object" || item === null) continue;
    const { day, event, detail = "" } = item as Record<string, unknown>;
    if (typeof day !== "string" || !isDay(day)) continue;
    if (typeof event !== "string" || !USE_NAME.test(event)) continue;
    if (typeof detail !== "string" || !USE_DETAIL.test(detail)) continue;
    const key = `${day}|${event}|${detail}`;
    if (seen.has(key)) continue;
    seen.add(key);
    notes.push({ day, event, detail });
  }
  return notes;
}

// The tools, by the start of their address. Anything else (the home page, the
// blog, pricing) is reading about CapexClock, not using it.
const TOOLS: [path: string, use: string][] = [
  ["/capex-calculator", "capex_calculator_page"],
  ["/reserve-calculator", "reserve_calculator_page"],
  ["/lifespan", "lifespan_page"],
  ["/capex-spreadsheet-template", "spreadsheet_template_page"],
  ["/app", "app_page"],
];

/** The use opening a page counts as, or null for a page that isn't one of the tools. */
export function pageUse(pathname: string): string | null {
  const found = TOOLS.find(([path]) => pathname === path || pathname.startsWith(`${path}/`));
  return found ? found[1] : null;
}

// Which of an event's properties says more about it, in this order. Only
// fixed labels from the code fit (a source, a file format, a system's slug).
const DETAIL_PROPERTIES = ["source", "format", "component"];

/** The detail for a tracked event: its source, format or system, when it has one that fits. */
export function detailOf(properties?: Record<string, string | number | boolean>): string {
  for (const name of DETAIL_PROPERTIES) {
    const value = properties?.[name];
    if (typeof value === "string" && value && USE_DETAIL.test(value)) return value;
  }
  return "";
}

// ---- The browser's side.

type Store = Pick<Storage, "getItem" | "setItem">;

function read(store: Store, key: string): unknown {
  try {
    return JSON.parse(store.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

/** The notes waiting to be sent, leaving out any too old for GoSocially to take. */
export function waitingNotes(store: Store, today: string): UseNote[] {
  const earliest = addDays(today, -KEPT_DAYS);
  return cleanNotes(read(store, WAITING_KEY)).filter((note) => note.day >= earliest && note.day <= addDays(today, 1));
}

/** Notes a use for today unless it was noted already. True when it's new. Throws when storage is blocked. */
export function addNote(store: Store, today: string, event: string, detail = ""): boolean {
  if (!USE_NAME.test(event) || !USE_DETAIL.test(detail)) return false;
  const noted = read(store, NOTED_KEY) as { day?: unknown; uses?: unknown } | null;
  const uses = noted?.day === today && Array.isArray(noted.uses) ? noted.uses.filter((u): u is string => typeof u === "string") : [];
  const key = `${event}|${detail}`;
  if (uses.includes(key)) return false;
  store.setItem(NOTED_KEY, JSON.stringify({ day: today, uses: [...uses, key] }));
  store.setItem(WAITING_KEY, JSON.stringify([...waitingNotes(store, today), { day: today, event, detail }].slice(-NOTES_MAX)));
  return true;
}

/** Takes notes that went out of the waiting list (new ones may have joined it meanwhile). */
export function markSent(store: Store, today: string, sent: UseNote[]): void {
  const gone = new Set(sent.map((n) => `${n.day}|${n.event}|${n.detail}`));
  store.setItem(WAITING_KEY, JSON.stringify(waitingNotes(store, today).filter((n) => !gone.has(`${n.day}|${n.event}|${n.detail}`))));
}

/** Today on this device, YYYY-MM-DD. */
function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

let timer: ReturnType<typeof setTimeout> | null = null;
let sending = false;

/** Sends the waiting notes and forgets them once the site has them. True when nothing is left waiting. */
export async function sendNotes(store: Store = window.localStorage, send: typeof fetch = fetch): Promise<boolean> {
  if (timer) clearTimeout(timer);
  timer = null;
  if (sending) return false;
  const day = today();
  let notes: UseNote[];
  try {
    notes = waitingNotes(store, day);
  } catch {
    return false;
  }
  if (!notes.length) return true;
  sending = true;
  try {
    const response = await send(USES_PATH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ uses: notes }),
    });
    if (!response.ok) return false;
    markSent(store, day, notes);
    return true;
  } catch {
    // They stay waiting for next time.
    return false;
  } finally {
    sending = false;
  }
}

/**
 * When the page is hidden (often the end of a visit): hands the waiting notes
 * to the browser as a beacon, which it delivers even as the page closes, and
 * forgets them, since no answer comes back to say they arrived.
 */
export function beaconNotes(store: Store = window.localStorage, beacon = (url: string, body: Blob) => navigator.sendBeacon(url, body)): boolean {
  try {
    const day = today();
    const notes = waitingNotes(store, day);
    if (!notes.length) return false;
    if (!beacon(USES_PATH, new Blob([JSON.stringify({ uses: notes })], { type: "application/json" }))) return false;
    markSent(store, day, notes);
    if (timer) clearTimeout(timer);
    timer = null;
    return true;
  } catch {
    return false;
  }
}

/** Notes a use for today (once a day per browser) and sends it soon. Never throws. */
export function noteUse(event: string, detail = ""): void {
  if (typeof window === "undefined") return;
  try {
    if (!addNote(window.localStorage, today(), event, detail)) return;
  } catch {
    // Storage blocked: nothing is counted.
    return;
  }
  timer ??= setTimeout(() => void sendNotes(), SEND_AFTER_MS);
}

/** Sends notes left from a visit that ended before they went, and beacons the rest when the page is hidden. */
export function startUses(): () => void {
  timer ??= setTimeout(() => void sendNotes(), SEND_AFTER_MS);
  const onHide = () => {
    if (document.visibilityState === "hidden") beaconNotes();
  };
  document.addEventListener("visibilitychange", onHide);
  return () => document.removeEventListener("visibilitychange", onHide);
}
