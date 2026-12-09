import { NextResponse, type NextRequest } from "next/server";
import { reportUses } from "@/lib/gosocially";
import { cleanNotes } from "@/lib/uses";

// Usage notes from the browser (src/lib/uses.ts): which parts of CapexClock it
// used today, as { uses: [{ day, event, detail }] }, up to 100. Checked again
// here, then passed on to GoSocially with the signup key (gosocially.ts).
// Answers 204 when they're done with, and 503 when GoSocially couldn't take
// them yet, so the browser keeps them for next time. Anyone can call it, as
// the calculators work without an account; a note holds only a use and a day.

export async function POST(request: NextRequest) {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    return new NextResponse(null, { status: 204 });
  }
  const notes = cleanNotes((body as { uses?: unknown } | null)?.uses);
  const result = await reportUses(notes);
  return new NextResponse(null, { status: result === "sent" ? 204 : 503 });
}
