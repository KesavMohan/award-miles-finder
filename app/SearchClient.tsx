"use client";

import { useMemo, useState } from "react";
import type { SeatsAeroAvailability, SeatsAeroSearchResponse } from "@/lib/seatsaero";
import { CABINS, PROGRAM_BY_ID, type CabinCode } from "@/lib/programs";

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
  const [data, setData] = useState<SeatsAeroSearchResponse | null>(null);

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

type GroupedRow = {
  programId: string;
  rows: SeatsAeroAvailability[];
};

function Results({ data }: { data: SeatsAeroSearchResponse }) {
  if (!data.data?.length) {
    return (
      <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
        No award availability found for that route in that date range. Try widening the date
        window, removing &ldquo;direct only&rdquo;, or checking nearby airports.
      </div>
    );
  }

  const groups: Record<string, GroupedRow> = {};
  for (const row of data.data) {
    if (!groups[row.Source]) groups[row.Source] = { programId: row.Source, rows: [] };
    groups[row.Source].rows.push(row);
  }

  const ordered = Object.values(groups).sort((a, b) => {
    const aMin = minMileage(a.rows);
    const bMin = minMileage(b.rows);
    if (aMin === null && bMin === null) return 0;
    if (aMin === null) return 1;
    if (bMin === null) return -1;
    return aMin - bMin;
  });

  return (
    <div className="space-y-6">
      <p className="text-xs text-slate-500">
        {data.count.toLocaleString()} availability record{data.count === 1 ? "" : "s"} across{" "}
        {ordered.length} program{ordered.length === 1 ? "" : "s"}.
      </p>
      {ordered.map((g) => (
        <ProgramCard key={g.programId} group={g} />
      ))}
    </div>
  );
}

function minMileage(rows: SeatsAeroAvailability[]): number | null {
  let min: number | null = null;
  for (const r of rows) {
    for (const c of CABINS) {
      const cost = r[`${c.code}MileageCost` as `YMileageCost`];
      const avail = r[`${c.code}Available` as `YAvailable`];
      if (avail && typeof cost === "number" && cost > 0) {
        if (min === null || cost < min) min = cost;
      }
    }
  }
  return min;
}

function ProgramCard({ group }: { group: GroupedRow }) {
  const program = PROGRAM_BY_ID[group.programId];
  const sortedRows = [...group.rows].sort((a, b) => a.Date.localeCompare(b.Date));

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
              <th className="px-4 py-2">Direct?</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {sortedRows.map((row) => (
              <tr key={row.ID}>
                <td className="whitespace-nowrap px-4 py-2 font-mono text-xs">{row.Date}</td>
                {CABINS.map((c) => (
                  <CabinCell key={c.code} row={row} cabin={c.code} />
                ))}
                <td className="px-4 py-2 text-xs">{anyDirect(row) ? "Yes" : "Connecting"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CabinCell({ row, cabin }: { row: SeatsAeroAvailability; cabin: CabinCode }) {
  const available = row[`${cabin}Available` as `YAvailable`];
  const cost = row[`${cabin}MileageCost` as `YMileageCost`];
  const seats = row[`${cabin}RemainingSeats` as `YRemainingSeats`];
  const airlines = row[`${cabin}Airlines` as `YAirlines`];

  if (!available || !cost) {
    return <td className="px-4 py-2 text-xs text-slate-400">—</td>;
  }

  return (
    <td className="px-4 py-2">
      <div className="text-sm font-semibold">{cost.toLocaleString()} mi</div>
      <div className="text-[11px] text-slate-500">
        {seats > 0 ? `${seats}+ seat${seats === 1 ? "" : "s"}` : "available"}
        {airlines ? ` · ${airlines}` : ""}
      </div>
    </td>
  );
}

function anyDirect(row: SeatsAeroAvailability) {
  return row.YDirects + row.WDirects + row.JDirects + row.FDirects > 0;
}
