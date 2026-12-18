import { gsap } from "gsap";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

/**
 * Sticky CTA bar (docs/component-inventory.md §3.1). The bar leaves (yPercent 0 → 100, 240 ms)
 * while the element named by `data-sticky-target` is on screen and returns when it is not.
 * `data-sticky-delay="1.2"` makes it slide up that many seconds after load (P5, after the hero
 * settles). Reduced: no movement; the bar is present at rest and simply disappears over its target.
 */
export const stickyCta: Recipe = (bar, { reduced }) => {
  const selector = bar.dataset.stickyTarget;
  const target = selector ? document.querySelector(selector) : null;
  const delay = Number(bar.dataset.stickyDelay ?? 0);
  let away = false;
  let entered = !(delay > 0) || reduced;

  const apply = (animate: boolean) => {
    if (!entered) return;
    if (reduced || !animate) {
      bar.toggleAttribute("data-away", away);
      gsap.set(bar, { yPercent: away ? 100 : 0 });
      return;
    }
    if (!away) bar.removeAttribute("data-away");
    gsap.to(bar, {
      yPercent: away ? 100 : 0,
      duration: dur("base"),
      ease: ease("standard"),
      overwrite: true,
      onComplete: () => {
        if (away) bar.setAttribute("data-away", "");
      },
    });
  };

  let call: gsap.core.Tween | undefined;
  if (!entered) {
    gsap.set(bar, { yPercent: 100 });
    call = gsap.delayedCall(delay, () => {
      entered = true;
      apply(true);
    });
  }

  let io: IntersectionObserver | undefined;
  if (target) {
    io = new IntersectionObserver(([entry]) => {
      away = Boolean(entry?.isIntersecting);
      apply(true);
    });
    io.observe(target);
  }

  return () => {
    io?.disconnect();
    call?.kill();
    gsap.killTweensOf(bar);
    gsap.set(bar, { clearProps: "transform" });
    bar.removeAttribute("data-away");
  };
};
