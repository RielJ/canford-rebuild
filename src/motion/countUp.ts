import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { dur, durationToken, ease, easeToken } from "./tokens";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

/** Decimal places in the authored value ("48.75" → 2). */
const decimalsOf = (value: string) => value.split(".")[1]?.length ?? 0;

/**
 * Format a tweened value for display, snapped to its unit: money keeps the authored decimals,
 * areas (`data-count-snap="10"`) snap to tens, everything else to whole numbers.
 */
export function formatCount(value: number, decimals: number, snap = 1): string {
  const snapped = snap > 1 ? Math.round(value / snap) * snap : value;
  return new Intl.NumberFormat("en-AU", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(snapped);
}

/**
 * MO-08 count-up. The number tweens from 0 to its value in tabular figures, once at 85 % in
 * view. The server-rendered text is the final value, so no-JS and reduced motion show it as is.
 *
 * Markup: <span data-motion="count-up" data-count-to="67.3" data-count-snap="10">67.3</span>
 * Options: `data-count-duration` and `data-count-ease` take motion tokens (default reveal ·
 * settle; the home hero total runs tide · tide). On a load moment (`data-motion-load`) it runs
 * at once instead of on scroll.
 */
export const countUp: Recipe = (el, { reduced, atRest }) => {
  if (reduced || atRest) return;
  const raw = el.dataset.countTo;
  if (!raw) return;
  const target = Number(raw);
  if (!Number.isFinite(target)) return;
  const decimals = decimalsOf(raw);
  const snap = Number(el.dataset.countSnap ?? 1);
  const finalText = el.textContent ?? "";
  const state = { v: 0 };
  const duration = durationToken(el.dataset.countDuration, "reveal");
  const easing = easeToken(el.dataset.countEase, "settle");
  const onLoad = el.hasAttribute("data-motion-load");

  el.textContent = formatCount(0, decimals, snap);
  gsap.to(state, {
    v: target,
    duration: dur(duration),
    ease: ease(easing),
    scrollTrigger: onLoad ? undefined : { trigger: el, start: "top 85%", once: true },
    onUpdate: () => {
      el.textContent = formatCount(state.v, decimals, snap);
    },
    onComplete: () => {
      el.textContent = finalText;
    },
  });

  return () => {
    el.textContent = finalText;
  };
};
