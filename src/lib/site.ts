export const NAV = [
  { href: "/opportunities", label: "Opportunities" },
  { href: "/track-record", label: "Track record" },
  { href: "/sell-with-us", label: "Sell with us" },
  { href: "/insights", label: "Insights" },
  { href: "/about", label: "About" },
] as const;

export const OFFICE = {
  phone: "07 5538 8835",
  email: "info@canford.au",
  street: "Thomas Drive",
  locality: "Chevron Island QLD 4217",
  /** Opening hours (P9 O5C-0, P11 R22-0 / R23-0 / R1K-0). Placeholder times from the P11 thread. */
  hours: {
    summary: "Mon to Fri 8:30am to 5:30pm · Sat 9am to 1pm · Sun by appointment",
    weekdays: "Mon to Fri · 8:30am to 5:30pm",
    weekend: "Sat · 9am to 1pm · Sun by appointment",
    /** Status line beside the live dot (MO-20). */
    openToday: "Open today · 8:30 to 5:30",
  },
  /** The map marker: Chevron Island, not a surveyed address (P11 thread). */
  coords: { lat: -27.9995, lng: 153.4235 },
} as const;

/** `tel:` link target for a phone number as written ("07 5538 8835" → "+61755388835"). */
export function telHref(phone: string): string {
  return `tel:+61${phone.replace(/\D/g, "").replace(/^0/, "")}`;
}

export const CONCEPT_NOTE =
  "Concept redesign by Riel Bulaybulay. Not affiliated with Canford Estate Agents. Listings and figures marked as examples are placeholders.";

/** True when `path` is the nav item or sits under it. */
export function isCurrent(path: string, href: string): boolean {
  const clean = path.replace(/\/$/, "") || "/";
  return clean === href || clean.startsWith(`${href}/`);
}
