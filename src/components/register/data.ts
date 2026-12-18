import type { Opportunity } from "@/lib/opportunities";
import { STATUS_LABEL } from "@/lib/sites";

/**
 * P10 · Register (F7K-0 locked, FIZ-0 unlocked, GBX-0 phones), one page per opportunity. The site
 * name, suburb, status, land size and photo come from the opportunity entry. The reference, file
 * sizes, agreement clauses, prefilled buyer, signature note and the "will ring within one business
 * day" promise are placeholders (see the frame's "Placeholder data" thread); the agreement is
 * illustrative wording, not legal text.
 */

export const PHOTO_POSITION = "center 40%";

/** The unlocked state is kept per site, so signing for one site opens only that site. */
export const storageKey = (slug: string) => `cf-register-unlocked:${slug}`;

/** The summary card's facts for one site (placeholder reference). */
export function siteSummary(o: Opportunity, index: number) {
  const land = o.data.facts.find((f) => f.label === "Area") ?? o.data.facts[0];
  return {
    name: o.data.name,
    suburb: o.data.suburb,
    status: STATUS_LABEL[o.data.status],
    landLabel: land?.label === "Area" || !land ? "Land size" : land.label,
    land: land?.value ?? "",
    reference: `OM-${String(401 + index).padStart(4, "0")}`,
  };
}

export type SiteSummary = ReturnType<typeof siteSummary>;

export const BUYER_TYPES = [
  { value: "developer", label: "Developer" },
  { value: "investor", label: "Investor" },
  { value: "owner-occupier", label: "Owner-occupier" },
  { value: "adviser", label: "Adviser" },
];

/** Prefilled buyer (the frames show these filled in). */
export const PREFILL = {
  company: "Harbourline Developments",
  fullName: "Daniel Wright",
  email: "daniel@harbourline.com.au",
  phone: "0412 345 678",
  signed: "17 Dec 2026 at 10:42 AEST",
};

/** The documents the signature opens. `short` is the phone wording. */
export const DOCS = [
  {
    title: "Survey and title search",
    note: "Boundaries, easements and levels",
    short: "Boundaries, easements, levels",
    meta: "14 MB · PDF",
  },
  {
    title: "Zoning report",
    note: "Height, density and permitted uses",
    short: "Height, density, permitted uses",
    meta: "6 MB · PDF",
  },
  {
    title: "Comparable sales",
    note: "Twelve recent beachfront sales",
    short: "Twelve recent beachfront sales",
    meta: "3 MB · PDF",
  },
  {
    title: "Data room",
    note: "Plans, reports and the vendor Q&A",
    short: "Plans, reports and vendor Q&A",
    meta: "28 files",
  },
];

export const CLAUSES = [
  {
    title: "Confidential information",
    body: "Everything in the data room, and the fact that this site is for sale.",
  },
  { title: "Permitted use", body: "Only to decide whether to buy the site." },
  {
    title: "Sharing",
    body: "With your lawyers, lenders and advisers only, and only if they are bound on the same terms.",
  },
  {
    title: "No contact",
    body: "Do not approach the owner, tenants or neighbours. Every question goes through Canford.",
  },
  { title: "Term", body: "Two years from the date you sign." },
  { title: "Governing law", body: "Queensland. The courts of Queensland have jurisdiction." },
];

export const NEXT_STEPS = [
  { title: "Read the file", body: "The survey, zoning report and comparable sales are open now." },
  {
    title: "Your agent calls",
    body: "Roland Evans will ring within one business day to talk through the site.",
  },
  {
    title: "Inspect and bid",
    body: "Site visits are by appointment. Offers go to the vendor through Canford.",
  },
];
