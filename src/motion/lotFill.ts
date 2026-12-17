import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { formatCount } from "./countUp";
import { ease } from "./tokens";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

const LOT_STAGGER = 0.008;

/**
 * MO-12 lot-fill. Sold lots ([data-lot-fill], in sale order) fill limestone one after another,
 * stagger 8 ms, once at 70 % in view; [data-lot-count] counts alongside.
 * Reduced: filled at rest.
 */
export const lotFill: Recipe = (el, { reduced }) => {
  if (reduced) return;
  const fills = el.querySelectorAll<HTMLElement>("[data-lot-fill]");
  if (!fills.length) return;
  const counters = el.querySelectorAll<HTMLElement>("[data-lot-count]");
  const total = fills.length * LOT_STAGGER + 0.24;

  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 70%", once: true } });
  tl.from(fills, { autoAlpha: 0, duration: 0.24, ease: "none", stagger: LOT_STAGGER }, 0);

  for (const counter of counters) {
    const final = counter.textContent ?? "";
    const state = { v: 0 };
    tl.fromTo(
      state,
      { v: 0 },
      {
        v: fills.length,
        duration: total,
        ease: ease("standard"),
        onUpdate: () => {
          counter.textContent = formatCount(state.v, 0);
        },
        onComplete: () => {
          counter.textContent = final;
        },
      },
      0,
    );
  }
  return;
};
