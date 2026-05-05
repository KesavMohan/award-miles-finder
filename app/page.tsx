import SearchClient from "./SearchClient";
import { UNSUPPORTED_US_CARRIERS } from "@/lib/programs";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:py-16">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Award Miles Finder</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Pick two airports and a date range. We&rsquo;ll show you the mileage cost across every
          airline frequent-flyer program with award inventory on that route, in every cabin.
        </p>
      </header>

      <SearchClient />

      <section className="mt-12 rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <h2 className="mb-2 font-semibold text-slate-700 dark:text-slate-300">Coverage notes</h2>
        <p className="mb-2">
          Data comes from{" "}
          <a className="underline" href="https://seats.aero" target="_blank" rel="noreferrer">
            seats.aero
          </a>
          , which aggregates published award inventory. The following US carriers are{" "}
          <strong>not</strong> covered:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          {UNSUPPORTED_US_CARRIERS.map((c) => (
            <li key={c.airline}>
              <strong>{c.airline}:</strong> {c.reason}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
