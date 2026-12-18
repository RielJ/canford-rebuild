/**
 * P2 sort options (the "Sort" dropdown in 4GZ-0). "Closing soonest" is the curated card order
 * (opportunities.json, 01 → 12), which is how the frames list the sites; the others reorder
 * the grid and list in the page script from `data-sort-*` attributes on each item.
 */
export const SORTS = [
  { value: "closing", label: "Closing soonest" },
  { value: "area", label: "Largest area" },
  { value: "name", label: "Name A to Z" },
] as const satisfies ReadonlyArray<{ value: string; label: string }>;

export type SortKey = (typeof SORTS)[number]["value"];

/** "6,120 m²" → 6120 and "18 ha" → 180000 for the Largest area sort; sites with no Area fact are 0 and sort last. */
export function areaOf(facts: ReadonlyArray<{ label: string; value: string }>): number {
  const value = facts.find((f) => f.label === "Area")?.value ?? "";
  const n = Number(value.replace(/[^\d.]/g, "")) * (/\bha\b/i.test(value) ? 10_000 : 1);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export const isSortKey = (v: string | null | undefined): v is SortKey => SORTS.some((s) => s.value === v);
