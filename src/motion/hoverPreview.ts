import { gsap } from "gsap";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

/**
 * MO-16 hover-preview. Hovering a row shows a photo that scales 0.8 → 1 and follows the pointer
 * (quickTo, 300 ms), clamped to the section. The cursor stays native. Fine pointers only;
 * reduced: nothing (the rows stand on their own).
 *
 * Markup: `<ul data-motion="hover-preview">` whose rows carry `data-preview-src="/photo.jpg"`
 * (and optionally `data-preview-alt`). The recipe adds one floating `[data-hover-preview-img]`.
 */
export const hoverPreview: Recipe = (root, { reduced }) => {
  if (reduced || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const rows = [...root.querySelectorAll<HTMLElement>("[data-preview-src]")];
  if (rows.length === 0) return;

  const madeRelative = getComputedStyle(root).position === "static";
  if (madeRelative) root.style.position = "relative";
  const box = document.createElement("div");
  box.setAttribute("data-hover-preview-img", "");
  box.setAttribute("aria-hidden", "true");
  const img = document.createElement("img");
  img.alt = "";
  img.decoding = "async";
  box.append(img);
  root.append(box);

  gsap.set(box, { x: 0, y: 0, scale: 0.8 });
  const quickX = gsap.quickTo(box, "x", { duration: 0.3, ease: ease("settle") });
  const quickY = gsap.quickTo(box, "y", { duration: 0.3, ease: ease("settle") });

  const follow = (event: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    const style = getComputedStyle(box);
    const mx = Number.parseFloat(style.marginLeft) || 0;
    const my = Number.parseFloat(style.marginTop) || 0;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    quickX(Math.min(Math.max(x, -mx), rect.width - box.offsetWidth - mx));
    quickY(Math.min(Math.max(y, -my), rect.height - box.offsetHeight - my));
  };

  let current: HTMLElement | undefined;
  const enter = (row: HTMLElement, event: PointerEvent) => {
    const src = row.dataset.previewSrc ?? "";
    if (img.getAttribute("src") !== src) img.src = src;
    const first = !current;
    current = row;
    if (first) {
      const rect = root.getBoundingClientRect();
      gsap.set(box, { x: event.clientX - rect.left, y: event.clientY - rect.top });
    }
    follow(event);
    gsap.to(box, {
      autoAlpha: 1,
      scale: 1,
      duration: dur("quick"),
      ease: ease("settle"),
      overwrite: "auto",
    });
  };
  const leave = () => {
    current = undefined;
    gsap.to(box, {
      autoAlpha: 0,
      scale: 0.8,
      duration: dur("quick"),
      ease: ease("settle"),
      overwrite: "auto",
    });
  };

  const onOver = (event: PointerEvent) => {
    const row = (event.target as Element).closest<HTMLElement>("[data-preview-src]");
    if (row && root.contains(row) && row !== current) enter(row, event);
    else if (!row && current) leave();
  };
  const onMove = (event: PointerEvent) => {
    if (current) follow(event);
  };
  root.addEventListener("pointerover", onOver);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", leave);

  return () => {
    root.removeEventListener("pointerover", onOver);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerleave", leave);
    gsap.killTweensOf(box);
    box.remove();
    if (madeRelative) root.style.position = "";
  };
};
