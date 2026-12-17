import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

const RULE_STAGGER = 0.12;

/**
 * MO-06 rule-draw. [data-rule] hairlines scale from the left (scaleX 0 → 1), stagger 120 ms;
 * the matching [data-rule-text] follows, y 12 → 0. Once at 80 % in view.
 * Reduced: drawn at rest (no animation at all).
 */
export const ruleDraw: Recipe = (el, { reduced }) => {
  if (reduced) return;
  const rules = el.querySelectorAll<HTMLElement>("[data-rule]");
  const texts = el.querySelectorAll<HTMLElement>("[data-rule-text]");
  if (!rules.length) return;

  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 80%", once: true } });
  tl.from(rules, {
    scaleX: 0,
    transformOrigin: "left center",
    duration: dur("reveal"),
    ease: ease("settle"),
    stagger: RULE_STAGGER,
  });
  if (texts.length) {
    tl.from(
      texts,
      { y: 12, autoAlpha: 0, duration: dur("reveal"), ease: ease("settle"), stagger: RULE_STAGGER },
      0.1,
    );
  }
  return;
};
