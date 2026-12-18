import { type CollectionEntry, getCollection } from "astro:content";

export type Insight = CollectionEntry<"insights">;
export type InsightTopic = Insight["data"]["topic"];

export const TOPIC_LABEL: Record<InsightTopic, string> = {
  "market-reports": "Market reports",
  "planning-zoning": "Planning & zoning",
  "collective-sales": "Collective sales",
  "case-studies": "Case studies",
};

/** Newest first. The featured report is returned separately by `getFeaturedInsight`. */
export async function getInsights(): Promise<Insight[]> {
  const all = await getCollection("insights");
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}

export async function getFeaturedInsight(): Promise<Insight | undefined> {
  return (await getInsights()).find((i) => i.data.featured);
}

/** The cards below the featured report. */
export async function getInsightCards(): Promise<Insight[]> {
  return (await getInsights()).filter((i) => !i.data.featured);
}

/** Articles on other topics first, then the same topic, excluding `current`. */
export async function getRelatedInsights(current: Insight, count = 3): Promise<Insight[]> {
  const others = (await getInsights()).filter((i) => i.id !== current.id && !i.data.featured);
  const same = others.filter((i) => i.data.topic === current.data.topic);
  return [...same, ...others.filter((i) => !same.includes(i))].slice(0, count);
}

const DATE = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "25 Nov 2026 · 9 min read" */
export function insightMeta(i: Insight): string {
  return `${DATE.format(i.data.date)} · ${i.data.readMinutes} min read`;
}

export const insightDate = (i: Insight) => DATE.format(i.data.date);
