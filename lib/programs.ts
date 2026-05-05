export type Program = {
  id: string;
  name: string;
  airline: string;
  isUSCarrier: boolean;
  bookingHint: string;
};

export const PROGRAMS: Program[] = [
  { id: "united", name: "MileagePlus", airline: "United", isUSCarrier: true, bookingHint: "United metal + Star Alliance partners" },
  { id: "american", name: "AAdvantage", airline: "American", isUSCarrier: true, bookingHint: "American metal + oneworld partners" },
  { id: "delta", name: "SkyMiles", airline: "Delta", isUSCarrier: true, bookingHint: "Delta metal + SkyTeam partners" },
  { id: "alaska", name: "Mileage Plan", airline: "Alaska", isUSCarrier: true, bookingHint: "Alaska metal + select global partners" },
  { id: "jetblue", name: "TrueBlue", airline: "JetBlue", isUSCarrier: true, bookingHint: "JetBlue metal" },
  { id: "aeroplan", name: "Aeroplan", airline: "Air Canada", isUSCarrier: false, bookingHint: "Books United (Star Alliance) flights" },
  { id: "flyingblue", name: "Flying Blue", airline: "Air France/KLM", isUSCarrier: false, bookingHint: "Books Delta (SkyTeam) flights" },
  { id: "virginatlantic", name: "Flying Club", airline: "Virgin Atlantic", isUSCarrier: false, bookingHint: "Books Delta partner awards" },
  { id: "lufthansa", name: "Miles & More", airline: "Lufthansa", isUSCarrier: false, bookingHint: "Books United (Star Alliance) flights" },
  { id: "singapore", name: "KrisFlyer", airline: "Singapore", isUSCarrier: false, bookingHint: "Books United (Star Alliance) flights" },
  { id: "turkish", name: "Miles&Smiles", airline: "Turkish", isUSCarrier: false, bookingHint: "Books United (Star Alliance) flights" },
  { id: "qantas", name: "Frequent Flyer", airline: "Qantas", isUSCarrier: false, bookingHint: "Books American (oneworld) flights" },
  { id: "qatar", name: "Privilege Club", airline: "Qatar", isUSCarrier: false, bookingHint: "Books American (oneworld) flights" },
  { id: "finnair", name: "Plus", airline: "Finnair", isUSCarrier: false, bookingHint: "Books American (oneworld) flights" },
  { id: "emirates", name: "Skywards", airline: "Emirates", isUSCarrier: false, bookingHint: "Books JetBlue partner awards" },
  { id: "etihad", name: "Guest", airline: "Etihad", isUSCarrier: false, bookingHint: "Books American partner awards" },
  { id: "sas", name: "EuroBonus", airline: "SAS", isUSCarrier: false, bookingHint: "Books United (Star Alliance) flights" },
  { id: "smiles", name: "Smiles", airline: "GOL", isUSCarrier: false, bookingHint: "Books United, Delta, and other partners (sweet spots on US transcons)" },
  { id: "aeromexico", name: "Club Premier", airline: "Aeromexico", isUSCarrier: false, bookingHint: "Books Delta (SkyTeam) flights" },
  { id: "copa", name: "ConnectMiles", airline: "Copa", isUSCarrier: false, bookingHint: "Books United (Star Alliance) flights" },
  { id: "ethiopian", name: "ShebaMiles", airline: "Ethiopian", isUSCarrier: false, bookingHint: "Books United (Star Alliance) flights" },
  { id: "azul", name: "TudoAzul", airline: "Azul", isUSCarrier: false, bookingHint: "Books JetBlue partner awards" },
  { id: "saudia", name: "Alfursan", airline: "Saudia", isUSCarrier: false, bookingHint: "Books select partner awards" },
  { id: "virginaustralia", name: "Velocity", airline: "Virgin Australia", isUSCarrier: false, bookingHint: "Books Delta partner awards" },
];

export const PROGRAM_BY_ID: Record<string, Program> = Object.fromEntries(
  PROGRAMS.map((p) => [p.id, p]),
);

export const UNSUPPORTED_US_CARRIERS = [
  { airline: "Southwest", reason: "Rapid Rewards prices each ticket from cash fare — no separate award inventory to publish." },
  { airline: "Hawaiian", reason: "HawaiianMiles award inventory is not aggregated by seats.aero." },
  { airline: "Frontier", reason: "Miles program is small and not aggregated by seats.aero." },
  { airline: "Spirit", reason: "Free Spirit award pricing is not aggregated by seats.aero." },
];

export const CABINS = [
  { code: "Y", label: "Economy" },
  { code: "W", label: "Premium Economy" },
  { code: "J", label: "Business" },
  { code: "F", label: "First" },
] as const;

export type CabinCode = (typeof CABINS)[number]["code"];
