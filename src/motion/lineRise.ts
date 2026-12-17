import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { dur, ease } from "./tokens";
import { type Recipe, unhide } from "./types";

gsap.registerPlugin(ScrollTrigger, SplitText);

const LINE_STAGGER = 0.09;
const FOLLOW_DELAY = 0.2;

/**
 * MO-03 line-rise. The heading splits into masked lines that rise yPercent 110 → 0,
 * stagger 90 ms; [data-follow] copy fades up 200 ms after the last line starts.
 * On a hero (`data-motion-load`) it plays 300 ms after load, otherwise once at 80 % in view.
 * Reduced: fade only.
 *
 * Markup: wrapper[data-motion="line-rise"] > [data-split] heading + optional [data-follow].
 */
export const lineRise: Recipe = (el, { reduced, atRest }) => {
  const heading = el.matches("[data-split]") ? el : el.querySelector<HTMLElement>("[data-split]");
  const follow = el.querySelectorAll<HTMLElement>("[data-follow]");
  const onLoad = el.hasAttribute("data-motion-load");
  unhide(el);
  if (!heading || (onLoad && atRest)) return;

  const trigger = onLoad ? undefined : { trigger: el, start: "top 80%", once: true };

  if (reduced) {
    gsap.from([heading, ...follow], {
      autoAlpha: 0,
      duration: dur("quick"),
      ease: "none",
      scrollTrigger: trigger,
    });
    return;
  }

  const split = SplitText.create(heading, {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    onSplit(self) {
      const tl = gsap.timeline({ delay: onLoad ? 0.3 : 0, scrollTrigger: trigger });
      tl.from(self.lines, {
        yPercent: 110,
        duration: dur("reveal"),
        ease: ease("settle"),
        stagger: LINE_STAGGER,
      });
      if (follow.length) {
        tl.from(
          follow,
          { autoAlpha: 0, y: 12, duration: dur("reveal"), ease: ease("settle") },
          FOLLOW_DELAY + (self.lines.length - 1) * LINE_STAGGER,
        );
      }
      return tl;
    },
  });

  return () => split.revert();
};
