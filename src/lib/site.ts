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
} as const;

export const CONCEPT_NOTE =
  "Concept redesign by Riel Bulaybulay. Not affiliated with Canford Estate Agents. Listings and figures marked as examples are placeholders.";

/** True when `path` is the nav item or sits under it. */
export function isCurrent(path: string, href: string): boolean {
  const clean = path.replace(/\/$/, "") || "/";
  return clean === href || clean.startsWith(`${href}/`);
}
