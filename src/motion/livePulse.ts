import type { Recipe } from "./types";

/**
 * MO-20 live-status, the pulse half: a status dot's ring pulses every 2.4 s (CSS `.pulse`,
 * the only loop on the site) and is paused while off-screen. Reduced: CSS drops the ring.
 */
export const livePulse: Recipe = (el) => {
  const io = new IntersectionObserver(([entry]) => {
    el.dataset.pulsePaused = entry?.isIntersecting ? "false" : "true";
  });
  io.observe(el);
  return () => io.disconnect();
};
