import { type CollectionEntry, getCollection } from "astro:content";
import { countTarget, formatMillions, millionsFigure } from "./format";

export type Sale = CollectionEntry<"sales">;

/** The six milestone sales in ledger order (01 → 06). */
export async function getSales(): Promise<Sale[]> {
  const all = await getCollection("sales");
  return all.sort((a, b) => a.id.localeCompare(b.id));
}

/** Sum of the public prices only, in $ millions, rounded to cents of a million. */
export function disclosedTotalM(sales: Sale[]): number {
  const cents = sales.reduce((sum, s) => sum + Math.round((s.data.priceM ?? 0) * 100), 0);
  return cents / 100;
}

/** What a sale shows in its price slot: the price, or the designs' stand-in when undisclosed. */
export type PriceSlot =
  | { kind: "price"; value: string; figure: string; label: string; countTo: string }
  | { kind: "undisclosed"; value: string; label: string };

export function priceSlot(sale: Sale): PriceSlot {
  const { priceM, undisclosed } = sale.data;
  if (priceM !== undefined) {
    return {
      kind: "price",
      value: formatMillions(priceM),
      figure: millionsFigure(priceM),
      label: "Sale price",
      countTo: countTarget(priceM),
    };
  }
  // The schema guarantees `undisclosed` when there is no price.
  const fallback = undisclosed ?? { value: "Undisclosed", label: "Price undisclosed" };
  return { kind: "undisclosed", ...fallback };
}

/**
 * Text on a sale's hero pin chip: the price, else the pin's own label, else "Undisclosed".
 * Phone chips are number-only when there is no price (P1 mobile, pin 04).
 */
export function pinLabel(sale: Sale): { text: string; hasPrice: boolean } {
  const { priceM, pin } = sale.data;
  if (priceM !== undefined) return { text: formatMillions(priceM), hasPrice: true };
  return { text: pin.label ?? "Undisclosed", hasPrice: false };
}

/** Short status line on glass: "Sold · Collective sale", or "Sold" when the method is not public. */
export function soldLine(sale: Sale): string {
  return sale.data.method ? `Sold · ${sale.data.method}` : "Sold";
}
