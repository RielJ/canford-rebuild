import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

const LABEL_STAGGER = 0.08;

/**
 * MO-07 path-draw. SVG strokes ([data-path]) draw around a parcel or along a route
 * (stroke-dashoffset length → 0, `tide`), then [data-path-label] labels fade in one by one,
 * stagger 80 ms. On a hero (`data-motion-load`, optional `data-motion-delay` in ms) it plays on
 * load; otherwise once at 75 % in view. Reduced: drawn at rest (no animation at all).
 *
 * Markup: wrapper[data-motion="path-draw"] containing svg path/line/polyline elements marked
 * [data-path] (strokes are visible with no script) and optional [data-path-label].
 */
export const pathDraw: Recipe = (el, { reduced }) => {
  if (reduced) return;
  const paths = [...el.querySelectorAll<SVGGeometryElement>("[data-path]")];
  const labels = el.querySelectorAll<HTMLElement | SVGElement>("[data-path-label]");
  if (!paths.length) return;

  const lengths = paths.map((p) => p.getTotalLength());
  paths.forEach((p, i) => {
    p.style.strokeDasharray = String(lengths[i]);
  });

  const onLoad = el.hasAttribute("data-motion-load");
  const delay = Number(el.dataset.motionDelay ?? 300) / 1000;
  const tl = gsap.timeline({
    delay: onLoad ? delay : 0,
    scrollTrigger: onLoad ? undefined : { trigger: el, start: "top 75%", once: true },
  });
  paths.forEach((p, i) => {
    tl.fromTo(
      p,
      { strokeDashoffset: lengths[i] },
      {
        strokeDashoffset: 0,
        duration: dur("tide"),
        ease: ease("tide"),
        clearProps: "strokeDasharray,strokeDashoffset",
      },
      0,
    );
  });
  if (labels.length) {
    tl.from(labels, { autoAlpha: 0, duration: dur("base"), ease: "none", stagger: LABEL_STAGGER }, ">-0.1");
  }

  return () => {
    for (const p of paths) {
      p.style.strokeDasharray = "";
      p.style.strokeDashoffset = "";
    }
  };
};
