import { gsap } from "gsap";
import { dur, ease } from "./tokens";
import { type Recipe, unhide } from "./types";

/**
 * MO-21 map, the load half: markers drop in, in document order. Hover scale lives in each
 * marker component's CSS; selection itself is MO-11 (stage.ts).
 *
 * Markup: root[data-motion="marker-drop"] > [data-marker] (optionally `data-motion-prehide`).
 * Options: `data-motion-delay` (ms, default 0), `data-motion-stagger` (ms, default 40 per the
 * catalogue; the home hero uses 80). Reduced: markers appear with no drop.
 */
export const markerDrop: Recipe = (root, { reduced, atRest }) => {
  const markers = [...root.querySelectorAll<HTMLElement>("[data-marker]")];
  if (!markers.length) return;
  for (const m of markers) unhide(m);
  if (reduced || atRest) return;

  const delay = Number(root.dataset.motionDelay ?? 0) / 1000;
  const stagger = Number(root.dataset.motionStagger ?? 40) / 1000;
  gsap.from(markers, {
    y: -16,
    autoAlpha: 0,
    duration: dur("base"),
    ease: ease("settle"),
    delay,
    stagger,
    // Keep the inline visibility: clearing it would let the prehide rule hide markers again.
    clearProps: "transform,opacity",
  });
  return;
};
