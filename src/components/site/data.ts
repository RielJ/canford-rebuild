import type { Opportunity } from "@/lib/opportunities";
import { TYPE_LABEL } from "@/lib/sites";

/**
 * P3 placeholder content (docs/component-inventory.md §6: "Same placeholders as desktop P3").
 * Everything below is invented for the demo and is the same on every site until real data
 * exists; the facts, dates and status come from the opportunity entry.
 */

export type Fact = { value: string; label: string };

/** Suburb + state + postcode line in the hero meta row (placeholder postcodes). */
const PLACE: Record<string, string> = {
  "Tweed Heads West": "NSW 2486",
  "Mermaid Beach": "QLD 4218",
  Southport: "QLD 4215",
  "Chevron Island": "QLD 4217",
  "Palm Beach": "QLD 4221",
  "Tallebudgera Valley": "QLD 4228",
  "Main Beach": "QLD 4217",
  Broadbeach: "QLD 4218",
  Coolangatta: "QLD 4225",
  "Burleigh Heads": "QLD 4220",
  Bundall: "QLD 4217",
  "Varsity Lakes": "QLD 4227",
};
export const placeLine = (o: Opportunity) =>
  `${o.data.suburb}${PLACE[o.data.suburb] ? ` · ${PLACE[o.data.suburb]}` : ""}`;

/** Caption under each entry fact in the facts band (the cards use the short label). */
const LONG_LABEL: Record<string, string> = { Area: "Site area", Frontage: "Road frontage", Zoning: "Zoning" };

/** Six facts for the band (RG8-0 2 × 3, AJT-0 one row): the entry's own, then placeholders. */
export function bandFacts(o: Opportunity): Fact[] {
  const own = o.data.facts.map((f) => ({ value: f.value, label: LONG_LABEL[f.label] ?? f.label }));
  const has = (re: RegExp) => own.some((f) => re.test(f.label));
  const council = o.data.suburb === "Tweed Heads West" ? "Tweed" : "Gold Coast";
  const fill: Array<[RegExp | null, Fact]> = [
    [/height/i, { value: "13.6 m", label: "Height limit" }],
    [/tenure|possession/i, { value: "Freehold", label: "Tenure" }],
    [null, { value: council, label: "Local council" }],
    [/sale|owners|existing/i, { value: TYPE_LABEL[o.data.type], label: "Sale type" }],
    [null, { value: "Flat", label: "Terrain" }],
    [null, { value: "Sealed", label: "Road access" }],
  ];
  for (const [skip, f] of fill) {
    if (own.length >= 6) break;
    if (skip && has(skip)) continue;
    own.push(f);
  }
  return own.slice(0, 6);
}

/** "6,120 m²" → { num: "6,120", to: "6120", rest: " m²" }; a non-number returns null. */
export function splitNumber(value: string): { num: string; to: string; rest: string } | null {
  const m = /^(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(value);
  if (!m?.[1]) return null;
  return { num: m[1], to: m[1].replace(/,/g, ""), rest: m[2] ?? "" };
}

export const AGENT = { name: "Angus Cottrell", initials: "AC", role: "Selling agent", phone: "0400 000 000" };

export const PLANNING = [
  {
    title: "Zoning and permitted uses",
    body: "The zone allows residential flat buildings, shop-top housing and seniors housing with consent. A pre-lodgement meeting with council was held in January; the minutes are in the data room.",
  },
  {
    title: "Height and floor space",
    body: "The height limit and floor space ratio come from the scheme map. The data room holds the planning summary and the shadow diagrams council asked for.",
  },
  {
    title: "Flooding and services",
    body: "Water, sewer and power are at the boundary. The flood report in the data room sets the minimum floor level.",
  },
  {
    title: "Easements and title",
    body: "No easements cross the buildable area. The title search in the data room lists the registered interests.",
  },
];

export const DOCS = [
  { title: "Information memorandum", meta: "42 pages · 8.4 MB", kind: "PDF" },
  { title: "Survey plan and contour", meta: "2 sheets · 3.1 MB", kind: "PDF" },
  { title: "Council pre-lodgement minutes", meta: "6 pages · 0.9 MB", kind: "PDF" },
  { title: "Title search", meta: "3 pages · 0.4 MB", kind: "PDF" },
  { title: "Flood report", meta: "18 pages · 5.2 MB", kind: "PDF" },
];

/** Distances from the site; `to` is where the dashed route ends, in % of the mini map. */
export const PLACES = [
  { name: "Tweed City shopping centre", min: 4, km: "2.1", to: [24, 36] },
  { name: "Pacific Motorway (M1)", min: 5, km: "3.0", to: [84, 20] },
  { name: "Gold Coast Airport", min: 8, km: "5.4", to: [22, 84] },
  { name: "Coolangatta beach", min: 11, km: "6.8", to: [76, 80] },
] as const;

export const SURVEY_NOTE = "Indicative · not to scale for construction";
