import { gsap } from "gsap";
import { dur, ease } from "./tokens";
import { type Recipe, unhide } from "./types";

/**
 * MO-02 hero-settle. Photo scales 1.08 → 1 and fades in; scrims fade in over 600 ms;
 * the glass card rises y 24 → 0 at 800 ms. Reduced: everything fades in 160 ms. At rest
 * (already played this session): shown as is.
 *
 * Markup: [data-hero-photo] (scaled), [data-hero-scrim] (any number), [data-hero-card].
 * Option on the hero: `data-settle-card-at` (ms, default 800). The home hero's signature
 * moment (DS 09 1XH-0) raises the card at 900.
 */
export const heroSettle: Recipe = (hero, { reduced, atRest }) => {
  const photo = hero.querySelector<HTMLElement>("[data-hero-photo]");
  const scrims = hero.querySelectorAll<HTMLElement>("[data-hero-scrim]");
  const cards = hero.querySelectorAll<HTMLElement>("[data-hero-card]");
  const all = [photo, ...scrims, ...cards].filter((n): n is HTMLElement => n !== null);
  for (const n of all) unhide(n);
  if (atRest) return;

  if (reduced) {
    gsap.from(all, { autoAlpha: 0, duration: dur("quick"), ease: "none" });
    return;
  }

  const from = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue("--motion-scale-hero-from"),
  );

  const cardAt = Number(hero.dataset.settleCardAt ?? 800) / 1000;

  const tl = gsap.timeline();
  if (photo) {
    tl.fromTo(
      photo,
      { scale: from || 1.08, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: dur("tide"), ease: ease("settle") },
      0,
    );
  }
  if (scrims.length) tl.from(scrims, { autoAlpha: 0, duration: 0.6, ease: "none" }, 0);
  if (cards.length) {
    // DS 09 storyboard: the sale card rises over `slow` (480 ms).
    tl.from(cards, { y: 24, autoAlpha: 0, duration: dur("slow"), ease: ease("settle") }, cardAt);
  }
  return;
};
