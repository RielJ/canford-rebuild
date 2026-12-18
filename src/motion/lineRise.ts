import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { distance, dur, ease } from "./tokens";
import { type Recipe, unhide } from "./types";

gsap.registerPlugin(ScrollTrigger, SplitText);

const LINE_STAGGER = 0.09;
const FOLLOW_DELAY = 0.2;

/**
 * MO-03 line-rise. The heading splits into masked lines that rise yPercent 110 → 0,
 * stagger 90 ms; [data-follow] copy fades up 200 ms after the last line starts.
 * On a hero (`data-motion-load`) it plays 300 ms after load (`data-motion-delay` overrides),
 * otherwise once at 80 % in view. Reduced: fade only.
 *
 * `data-line-rise="lift"`: the heading rises 24 px (distance md) and fades as one block, unmasked.
 * The home hero's signature moment uses it (DS 09 1XH-0: "Headline rises 24 px + fade").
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
  const delay = onLoad ? Number(el.dataset.motionDelay ?? 300) / 1000 : 0;

  if (reduced) {
    gsap.from([heading, ...follow], {
      autoAlpha: 0,
      duration: dur("quick"),
      ease: "none",
      scrollTrigger: trigger,
    });
    return;
  }

  if (el.dataset.lineRise === "lift") {
    const tl = gsap.timeline({ delay, scrollTrigger: trigger });
    tl.from(heading, { y: distance("md"), autoAlpha: 0, duration: dur("reveal"), ease: ease("settle") });
    if (follow.length) {
      tl.from(follow, { autoAlpha: 0, y: 12, duration: dur("reveal"), ease: ease("settle") }, FOLLOW_DELAY);
    }
    return () => tl.kill();
  }

  // autoSplit re-splits on every width change. Once the rise has started, a re-split only
  // re-wraps the lines at rest: building a new `once` trigger here would fire and kill itself
  // inside ScrollTrigger's resize refresh (TypeError reading 'end') and replay the heading.
  let started = false;
  const split = SplitText.create(heading, {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    onSplit(self) {
      if (started) return;
      const tl = gsap.timeline({
        delay,
        scrollTrigger: trigger,
        onStart: () => {
          started = true;
        },
      });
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
