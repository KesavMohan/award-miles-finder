# Award Miles Finder

A small web app that compares the **frequent-flyer mile cost** of a route across every airline loyalty program with award inventory on it. Enter two airports and a date range; it returns mileage prices in Economy / Premium Economy / Business / First, grouped by program.

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind
- Server-side proxy to the [seats.aero Partner API](https://developers.seats.aero) — your API key never reaches the browser

## Setup

```bash
npm install
cp .env.example .env.local
# edit .env.local and paste your seats.aero key
npm run dev
```

Open http://localhost:3000.

### Getting a seats.aero key

1. Sign up at [seats.aero](https://seats.aero) and start the free trial.
2. Visit [developers.seats.aero](https://developers.seats.aero), log in, and copy your Partner API key.
3. Paste it into `.env.local` as `SEATS_AERO_API_KEY=...`.

The `/api/search` route reads the key from the server environment and forwards requests to `https://seats.aero/partnerapi/search` with the `Partner-Authorization` header.

### Optional: site password

Set `SITE_PASSWORD` in `.env.local` (or your hosting provider's env vars) to gate the entire site behind HTTP Basic auth. Username can be anything; the password is shared. Leave blank to disable the gate. Implemented in [`middleware.ts`](./middleware.ts).

## Coverage

**Included** (data from seats.aero):

- **US carrier programs:** United MileagePlus, American AAdvantage, Delta SkyMiles, Alaska Mileage Plan, JetBlue TrueBlue
- **Partner programs that ticket US carrier flights:** Aeroplan, Flying Blue, Virgin Atlantic Flying Club, Lufthansa Miles & More, Singapore KrisFlyer, Turkish Miles&Smiles, Qantas, Qatar, Finnair, Emirates, Etihad, SAS — and several more

**Not included:**

- **Southwest Rapid Rewards** — no separate award inventory; miles are priced from the cash fare (~70–83 pts/$).
- **Hawaiian, Frontier, Spirit** — not aggregated by seats.aero.

## How it works

1. The form posts to `/api/search` (Next.js route handler).
2. The handler validates inputs, then calls `searchAwards()` in `lib/seatsaero.ts`.
3. seats.aero returns one record per (date × program) with `Y/W/J/F` mileage costs.
4. The UI groups results by program (sorted by lowest available mileage cost) and renders a per-cabin table.

## Notes

- seats.aero serves **cached** availability (the same data point.me etc. use). It refreshes throughout the day; rare/unmonitored routes may show no results.
- The `Direct?` column reflects whether seats.aero has at least one nonstop trip in the search; toggle "Direct only" to filter.
- Free trial rate limits apply — see your seats.aero dashboard.
