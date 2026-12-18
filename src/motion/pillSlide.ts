import { gsap } from "gsap";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

/**
 * MO-14 pill-slide. One background pill slides to the chosen option (chips, tabs, view toggle);
 * the option's label colour swaps under it. Reduced: the pill jumps.
 *
 * Markup: the `ChipGroup` component (`data-chip-group`), or any element holding options marked
 * `data-pill-option` that carry `aria-pressed`, `aria-selected`, `aria-checked` or a checked radio.
 * Toggle rows (`aria-pressed` buttons) slide only when `data-chip-exclusive`; otherwise each chip
 * fills itself and the recipe just keeps `aria-pressed` in step.
 * Emits a bubbling `chipchange` event on the group, `detail: { name, values }`, which MO-15 filter
 * and islands listen to.
 */

export type ChipChangeDetail = { name: string; values: string[] };

const OPTION = "label, button[data-chip-value], [data-pill-option]";

function isActive(option: HTMLElement): boolean {
  if (option.matches('[aria-pressed="true"], [aria-selected="true"], [aria-checked="true"], [data-active]')) {
    return true;
  }
  return option.querySelector<HTMLInputElement>('input[type="radio"]')?.checked ?? false;
}

export const pillSlide: Recipe = (group, { reduced }) => {
  const options = (): HTMLElement[] =>
    [...group.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el.matches(OPTION));
  const name = group.dataset.chipGroup ?? "";
  const hasRadios = group.querySelector('input[type="radio"]') !== null;
  const slides =
    hasRadios || group.hasAttribute("data-chip-exclusive") || group.querySelector("[data-pill-option]");

  const values = (): string[] =>
    options()
      .filter(isActive)
      .map((o) => o.dataset.chipValue ?? o.querySelector<HTMLInputElement>("input")?.value ?? "");
  const emit = () =>
    group.dispatchEvent(
      new CustomEvent<ChipChangeDetail>("chipchange", { bubbles: true, detail: { name, values: values() } }),
    );

  /* Keep toggle buttons in step. */
  const onClick = (event: Event) => {
    const button = (event.target as Element).closest<HTMLElement>("button[data-chip-value]");
    if (!button || !group.contains(button)) return;
    const pressed = button.getAttribute("aria-pressed") === "true";
    if (slides) {
      if (pressed) return;
      for (const o of options()) o.setAttribute("aria-pressed", String(o === button));
    } else {
      button.setAttribute("aria-pressed", String(!pressed));
    }
    emit();
    if (slides) place(true);
  };
  const onChange = (event: Event) => {
    if ((event.target as Element).matches('input[type="radio"]')) {
      emit();
      place(true);
    }
  };
  group.addEventListener("click", onClick);
  group.addEventListener("change", onChange);

  if (!slides) {
    return () => {
      group.removeEventListener("click", onClick);
      group.removeEventListener("change", onChange);
    };
  }

  const madeRelative = getComputedStyle(group).position === "static";
  if (madeRelative) group.style.position = "relative";
  const pill = document.createElement("span");
  pill.setAttribute("data-pill", "");
  pill.setAttribute("aria-hidden", "true");
  const legend = group.querySelector(":scope > legend");
  if (legend) legend.after(pill);
  else group.prepend(pill);
  group.setAttribute("data-pill-ready", "");

  function place(animate: boolean) {
    const active = options().find(isActive);
    if (!active || active.offsetWidth === 0) {
      gsap.set(pill, { opacity: 0 });
      return;
    }
    const box = {
      x: active.offsetLeft,
      y: active.offsetTop,
      width: active.offsetWidth,
      height: active.offsetHeight,
    };
    if (animate && !reduced) {
      gsap.to(pill, { ...box, opacity: 1, duration: dur("base"), ease: ease("standard"), overwrite: true });
    } else {
      gsap.set(pill, { ...box, opacity: 1 });
    }
  }
  place(false);

  const ro = new ResizeObserver(() => place(false));
  ro.observe(group);
  for (const o of options()) ro.observe(o);

  return () => {
    group.removeEventListener("click", onClick);
    group.removeEventListener("change", onChange);
    ro.disconnect();
    gsap.killTweensOf(pill);
    pill.remove();
    group.removeAttribute("data-pill-ready");
    if (madeRelative) group.style.position = "";
  };
};
