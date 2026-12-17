import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

/**
 * GSAP reads timing from tokens.css at runtime, so one set of values drives CSS and JS,
 * and the reduced-motion overrides in tokens.css apply here too.
 */

const DURATIONS = ["instant", "quick", "base", "slow", "reveal", "tide"] as const;
const EASES = ["standard", "settle", "exit", "tide"] as const;
export type DurationToken = (typeof DURATIONS)[number];
export type EaseToken = (typeof EASES)[number];

/** A duration token named in markup (`data-*-duration`), or the fallback when absent or unknown. */
export function durationToken(value: string | undefined, fallback: DurationToken): DurationToken {
  return DURATIONS.find((t) => t === value) ?? fallback;
}

/** An ease token named in markup (`data-*-ease`), or the fallback when absent or unknown. */
export function easeToken(value: string | undefined, fallback: EaseToken): EaseToken {
  return EASES.find((t) => t === value) ?? fallback;
}

gsap.registerPlugin(CustomEase);

const read = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Duration token in seconds. */
export function dur(token: DurationToken): number {
  const raw = read(`--duration-${token}`);
  const n = Number.parseFloat(raw);
  return raw.endsWith("ms") ? n / 1000 : n;
}

const created = new Set<EaseToken>();

/** Named GSAP ease built from the token's cubic-bezier. */
export function ease(token: EaseToken): string {
  const id = `tm-${token}`;
  if (!created.has(token)) {
    const match = read(`--ease-${token}`).match(/cubic-bezier\(([^)]+)\)/);
    if (!match?.[1]) return "power2.out";
    CustomEase.create(id, match[1].replace(/\s+/g, ""));
    created.add(token);
  }
  return id;
}

/** Stagger between items (seconds), from --motion-stagger. */
export function stagger(): number {
  return Number.parseFloat(read("--motion-stagger")) / 1000 || 0;
}

/** A pixel distance token (sm 8, md 24, lg 48). */
export function distance(size: "sm" | "md" | "lg"): number {
  return Number.parseFloat(read(`--motion-distance-${size}`)) || 0;
}
