import { type CollectionEntry, getCollection } from "astro:content";
import partnersRaw from "@/content/partners.json";
import teamRaw from "@/content/team.json";

export type Person = CollectionEntry<"team">;
export type Partner = CollectionEntry<"partners">;

/** Collections from a `file` loader come back in store order, so put them back in file order. */
const inFileOrder = <T extends { id: string }>(items: T[], order: { id: string }[]): T[] => {
  const ids = order.map((o) => o.id);
  return [...items].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
};

/** All eight people in the designs' order (P9 O1N-0). */
export async function getTeam(): Promise<Person[]> {
  return inFileOrder(await getCollection("team"), teamRaw);
}

/** The four people on the contact page: the first four, who have direct lines (P11 R4A-0). */
export async function getContactTeam(): Promise<Person[]> {
  return (await getTeam()).filter((p) => p.data.directLine).slice(0, 4);
}

/** The seventeen partner logos in the designs' order. */
export async function getPartners(): Promise<Partner[]> {
  return inFileOrder(await getCollection("partners"), partnersRaw);
}
