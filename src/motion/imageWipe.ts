import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

/**
 * MO-05 image-wipe. The image box opens top to bottom, clip-path inset(0 0 100% 0) → inset(0),
 * once at 80 % in view; [data-wipe-follow] (the glass panel on it) fades up 200 ms later.
 * Reduced: fade.
 */
export const imageWipe: Recipe = (el, { reduced }) => {
  const follow = el.querySelectorAll<HTMLElement>("[data-wipe-follow]");
  const scrollTrigger = { trigger: el, start: "top 80%", once: true };

  if (reduced) {
    gsap.from([el, ...follow], { autoAlpha: 0, duration: dur("quick"), scrollTrigger });
    return;
  }

  const tl = gsap.timeline({ scrollTrigger });
  tl.fromTo(
    el,
    { clipPath: "inset(0% 0% 100% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: dur("tide"), ease: ease("settle") },
  );
  if (follow.length) {
    tl.from(follow, { autoAlpha: 0, y: 16, duration: dur("reveal"), ease: ease("settle") }, 0.2);
  }
  return;
};
