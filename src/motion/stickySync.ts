import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

/**
 * MO-10 sticky-sync. A panel stays in view beside a scrolling column by CSS `position: sticky`
 * (no JS pinning). One ScrollTrigger per row reports the active row: the row gets
 * `data-active`, and the panel elements with the same `data-sync-key` get it too, plus
 * `aria-current="true"`. The recipe also sets `data-sync-index` on the root.
 * Same with reduced motion (it moves nothing).
 *
 * Markup: root[data-motion="sticky-sync"] > rows [data-sync-row][data-sync-key] and targets
 * [data-sync-target][data-sync-key] (the sticky panel's matching parts). `data-sync-start`
 * (default "top 55%") is the line a row crosses to become active.
 */
export const stickySync: Recipe = (el) => {
  const rows = [...el.querySelectorAll<HTMLElement>("[data-sync-row]")];
  const targets = [...el.querySelectorAll<HTMLElement>("[data-sync-target]")];
  if (!rows.length) return;
  const start = el.dataset.syncStart ?? "top 55%";

  const activate = (row: HTMLElement) => {
    const key = row.dataset.syncKey;
    for (const r of rows) r.toggleAttribute("data-active", r === row);
    for (const t of targets) {
      const on = t.dataset.syncKey === key;
      t.toggleAttribute("data-active", on);
      if (on) t.setAttribute("aria-current", "true");
      else t.removeAttribute("aria-current");
    }
    el.dataset.syncIndex = String(rows.indexOf(row));
  };

  rows.forEach((row) => {
    ScrollTrigger.create({
      trigger: row,
      start,
      end: "bottom 55%",
      onToggle: (self) => {
        if (self.isActive) activate(row);
      },
    });
  });
  // Initial state: the first row.
  if (rows[0]) activate(rows[0]);

  return () => {
    for (const r of rows) r.removeAttribute("data-active");
    for (const t of targets) {
      t.removeAttribute("data-active");
      t.removeAttribute("aria-current");
    }
    delete el.dataset.syncIndex;
  };
};
