import { describe, expect, it, jest } from "@jest/globals";
import { addNote, cleanNotes, detailOf, isDay, pageUse, putBack, sendNotes, takeWaiting, waitingNotes, WAITING_KEY } from "../uses";

/** A stand-in for the browser's local storage. */
function memoryStore(start: Record<string, string> = {}) {
  const data = new Map(Object.entries(start));
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), data };
}

/** Today on this device, as uses.ts works it out. */
function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

describe("cleanNotes", () => {
  it("keeps notes of the right shape, each once, up to 100", () => {
    expect(
      cleanNotes([
        { day: "2026-12-09", event: "open" },
        { day: "2026-12-09", event: "open", detail: "" },
        { day: "2026-12-09", event: "import_started", detail: "csv" },
        { day: "2026-11-31", event: "open" },
        { day: "2026-12-09", event: "Open" },
        { day: "2026-12-09", event: "property_saved", detail: "12 Elm St" },
        null,
      ]),
    ).toEqual([
      { day: "2026-12-09", event: "open", detail: "" },
      { day: "2026-12-09", event: "import_started", detail: "csv" },
    ]);
    expect(cleanNotes(Array.from({ length: 150 }, (_, i) => ({ day: "2026-12-09", event: `use_${i}` })))).toHaveLength(100);
    expect(isDay("2026-02-29")).toBe(false);
  });
});

describe("pageUse", () => {
  it("counts the tools, not the pages about CapexClock", () => {
    expect(pageUse("/capex-calculator")).toBe("capex_calculator_page");
    expect(pageUse("/lifespan/water-heater")).toBe("lifespan_page");
    expect(pageUse("/app/properties/new")).toBe("app_page");
    expect(pageUse("/")).toBeNull();
    expect(pageUse("/blog/capex-reserves")).toBeNull();
    expect(pageUse("/pricing")).toBeNull();
  });
});

describe("detailOf", () => {
  it("takes a source, format or system that fits, and nothing else", () => {
    expect(detailOf({ source: "rentredi", where: "portfolio" })).toBe("rentredi");
    expect(detailOf({ where: "calculator", file: "template", format: "xlsx" })).toBe("xlsx");
    expect(detailOf({ component: "water-heater" })).toBe("water-heater");
    expect(detailOf({ components: "5" })).toBe("");
    expect(detailOf({ source: "Someone's Spreadsheet.xlsx" })).toBe("");
    expect(detailOf()).toBe("");
  });
});

describe("the notes on this browser", () => {
  it("notes each use once a day and keeps it waiting until it's sent", () => {
    const store = memoryStore();
    expect(addNote(store, "2026-12-09", "open")).toBe(true);
    expect(addNote(store, "2026-12-09", "open")).toBe(false);
    expect(addNote(store, "2026-12-09", "pdf_exported")).toBe(true);
    expect(addNote(store, "2026-12-09", "Typed text")).toBe(false);
    const sending = takeWaiting(store, "2026-12-09");
    expect(sending.map((n) => n.event)).toEqual(["open", "pdf_exported"]);
    expect(waitingNotes(store, "2026-12-09")).toEqual([]);
    addNote(store, "2026-12-09", "property_saved");
    // The send failed: they go back, in front of the one that joined meanwhile.
    putBack(store, "2026-12-09", sending);
    expect(waitingNotes(store, "2026-12-09").map((n) => n.event)).toEqual(["open", "pdf_exported", "property_saved"]);
    // Too old for GoSocially to take: dropped.
    expect(waitingNotes(store, "2026-12-12")).toEqual([]);
  });

  it("sends the waiting notes and puts them back only if the site didn't take them", async () => {
    const store = memoryStore();
    addNote(store, today(), "open");
    const failing = jest.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 }));
    expect(await sendNotes(store, failing)).toBe(false);
    expect(waitingNotes(store, today())).toHaveLength(1);
    const offline = jest.fn<typeof fetch>().mockRejectedValue(new TypeError("Failed to fetch"));
    expect(await sendNotes(store, offline)).toBe(false);
    expect(waitingNotes(store, today())).toHaveLength(1);
    const working = jest.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));
    expect(await sendNotes(store, working)).toBe(true);
    expect(waitingNotes(store, today())).toEqual([]);
    expect(working.mock.calls[0][0]).toBe("/api/uses");
    expect(working.mock.calls[0][1]?.keepalive).toBe(true);
    expect(JSON.parse(String(working.mock.calls[0][1]?.body))).toEqual({ uses: [{ day: today(), event: "open", detail: "" }] });
  });

  it("never sends a note twice when the timer and the page hiding overlap", async () => {
    const store = memoryStore();
    addNote(store, today(), "csv_exported");
    let answer: (response: Response) => void = () => undefined;
    const slow = jest.fn<typeof fetch>(() => new Promise<Response>((resolve) => { answer = resolve; }));
    const first = sendNotes(store, slow);
    const second = sendNotes(store, slow);
    expect(await second).toBe(true);
    expect(slow).toHaveBeenCalledTimes(1);
    answer(new Response(null, { status: 204 }));
    expect(await first).toBe(true);
    expect(waitingNotes(store, today())).toEqual([]);
  });

  it("ignores a waiting list that isn't one", () => {
    expect(waitingNotes(memoryStore({ [WAITING_KEY]: "not json" }), "2026-12-09")).toEqual([]);
  });
});
