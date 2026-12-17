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
    const keepVisible = header.contains(document.activeElement) || document.body.dataset.menuOpen === "true";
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

  return () => {
    trigger.kill();
    header.removeEventListener("focusin", onFocus);
    gsap.set(header, { clearProps: "transform" });
  };
};
