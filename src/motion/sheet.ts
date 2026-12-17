import type { Recipe } from "./types";

const SWIPE_PX = 32;

/**
 * Bottom sheet over a photo or map (P1 hero, mobile). A swipe down on the sheet's handle area
 * collapses it to its peek; a swipe up or a tap on the grabber opens it again. The body
 * collapses with grid rows 0fr ↔ 1fr (the MO-18 technique), so it costs no JS animation.
 *
 * Markup: root[data-motion="sheet"] > [data-sheet-handle] (swipe area, holds the
 * button[data-sheet-toggle]) + [data-sheet-body]. State: `data-collapsed` on the root, and
 * `aria-expanded` on the toggle. `data-sheet-media` limits it (default: below lg).
 */
export const sheet: Recipe = (root) => {
  const toggle = root.querySelector<HTMLButtonElement>("[data-sheet-toggle]");
  const handle = root.querySelector<HTMLElement>("[data-sheet-handle]") ?? root;
  const body = root.querySelector<HTMLElement>("[data-sheet-body]");
  if (!toggle || !body) return;
  const media = window.matchMedia(root.dataset.sheetMedia ?? "(max-width: 1023.98px)");

  const set = (collapsed: boolean) => {
    const on = collapsed && media.matches;
    root.toggleAttribute("data-collapsed", on);
    toggle.setAttribute("aria-expanded", String(!on));
    body.inert = on;
  };

  let startY: number | undefined;
  const onDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse" || !media.matches) return;
    startY = event.clientY;
  };
  const onUp = (event: PointerEvent) => {
    if (startY === undefined) return;
    const dy = event.clientY - startY;
    startY = undefined;
    if (dy > SWIPE_PX) set(true);
    else if (dy < -SWIPE_PX) set(false);
  };
  const onCancel = () => {
    startY = undefined;
  };
  const onToggle = () => set(!root.hasAttribute("data-collapsed"));
  const onMedia = () => set(false);

  handle.addEventListener("pointerdown", onDown);
  handle.addEventListener("pointerup", onUp);
  handle.addEventListener("pointercancel", onCancel);
  toggle.addEventListener("click", onToggle);
  media.addEventListener("change", onMedia);
  set(false);

  return () => {
    handle.removeEventListener("pointerdown", onDown);
    handle.removeEventListener("pointerup", onUp);
    handle.removeEventListener("pointercancel", onCancel);
    toggle.removeEventListener("click", onToggle);
    media.removeEventListener("change", onMedia);
    set(false);
  };
};
