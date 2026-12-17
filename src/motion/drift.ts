import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

/**
 * MO-09 drift. A photo layer (at least 20 % taller than its box) is scrubbed by scroll:
 * yPercent −8 → 8 across the band, or 0 → 12 on a hero (`data-motion-drift="hero"`).
 * Text never drifts. Reduced: static.
 */
export const drift: Recipe = (el, { reduced }) => {
  if (reduced) return;
  const box = el.parentElement ?? el;
  const hero = el.dataset.motionDrift === "hero";

  gsap.fromTo(
    el,
    { yPercent: hero ? 0 : -8 },
    {
      yPercent: hero ? 12 : 8,
      ease: "none",
      scrollTrigger: {
        trigger: box,
        start: hero ? "top top" : "top bottom",
        end: "bottom top",
        scrub: true,
      },
    },
  );
  return;
};
