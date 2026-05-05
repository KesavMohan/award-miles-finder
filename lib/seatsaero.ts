const BASE_URL = "https://seats.aero/partnerapi";

export type RawAvailability = {
  ID: string;
  Date: string;
  Source: string;

  YAvailable: boolean;
  YMileageCostRaw: number;
  YDirectMileageCostRaw: number;
  YRemainingSeatsRaw: number;
  YDirectRemainingSeatsRaw: number;
  YAirlinesRaw: string;
  YDirectAirlinesRaw: string;
  YDirectRaw: boolean;
  YTotalTaxesRaw: number;

  WAvailable: boolean;
  WMileageCostRaw: number;
  WDirectMileageCostRaw: number;
  WRemainingSeatsRaw: number;
  WDirectRemainingSeatsRaw: number;
  WAirlinesRaw: string;
  WDirectAirlinesRaw: string;
  WDirectRaw: boolean;
  WTotalTaxesRaw: number;

  JAvailable: boolean;
  JMileageCostRaw: number;
  JDirectMileageCostRaw: number;
  JRemainingSeatsRaw: number;
  JDirectRemainingSeatsRaw: number;
  JAirlinesRaw: string;
  JDirectAirlinesRaw: string;
  JDirectRaw: boolean;
  JTotalTaxesRaw: number;

  FAvailable: boolean;
  FMileageCostRaw: number;
  FDirectMileageCostRaw: number;
  FRemainingSeatsRaw: number;
  FDirectRemainingSeatsRaw: number;
  FAirlinesRaw: string;
  FDirectAirlinesRaw: string;
  FDirectRaw: boolean;
  FTotalTaxesRaw: number;

  TaxesCurrency: string;
  Route: { OriginAirport: string; DestinationAirport: string; Distance: number };
};

export type CabinKey = "Y" | "W" | "J" | "F";

export type CabinOffer = {
  available: boolean;
  mileageCost: number;
  directMileageCost: number;
  hasDirect: boolean;
  remainingSeats: number;
  directRemainingSeats: number;
  airlines: string;
  directAirlines: string;
  taxesCents: number;
  taxesCurrency: string;
};

export type Availability = {
  id: string;
  date: string;
  source: string;
  origin: string;
  destination: string;
  cabins: Record<CabinKey, CabinOffer>;
};

export type SeatsAeroSearchResponse = {
  data: RawAvailability[];
  count: number;
  hasMore: boolean;
  cursor?: string;
};

export type NormalizedSearchResponse = {
  count: number;
  hasMore: boolean;
  results: Availability[];
};

export type SearchParams = {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  onlyDirect?: boolean;
};

export class SeatsAeroError extends Error {
  status: number;
  body: string;
  constructor(status: number, body: string) {
    super(`seats.aero ${status}: ${body}`);
    this.status = status;
    this.body = body;
  }
}

export async function searchAwards(
  params: SearchParams,
  apiKey: string,
): Promise<NormalizedSearchResponse> {
  const url = new URL(`${BASE_URL}/search`);
  url.searchParams.set("origin_airport", params.origin.toUpperCase());
  url.searchParams.set("destination_airport", params.destination.toUpperCase());
  url.searchParams.set("start_date", params.startDate);
  url.searchParams.set("end_date", params.endDate);
  url.searchParams.set("take", "1000");
  if (params.onlyDirect) url.searchParams.set("only_direct", "true");

  const res = await fetch(url, {
    headers: { "Partner-Authorization": apiKey, Accept: "application/json" },
    cache: "no-store",
  });

  if (!res.ok) throw new SeatsAeroError(res.status, await res.text());

  const raw = (await res.json()) as SeatsAeroSearchResponse;
  return {
    count: raw.count,
    hasMore: raw.hasMore,
    results: raw.data.map(normalize),
  };
}

function normalize(r: RawAvailability): Availability {
  const make = (k: CabinKey): CabinOffer => ({
    available: r[`${k}Available`],
    mileageCost: r[`${k}MileageCostRaw`] || 0,
    directMileageCost: r[`${k}DirectMileageCostRaw`] || 0,
    hasDirect: r[`${k}DirectRaw`],
    remainingSeats: r[`${k}RemainingSeatsRaw`] || 0,
    directRemainingSeats: r[`${k}DirectRemainingSeatsRaw`] || 0,
    airlines: r[`${k}AirlinesRaw`] || "",
    directAirlines: r[`${k}DirectAirlinesRaw`] || "",
    taxesCents: r[`${k}TotalTaxesRaw`] || 0,
    taxesCurrency: r.TaxesCurrency || "USD",
  });

  return {
    id: r.ID,
    date: r.Date,
    source: r.Source,
    origin: r.Route?.OriginAirport ?? "",
    destination: r.Route?.DestinationAirport ?? "",
    cabins: { Y: make("Y"), W: make("W"), J: make("J"), F: make("F") },
  };
}
