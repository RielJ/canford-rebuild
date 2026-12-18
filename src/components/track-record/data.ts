import { formatLand, pad2 } from "@/lib/format";
import { disclosedTotalM, type PriceSlot, priceSlot, type Sale } from "@/lib/sales";

/**
 * Everything /track-record shows about a sale, derived from the sales collection through
 * lib/sales.ts. No sale figure is typed here: prices, totals and the $/m² read from the data.
 * Values marked PLACEHOLDER are the docs §6 stand-ins for P4 (replace before launch).
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const nf = new Intl.NumberFormat("en-AU");

/** PLACEHOLDER: ledger filter group per sale (frame ETC-0: Beachfront 3, Commercial 1, Riverfront 1, Estate 1). */
export const KIND_BY_ID: Record<string, { value: string; label: string }> = {
  "01": { value: "beachfront", label: "Beachfront" },
  "02": { value: "commercial", label: "Commercial" },
  "03": { value: "beachfront", label: "Beachfront" },
  "04": { value: "riverfront", label: "Riverfront" },
  "05": { value: "beachfront", label: "Beachfront" },
  "06": { value: "estate", label: "Estate" },
};

export type Row = {
  id: string;
  number: string;
  index: number;
  sale: Sale;
  name: string;
  slot: PriceSlot;
  /** "Mar 2022" */
  soldMonth: string;
  year: number;
  /** Order of the year among the sale years, 0 = oldest. Drives the dot colour. */
  yearRank: number;
  land: string | undefined;
  landM2: number | undefined;
  perM2: string | undefined;
  days: number;
  buyer: string;
  kind: { value: string; label: string };
  /** Sale type as the frame writes it ("Beachfront · two parcels"). */
  typeLabel: string;
  /** Suburb as the ledger shows it (row 02: "Surfers · Southport"). Filters still use the data suburb. */
  suburbLabel: string;
  /** Short text on the map pill: the price, else the land area. */
  pillText: string;
  /** What the price slot says when undisclosed: "price private" / "undisclosed". */
  pillNote: string | undefined;
};

/* PLACEHOLDER: the frame's sale dates (ET5-0 / EO3-0 / ERF-0); sales.json is shared with other pages. */
const FRAME_SOLD_ON: Record<string, string> = {
  "01": "2021-06-01",
  "02": "2018-11-02",
  "03": "2022-03-03",
  "04": "2023-08-04",
  "05": "2019-04-05",
  "06": "2024-02-06",
};
const SUBURB_LABEL: Record<string, string> = { "02": "Surfers · Southport" };
const soldOnOf = (s: Sale) =>
  (FRAME_SOLD_ON[s.id] ? new Date(FRAME_SOLD_ON[s.id] as string) : undefined) ?? s.data.example.soldOn;

export function buildRows(sales: Sale[]): Row[] {
  const years = [...new Set(sales.map((s) => soldOnOf(s).getUTCFullYear()))].sort();
  return sales.map((sale, index) => {
    const { example, land, priceM } = sale.data;
    const soldOn = soldOnOf(sale);
    const slot = priceSlot(sale);
    const landM2 = example.landM2 ?? (land?.unit === "m2" ? land.value : undefined);
    const year = soldOn.getUTCFullYear();
    return {
      id: sale.id,
      number: pad2(index + 1),
      index,
      sale,
      name: sale.data.name,
      slot,
      soldMonth: `${MONTHS[soldOn.getUTCMonth()]} ${year}`,
      year,
      yearRank: years.indexOf(year),
      land: land ? formatLand(land) : landM2 ? `${nf.format(landM2)} m²` : undefined,
      landM2,
      perM2:
        priceM !== undefined && landM2 ? `$${nf.format(Math.round((priceM * 1e6) / landM2))}` : undefined,
      days: example.campaignDays,
      buyer: example.buyer,
      typeLabel: sale.data.type.replace(", ", " · "),
      suburbLabel: SUBURB_LABEL[sale.id] ?? sale.data.suburb,
      kind: KIND_BY_ID[sale.id] ?? { value: "other", label: sale.data.type },
      pillText: slot.kind === "price" ? slot.value : sale.data.land ? formatLand(sale.data.land) : slot.value,
      pillNote:
        slot.kind === "price"
          ? undefined
          : slot.label === "Land area" || slot.label === "Gated estate"
            ? "price private"
            : "undisclosed",
    };
  });
}

export function medianDays(rows: Row[]): number {
  const d = rows.map((r) => r.days).sort((a, b) => a - b);
  const mid = (d.length - 1) / 2;
  return Math.round(((d[Math.floor(mid)] ?? 0) + (d[Math.ceil(mid)] ?? 0)) / 2);
}

/** Dot colour for a year rank: older sales darker (brass 600 → brass 100). Tokens only. */
export function yearColour(rank: number, count: number): string {
  const t = count > 1 ? rank / (count - 1) : 1;
  return `color-mix(in oklab, var(--color-brass-100) ${Math.round(30 + t * 70)}%, var(--color-brass-600))`;
}

/** Sales at or above a disclosed threshold ($m), from public prices only. */
export const countAtLeast = (sales: Sale[], thresholdM: number) =>
  sales.filter((s) => (s.data.priceM ?? 0) >= thresholdM).length;

export { disclosedTotalM };

/* ── PLACEHOLDER copy (docs §6, the P4 `Placeholder data` thread). Replace before launch. ── */

/** "83% sold inside the campaign" (five of six). */
export const SOLD_IN_CAMPAIGN = { percent: 83, note: "Five of six, no extension" };

export const OUTCOMES = {
  averageResult: 104,
  bidders: 9,
  since: 1985,
};

export const QUOTES: Array<{ text: string; who: string; sale: string }> = [
  {
    text: "We were a body corporate of forty owners. Canford kept every one of us informed, and the price held to settlement.",
    who: "Committee chair",
    sale: "01",
  },
  {
    text: "One campaign, two buildings, one buyer list. It was cleaner than any sale we had run ourselves.",
    who: "Director, vendor entity",
    sale: "02",
  },
  {
    text: "They told us what the planning allowed before they told us a price. That is why we listed.",
    who: "Owner",
    sale: "04",
  },
];

/** Ledger row 03 (frame EVU-0): vendor quote and "Two parcels · assembled". */
export const ROW_EXTRA: Record<
  string,
  { quote: string; who: string; facts: Array<{ value: string; label: string }> }
> = {
  "03": {
    quote:
      "They had the survey and the planning advice in front of buyers before the first call. We signed inside seven weeks.",
    who: "Vendor representative, Shore, Dolphins & Pitstop",
    facts: [
      { value: "Signed", label: "Status" },
      { value: "Two parcels", label: "Assembled" },
    ],
  },
};

/** Equinox Sun (docs §6): 89 of 102 lots; weekly sales sum to 89. */
export const CASE_STUDY = {
  name: "Equinox Sun",
  lots: 102,
  weekly: [31, 18, 12, 9, 7, 5, 4, 3],
  areaM2: 4044,
  soldPercent: 87,
  quote:
    "We sold eighty-nine of a hundred and two lots because every buyer had the survey before they had the brochure.",
  who: { initials: "RE", name: "Roland Evans", role: "Managing Director" },
};
