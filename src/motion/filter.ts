import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { formatCount } from "./countUp";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

gsap.registerPlugin(Flip);

/**
 * MO-15 filter. Two modes on `data-filter-mode`:
 * - `dim` (default): non-matches fade to 0.14 and leave the tab order (`inert`).
 * - `flip`: non-matches leave (fade, y 8) and the grid re-flows with GSAP Flip.
 * Reduced: instant, no movement.
 *
 * Markup: `<div data-motion="filter" data-filter-mode="flip">` holding `[data-filter-item]`
 * elements tagged per group with `data-filter-<group>="a b"` (a space-separated list of values).
 * Controls are `ChipGroup`s whose `name` is the group; their `chipchange` events (MO-14) drive it.
 * They may sit inside the root or inside the nearest `[data-filter-scope]` ancestor. The value
 * `all`, or nothing chosen, means no constraint. `[data-filter-count]` elements show the number of
 * matches (counted, MO-08); `[data-filter-empty]` shows when nothing matches.
 */

const DIM = 0.14;

export const filter: Recipe = (root, { reduced }) => {
  const scope = root.closest<HTMLElement>("[data-filter-scope]") ?? root;
  const flip = root.dataset.filterMode === "flip";
  const items = [...root.querySelectorAll<HTMLElement>("[data-filter-item]")];
  const active = new Map<string, string[]>();
  const counts = [...scope.querySelectorAll<HTMLElement>("[data-filter-count]")];
  const empties = [...scope.querySelectorAll<HTMLElement>("[data-filter-empty]")];

  const readGroup = (group: HTMLElement) => {
    const name = group.dataset.chipGroup;
    if (!name) return;
    const values = [...group.querySelectorAll<HTMLElement>('[aria-pressed="true"], input:checked')].map(
      (el) => (el instanceof HTMLInputElement ? el.value : (el.dataset.chipValue ?? "")),
    );
    active.set(name, values);
  };
  for (const group of scope.querySelectorAll<HTMLElement>("[data-chip-group]")) readGroup(group);

  const matches = (item: HTMLElement): boolean => {
    for (const [name, values] of active) {
      if (values.length === 0 || values.includes("all")) continue;
      const own = (item.getAttribute(`data-filter-${name}`) ?? "").split(/\s+/);
      if (!values.some((v) => own.includes(v))) return false;
    }
    return true;
  };

  let shown = items.length;
  const setCounts = (n: number, animate: boolean) => {
    for (const el of counts) {
      if (!animate || reduced) {
        el.textContent = formatCount(n, 0);
        continue;
      }
      const state = { v: Number(el.dataset.countFrom ?? shown) };
      gsap.to(state, {
        v: n,
        duration: dur("base"),
        ease: ease("standard"),
        overwrite: "auto",
        onUpdate: () => {
          el.textContent = formatCount(Math.round(state.v), 0);
        },
      });
    }
  };

  const apply = (animate: boolean) => {
    const keep = items.filter(matches);
    for (const el of empties) el.hidden = keep.length > 0;
    const instant = !animate || reduced;
    if (flip) {
      const state = Flip.getState(items);
      for (const item of items) item.hidden = !keep.includes(item);
      if (!instant) {
        Flip.from(state, {
          duration: dur("base"),
          ease: ease("standard"),
          absolute: true,
          onEnter: (els) =>
            gsap.fromTo(
              els,
              { opacity: 0, y: 8 },
              {
                opacity: 1,
                y: 0,
                duration: dur("base"),
                ease: ease("standard"),
                clearProps: "opacity,transform",
              },
            ),
          onLeave: (els) => gsap.to(els, { opacity: 0, y: 8, duration: dur("base"), ease: ease("standard") }),
        });
      }
    } else {
      for (const item of items) {
        const on = keep.includes(item);
        item.toggleAttribute("inert", !on);
        gsap.killTweensOf(item);
        if (instant) gsap.set(item, { opacity: on ? 1 : DIM });
        else gsap.to(item, { opacity: on ? 1 : DIM, duration: dur("base"), ease: ease("standard") });
      }
    }
    setCounts(keep.length, animate);
    shown = keep.length;
    root.dispatchEvent(new CustomEvent("filterchange", { bubbles: true, detail: { count: keep.length } }));
  };

  const onChange = (event: Event) => {
    const group = (event.target as Element).closest<HTMLElement>("[data-chip-group]");
    if (!group) return;
    readGroup(group);
    apply(true);
  };
  scope.addEventListener("chipchange", onChange);
  apply(false);

  return () => {
    scope.removeEventListener("chipchange", onChange);
    for (const item of items) {
      gsap.killTweensOf(item);
      gsap.set(item, { clearProps: "opacity,transform" });
      item.hidden = false;
      item.removeAttribute("inert");
    }
    for (const el of empties) el.hidden = true;
  };
};
