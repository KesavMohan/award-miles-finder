const BASE_URL = "https://seats.aero/partnerapi";

export type SeatsAeroAvailability = {
  ID: string;
  Route: string;
  OriginAirport: string;
  DestinationAirport: string;
  Date: string;
  Source: string;
  YAvailable: boolean;
  YMileageCost: number | null;
  YRemainingSeats: number;
  YAirlines: string;
  YDirects: number;
  WAvailable: boolean;
  WMileageCost: number | null;
  WRemainingSeats: number;
  WAirlines: string;
  WDirects: number;
  JAvailable: boolean;
  JMileageCost: number | null;
  JRemainingSeats: number;
  JAirlines: string;
  JDirects: number;
  FAvailable: boolean;
  FMileageCost: number | null;
  FRemainingSeats: number;
  FAirlines: string;
  FDirects: number;
};

export type SeatsAeroSearchResponse = {
  data: SeatsAeroAvailability[];
  count: number;
  hasMore: boolean;
  cursor?: string;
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
): Promise<SeatsAeroSearchResponse> {
  const url = new URL(`${BASE_URL}/search`);
  url.searchParams.set("origin_airport", params.origin.toUpperCase());
  url.searchParams.set("destination_airport", params.destination.toUpperCase());
  url.searchParams.set("start_date", params.startDate);
  url.searchParams.set("end_date", params.endDate);
  url.searchParams.set("take", "1000");
  if (params.onlyDirect) url.searchParams.set("only_direct", "true");

  const res = await fetch(url, {
    headers: {
      "Partner-Authorization": apiKey,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new SeatsAeroError(res.status, body);
  }

  return (await res.json()) as SeatsAeroSearchResponse;
}
