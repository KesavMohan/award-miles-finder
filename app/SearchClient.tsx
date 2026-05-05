"use client";

import { useMemo, useState } from "react";
import type {
  Availability,
  CabinKey,
  CabinOffer,
  NormalizedSearchResponse,
} from "@/lib/seatsaero";
import { CABINS, PROGRAM_BY_ID } from "@/lib/programs";

type Status = "idle" | "loading" | "error" | "ok";

const todayISO = () => new Date().toISOString().slice(0, 10);
const addDays = (iso: string, days: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export default function SearchClient() {
  const defaultStart = useMemo(() => addDays(todayISO(), 30), []);
  const defaultEnd = useMemo(() => addDays(todayISO(), 37), []);

  const [origin, setOrigin] = useState("SFO");
  const [destination, setDestination] = useState("JFK");
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [onlyDirect, setOnlyDirect] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<NormalizedSearchResponse | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    setData(null);

    const params = new URLSearchParams({
      origin: origin.trim().toUpperCase(),
      destination: destination.trim().toUpperCase(),
      startDate,
      endDate,
      onlyDirect: onlyDirect ? "true" : "false",
    });

    try {
      const res = await fetch(`/api/search?${params.toString()}`);
      const body = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(body?.error || `Request failed (${res.status})`);
        return;
      }
      setData(body);
      setStatus("ok");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Network error");
    }
  }

  return (
    <>
      <form
        onSubmit={onSubmit}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="From (IATA)">
            <input
              required
              value={origin}
              onChange={(e) => setOrigin(e.target.value.toUpperCase())}
              maxLength={3}
              pattern="[A-Za-z]{3}"
              placeholder="SFO"
              className="input"
            />
          </Field>
          <Field label="To (IATA)">
            <input
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value.toUpperCase())}
              maxLength={3}
              pattern="[A-Za-z]{3}"
              placeholder="JFK"
              className="input"
            />
          </Field>
          <Field label="Earliest date">
            <input
              required
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Latest date">
            <input
              required
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input"
            />
          </Field>
          <div className="flex items-end gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={onlyDirect}
                onChange={(e) => setOnlyDirect(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Direct only
            </label>
            <button
              type="submit"
              disabled={status === "loading"}
              className="ml-auto rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow disabled:opacity-50 dark:bg-white dark:text-slate-900"
            >
              {status === "loading" ? "Searching…" : "Search"}
            </button>
          </div>
        </div>

        <style jsx>{`
          .input {
            width: 100%;
            border-radius: 0.375rem;
            border: 1px solid rgb(203 213 225);
            background: white;
            padding: 0.5rem 0.75rem;
            font-size: 0.875rem;
            color: inherit;
          }
          @media (prefers-color-scheme: dark) {
            .input {
              background: rgb(15 23 42);
              border-color: rgb(51 65 85);
            }
          }
        `}</style>
      </form>

      <div className="mt-8">
        {status === "error" && (
          <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        )}
        {status === "ok" && data && <Results data={data} />}
        {status === "idle" && (
          <p className="text-sm text-slate-500">
            Enter a route above. Tip: most useful results are 30+ days out.
          </p>
        )}
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}

type Group = {
  programId: string;
  rows: Availability[];
};

function Results({ data }: { data: NormalizedSearchResponse }) {
  if (!data.results?.length) {
    return (
      <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
        No award availability found for that route in that date range. Try widening the date
        window, removing &ldquo;direct only&rdquo;, or checking nearby airports.
      </div>
    );
  }

  const groups: Record<string, Group> = {};
  for (const row of data.results) {
    if (!groups[row.source]) groups[row.source] = { programId: row.source, rows: [] };
    groups[row.source].rows.push(row);
  }

  const ordered = Object.values(groups).sort((a, b) => {
    const aMin = minMileage(a.rows) ?? Infinity;
    const bMin = minMileage(b.rows) ?? Infinity;
    return aMin - bMin;
  });

  return (
    <div className="space-y-6">
      <p className="text-xs text-slate-500">
        {data.count.toLocaleString()} availability record{data.count === 1 ? "" : "s"} across{" "}
        {ordered.length} program{ordered.length === 1 ? "" : "s"}.
        {data.hasMore && " (More results exist; narrow the date range to see them.)"}
      </p>
      {ordered.map((g) => (
        <ProgramCard key={g.programId} group={g} />
      ))}
    </div>
  );
}

function minMileage(rows: Availability[]): number | null {
  let min: number | null = null;
  for (const r of rows) {
    for (const code of ["Y", "W", "J", "F"] as CabinKey[]) {
      const c = r.cabins[code];
      if (c.available && c.mileageCost > 0) {
        if (min === null || c.mileageCost < min) min = c.mileageCost;
      }
    }
  }
  return min;
}

function ProgramCard({ group }: { group: Group }) {
  const program = PROGRAM_BY_ID[group.programId];
  const sortedRows = [...group.rows].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
        <div>
          <h3 className="text-base font-semibold">
            {program ? `${program.airline} ${program.name}` : group.programId}
            {program?.isUSCarrier && (
              <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                US carrier
              </span>
            )}
          </h3>
          {program?.bookingHint && (
            <p className="text-xs text-slate-500">{program.bookingHint}</p>
          )}
        </div>
        <p className="text-xs text-slate-500">{sortedRows.length} date(s) with availability</p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950">
            <tr>
              <th className="px-4 py-2">Date</th>
              {CABINS.map((c) => (
                <th key={c.code} className="px-4 py-2">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {sortedRows.map((row) => (
              <tr key={row.id}>
                <td className="whitespace-nowrap px-4 py-2 font-mono text-xs">{row.date}</td>
                {CABINS.map((c) => (
                  <CabinCell key={c.code} offer={row.cabins[c.code as CabinKey]} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CabinCell({ offer }: { offer: CabinOffer }) {
  if (!offer.available || !offer.mileageCost) {
    return <td className="px-4 py-2 text-xs text-slate-400">—</td>;
  }

  const taxes = offer.taxesCents
    ? `+ ${formatTaxes(offer.taxesCents, offer.taxesCurrency)}`
    : "";

  const showDirect =
    offer.hasDirect &&
    offer.directMileageCost > 0 &&
    offer.directMileageCost !== offer.mileageCost;

  return (
    <td className="px-4 py-2 align-top">
      <div className="text-sm font-semibold">
        {offer.mileageCost.toLocaleString()} mi {taxes && <span className="text-xs font-normal text-slate-500">{taxes}</span>}
      </div>
      <div className="text-[11px] text-slate-500">
        {offer.airlines || "—"}
        {offer.hasDirect ? " · direct avail." : " · connecting"}
        {offer.remainingSeats > 0 && ` · ${offer.remainingSeats}+ seats`}
      </div>
      {showDirect && (
        <div className="mt-0.5 text-[11px] text-slate-500">
          direct: {offer.directMileageCost.toLocaleString()} mi
          {offer.directAirlines && ` · ${offer.directAirlines}`}
        </div>
      )}
    </td>
  );
}

function formatTaxes(cents: number, currency: string) {
  const dollars = cents / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(dollars);
  } catch {
    return `${dollars.toFixed(0)} ${currency}`;
  }
}
