import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

const BATCH_MAX = 6;

/**
 * MO-04 reveal. Items rise y 24 → 0 and fade in, in batches of at most six, stagger 80 ms,
 * once at 85 % in view. Items are [data-reveal] descendants, or the direct children.
 * `data-motion-distance` overrides the 24 px rise (16–40 in the spec). Reduced: fade 160 ms.
 * On a load moment (`data-motion-load`, e.g. rows in a hero card) every item plays from load
 * after `data-motion-delay` ms, without waiting for scroll: a VH-1 hero can put rows below 85 %.
 */
export const reveal: Recipe = (el, { reduced }) => {
  const marked = el.querySelectorAll<HTMLElement>("[data-reveal]");
  const items = marked.length ? [...marked] : ([...el.children] as HTMLElement[]);
  if (!items.length) return;
  const distance = Number(el.dataset.motionDistance ?? 24);

  gsap.set(items, reduced ? { autoAlpha: 0 } : { autoAlpha: 0, y: distance });

  if (el.hasAttribute("data-motion-load")) {
    const tween = gsap.to(
      items,
      reduced
        ? { autoAlpha: 1, duration: dur("quick"), ease: "none" }
        : {
            autoAlpha: 1,
            y: 0,
            duration: dur("reveal"),
            ease: ease("settle"),
            stagger: 0.08,
            delay: Number(el.dataset.motionDelay ?? 0) / 1000,
          },
    );
    return () => {
      tween.kill();
    };
  }

  const triggers = ScrollTrigger.batch(items, {
    start: "top 85%",
    once: true,
    batchMax: BATCH_MAX,
    onEnter: (batch) =>
      gsap.to(
        batch,
        reduced
          ? { autoAlpha: 1, duration: dur("quick"), ease: "none" }
          : { autoAlpha: 1, y: 0, duration: dur("reveal"), ease: ease("settle"), stagger: 0.08 },
      ),
  });

  return () => {
    for (const t of triggers) t.kill();
  };
};
