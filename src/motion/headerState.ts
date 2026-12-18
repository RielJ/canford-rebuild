import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

const SOLID_AT = 80;
const HIDE_AFTER = 600;

/**
 * MO-01 header-state. Over a photo the header is transparent; past 80 px it becomes the
 * limestone bar (colours via CSS on [data-state]). Scrolling down past 600 px hides it,
 * scrolling up brings it back. Reduced: the swap is instant and the header never hides.
 */
export const headerState: Recipe = (header, { reduced }) => {
  const overlay = header.dataset.overlay === "true";
  let hidden = false;
  /*
   * In-page anchors (#cta-appraisal, …) scroll down by design, which would hide the header
   * and leave the scroll-padding gap empty. Hold the header in view until that scroll ends.
   */
  let holdUntil = window.location.hash ? performance.now() + 1500 : 0;

  const setHidden = (next: boolean) => {
    if (next === hidden) return;
    hidden = next;
    gsap.to(header, {
      yPercent: next ? -100 : 0,
      duration: dur("base"),
      ease: ease(next ? "exit" : "standard"),
      overwrite: true,
    });
  };

  const apply = (y: number, direction: number) => {
    header.dataset.state = !overlay || y > SOLID_AT ? "solid" : "top";
    if (reduced) return;
    const keepVisible =
      performance.now() < holdUntil ||
      header.contains(document.activeElement) ||
      document.body.dataset.menuOpen === "true";
    setHidden(!keepVisible && direction > 0 && y > HIDE_AFTER);
  };

  apply(window.scrollY, 0);

  const trigger = ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => apply(self.scroll(), self.direction),
  });

  const onFocus = () => setHidden(false);
  header.addEventListener("focusin", onFocus);

  const onAnchor = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest("a[href*='#']") : null;
    if (!(link instanceof HTMLAnchorElement) || link.pathname !== window.location.pathname) return;
    holdUntil = performance.now() + 1500;
    setHidden(false);
  };
  const onHash = () => {
    holdUntil = performance.now() + 1500;
    setHidden(false);
  };
  document.addEventListener("click", onAnchor);
  window.addEventListener("hashchange", onHash);

  return () => {
    trigger.kill();
    header.removeEventListener("focusin", onFocus);
    document.removeEventListener("click", onAnchor);
    window.removeEventListener("hashchange", onHash);
    gsap.set(header, { clearProps: "transform" });
  };
};
