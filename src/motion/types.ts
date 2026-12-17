export type MotionContext = {
  /** prefers-reduced-motion: reduce. Follow the recipe's "Reduced" column. */
  reduced: boolean;
  /**
   * The element sits in a `[data-motion-session]` moment that already played this session
   * (DS 09: the home hero plays once per session). Load-time recipes show their end state.
   */
  atRest: boolean;
};

/**
 * One catalogue recipe (DS 09). Runs inside a gsap.matchMedia context, so tweens and
 * ScrollTriggers it creates are reverted automatically; return a cleanup for anything else
 * (event listeners, observers).
 */
export type Recipe = (el: HTMLElement, ctx: MotionContext) => undefined | (() => void);

/** Make an element hidden by `data-motion-prehide` visible again before animating it. */
export function unhide(el: Element): void {
  (el as HTMLElement).style.visibility = "visible";
}
