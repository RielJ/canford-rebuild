import type { OPPORTUNITY_STATUSES, OPPORTUNITY_TYPES } from "@/content.config";
import { pad2 } from "./format";

/**
 * Browser-safe map site types and labels. Nothing here imports `astro:content`, so islands
 * (MapView) can use it; the collection helpers live in opportunities.ts.
 */
export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number];
export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number];
/** What a map marker can show: a listing's status, or a milestone sale. */
export type SiteStatus = OpportunityStatus | "sold";

/** Radius of the approximate area drawn for an off-market site (the prompt: 1.5 km). */
export const OFF_MARKET_RADIUS_KM = 1.5;

export const STATUS_LABEL: Record<OpportunityStatus, string> = {
  eoi: "Open for EOI",
  offer: "Under offer",
  off: "Off-market",
};

export const SITE_STATUS_LABEL: Record<SiteStatus, string> = { ...STATUS_LABEL, sold: "Sold" };

export const TYPE_LABEL: Record<OpportunityType, string> = {
  development: "Development sites",
  collective: "Collective sales",
  whole: "Whole buildings",
};

/** What a map needs per site. Plain data, so an island can take it as props. */
export type MapSite = {
  id: string;
  /** 1-based number in card order. */
  number: number;
  name: string;
  /** Short label for the active pill ("Lot 7, Kirkwood Rd"). */
  shortName: string;
  suburb: string;
  status: SiteStatus;
  lat: number;
  lng: number;
  /** Position on the static map, in % of the 1440 × 960 image. */
  x: number;
  y: number;
  /** Off-market: radius of the approximate area, in px on the 1x static map. */
  areaRadiusPx?: number;
  /** Off-market: radius in km. */
  areaKm?: number;
  /** URL of the 28 px tooltip thumbnail. Off-market sites have none. */
  thumb?: string;
  /** Where Enter opens the site. */
  href: string;
};

/** "Lot 7, Kirkwood Road" → "Lot 7, Kirkwood Rd". */
export const shortName = (name: string) => name.replace(/\bRoad\b/, "Rd").replace(/\bDrive\b/, "Dr");

/** Accessible name of a marker: number, name, place and status. */
export function siteLabel(s: MapSite): string {
  const where = s.status === "off" ? `${s.suburb}, approximate area` : s.suburb;
  return `Site ${pad2(s.number)}: ${s.name}, ${where}, ${SITE_STATUS_LABEL[s.status].toLowerCase()}`;
}
