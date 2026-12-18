import { getImage } from "astro:assets";
import { type CollectionEntry, getCollection } from "astro:content";
import raw from "@/content/opportunities.json";
import { pad2 } from "./format";
import { kmToPx, toPercent } from "./map";
import type { Sale } from "./sales";
import {
  type MapSite,
  OFF_MARKET_RADIUS_KM,
  type OpportunityStatus,
  type OpportunityType,
  shortName,
} from "./sites";

export * from "./sites";

export type Opportunity = CollectionEntry<"opportunities">;

const ORDER = raw.map((o) => o.id);

/** The twelve listings in card order (01 → 12), which is the order of opportunities.json. */
export async function getOpportunities(): Promise<Opportunity[]> {
  return (await getCollection("opportunities")).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
}

/** Card number: "01", with the "/ 12" total supplied by the caller. */
export const opportunityNumber = (index: number) => pad2(index + 1);

const DAY_MONTH = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", timeZone: "UTC" });

/** The card's right slot: "Closes 28 Mar", else the note ("POA", "Register", "Sign the CA"). */
export function closingLine(o: Opportunity): string | undefined {
  if (o.data.closes) return `Closes ${DAY_MONTH.format(o.data.closes)}`;
  return o.data.note;
}

/** Count by status or type, for filter chips and the map legend. */
export function countBy<T extends string>(items: Opportunity[], key: "status" | "type"): Record<T, number> {
  const out: Record<string, number> = {};
  for (const o of items) out[o.data[key]] = (out[o.data[key]] ?? 0) + 1;
  return out as Record<T, number>;
}

export type OpportunityFilter = { status?: OpportunityStatus | null; type?: OpportunityType | null };

/** Real, client-side filtering: the same rule on the server and in the island. */
export function filterOpportunities(items: Opportunity[], f: OpportunityFilter): Opportunity[] {
  return items.filter(
    (o) => (!f.status || o.data.status === f.status) && (!f.type || o.data.type === f.type),
  );
}

/**
 * Map data for one listing. Off-market sites keep their approximate centre only and gain a
 * circle; nothing in the UI shows them as a point.
 */
export function toMapSite(o: Opportunity, index: number, thumb?: string): MapSite {
  const { lat, lng } = o.data.coords;
  const { x, y } = toPercent(lat, lng);
  const off = o.data.status === "off";
  return {
    id: o.id,
    number: index + 1,
    name: o.data.name,
    shortName: shortName(o.data.name),
    suburb: o.data.suburb,
    status: o.data.status,
    lat,
    lng,
    x,
    y,
    ...(off && { areaKm: OFF_MARKET_RADIUS_KM, areaRadiusPx: kmToPx(OFF_MARKET_RADIUS_KM, lat) }),
    ...(!off && thumb && { thumb }),
    href: `/opportunities/${o.id}`,
  };
}

/** Map data for every listing, with 28 px photo thumbnails for the hover tooltip. */
export async function getMapSites(items?: Opportunity[]): Promise<MapSite[]> {
  const all = items ?? (await getOpportunities());
  return Promise.all(
    all.map(async (o, i) => {
      const thumb = await getImage({ src: o.data.photo, width: 56, height: 56, format: "webp" });
      return toMapSite(o, i, thumb.src);
    }),
  );
}

/** A milestone sale as a map marker (P4). Sales with no point on the static map are left to the caller (`onMap`). */
export function saleToMapSite(sale: Sale, index: number): MapSite {
  const { lat, lng } = sale.data.coords;
  const { x, y } = toPercent(lat, lng);
  return {
    id: sale.id,
    number: index + 1,
    name: sale.data.name,
    shortName: sale.data.name,
    suburb: sale.data.suburb,
    status: "sold",
    lat,
    lng,
    x,
    y,
    href: `/track-record#${sale.id}`,
  };
}
