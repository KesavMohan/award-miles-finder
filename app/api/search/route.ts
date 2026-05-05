import { NextResponse } from "next/server";
import { searchAwards, SeatsAeroError } from "@/lib/seatsaero";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AIRPORT_RE = /^[A-Z]{3}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: Request) {
  const apiKey = process.env.SEATS_AERO_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "SEATS_AERO_API_KEY is not set on the server. Add it to .env.local." },
      { status: 500 },
    );
  }

  const url = new URL(request.url);
  const origin = (url.searchParams.get("origin") || "").trim().toUpperCase();
  const destination = (url.searchParams.get("destination") || "").trim().toUpperCase();
  const startDate = (url.searchParams.get("startDate") || "").trim();
  const endDate = (url.searchParams.get("endDate") || startDate).trim();
  const onlyDirect = url.searchParams.get("onlyDirect") === "true";

  if (!AIRPORT_RE.test(origin) || !AIRPORT_RE.test(destination)) {
    return NextResponse.json(
      { error: "origin and destination must be 3-letter IATA codes (e.g. SFO, JFK)." },
      { status: 400 },
    );
  }
  if (!DATE_RE.test(startDate) || !DATE_RE.test(endDate)) {
    return NextResponse.json(
      { error: "startDate/endDate must be YYYY-MM-DD." },
      { status: 400 },
    );
  }

  try {
    const result = await searchAwards(
      { origin, destination, startDate, endDate, onlyDirect },
      apiKey,
    );
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof SeatsAeroError) {
      return NextResponse.json(
        { error: `seats.aero error (${err.status}): ${err.body}` },
        { status: err.status === 401 ? 401 : 502 },
      );
    }
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
