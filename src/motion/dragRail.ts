import { gsap } from "gsap";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

/**
 * MO-17 drag-rail. A native scroll-snap scroller that also takes mouse drag (with inertia),
 * prev / next buttons that step one card, arrow / Home / End keys on the focused track, and a
 * progress rule that scrubs with the scroll. Touch stays native (swipe).
 *
 * Markup (the `SnapRail` component): `[data-rail-track]` (the scroller, direct children are the
 * cards), optional `[data-rail-progress]`, `[data-rail-prev]`, `[data-rail-next]`. With
 * `data-rail-cursor` on the root, fine pointers get a glass "Drag" disc that follows the cursor
 * (quickTo 300 ms). Reduced: no inertia, no disc, a plain grab cursor, jumps instead of glides.
 */

const DRAG_THRESHOLD = 5; // px before a press becomes a drag
const INERTIA_MS = 320; // how far the release velocity carries the rail

export const dragRail: Recipe = (root, { reduced }) => {
  const track = root.querySelector<HTMLElement>("[data-rail-track]");
  if (!track) return;
  const progress = root.querySelector<HTMLElement>("[data-rail-progress]");
  const prev = root.querySelector<HTMLButtonElement>("[data-rail-prev]");
  const next = root.querySelector<HTMLButtonElement>("[data-rail-next]");
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const max = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const snaps = (): number[] => {
    const origin = track.getBoundingClientRect().left;
    return [...track.children].map((el) =>
      Math.min(max(), Math.max(0, el.getBoundingClientRect().left - origin + track.scrollLeft)),
    );
  };
  const nearest = (x: number) =>
    snaps().reduce((best, s) => (Math.abs(s - x) < Math.abs(best - x) ? s : best), 0);

  const update = () => {
    const ratio = track.scrollWidth > 0 ? (track.scrollLeft + track.clientWidth) / track.scrollWidth : 1;
    if (progress) gsap.set(progress, { scaleX: Math.min(1, ratio) });
    if (prev) prev.disabled = track.scrollLeft <= 1;
    if (next) next.disabled = track.scrollLeft >= max() - 1;
  };

  /* Glide to a position with the snap type off, then hand control back to the browser. */
  let tween: gsap.core.Tween | undefined;
  const settle = () => {
    track.style.scrollSnapType = "";
  };
  const scrollToX = (x: number) => {
    tween?.kill();
    track.style.scrollSnapType = "none";
    if (reduced) {
      track.scrollLeft = x;
      settle();
      return;
    }
    tween = gsap.to(track, {
      scrollLeft: x,
      duration: dur("slow"),
      ease: ease("settle"),
      onComplete: settle,
      onInterrupt: settle,
    });
  };
  const step = (dir: 1 | -1) => {
    const here = track.scrollLeft;
    const list = snaps();
    const target =
      dir > 0
        ? (list.find((s) => s > here + 2) ?? max())
        : ([...list].reverse().find((s) => s < here - 2) ?? 0);
    scrollToX(target);
  };

  const onScroll = () => update();
  const onPrev = () => step(-1);
  const onNext = () => step(1);
  const onKey = (event: KeyboardEvent) => {
    if ((event.target as Element).closest("input, textarea, select")) return;
    if (event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowLeft") step(-1);
    else if (event.key === "Home") scrollToX(0);
    else if (event.key === "End") scrollToX(max());
    else return;
    event.preventDefault();
  };
  track.addEventListener("scroll", onScroll, { passive: true });
  track.addEventListener("keydown", onKey);
  prev?.addEventListener("click", onPrev);
  next?.addEventListener("click", onNext);
  const ro = new ResizeObserver(update);
  ro.observe(track);
  update();

  /* Mouse drag with inertia. */
  let down = false;
  let dragging = false;
  let startX = 0;
  let startScroll = 0;
  let lastX = 0;
  let lastT = 0;
  let velocity = 0; // px per ms, positive = pointer moving right
  const swallowClick = (event: Event) => {
    event.stopPropagation();
    event.preventDefault();
  };
  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    tween?.kill();
    settle();
    down = true;
    dragging = false;
    startX = lastX = event.clientX;
    startScroll = track.scrollLeft;
    lastT = event.timeStamp;
    velocity = 0;
  };
  const onMove = (event: PointerEvent) => {
    if (!down) return;
    const dx = event.clientX - startX;
    if (!dragging) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      dragging = true;
      track.setPointerCapture(event.pointerId);
      track.setAttribute("data-dragging", "");
    }
    track.scrollLeft = startScroll - dx;
    const dt = event.timeStamp - lastT;
    if (dt > 0) velocity = 0.8 * velocity + 0.2 * ((event.clientX - lastX) / dt);
    lastX = event.clientX;
    lastT = event.timeStamp;
  };
  const onUp = (event: PointerEvent) => {
    if (!down) return;
    down = false;
    if (!dragging) return;
    dragging = false;
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
    track.style.scrollSnapType = "none";
    track.removeAttribute("data-dragging");
    track.addEventListener("click", swallowClick, { capture: true, once: true });
    setTimeout(() => track.removeEventListener("click", swallowClick, true), 0);
    const carried = reduced ? track.scrollLeft : track.scrollLeft - velocity * INERTIA_MS;
    scrollToX(nearest(Math.min(max(), Math.max(0, carried))));
  };
  const onDragStart = (event: Event) => event.preventDefault();
  if (fine) {
    track.addEventListener("pointerdown", onDown);
    track.addEventListener("pointermove", onMove);
    track.addEventListener("pointerup", onUp);
    track.addEventListener("pointercancel", onUp);
    track.addEventListener("dragstart", onDragStart);
  }

  /* The "Drag" disc. */
  let disc: HTMLElement | undefined;
  let offDisc: (() => void) | undefined;
  if (fine && !reduced && root.hasAttribute("data-rail-cursor")) {
    const el = document.createElement("div");
    el.setAttribute("data-rail-disc", "");
    el.setAttribute("aria-hidden", "true");
    el.textContent = "Drag";
    document.body.append(el);
    disc = el;
    const x = gsap.quickTo(el, "x", { duration: 0.3, ease: ease("settle") });
    const y = gsap.quickTo(el, "y", { duration: 0.3, ease: ease("settle") });
    const show = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      gsap.set(el, { x: event.clientX, y: event.clientY });
      root.setAttribute("data-rail-disc-on", "");
      gsap.to(el, { opacity: 1, scale: 1, duration: dur("quick"), ease: ease("settle"), overwrite: "auto" });
    };
    const hide = () => {
      root.removeAttribute("data-rail-disc-on");
      gsap.to(el, {
        opacity: 0,
        scale: 0.6,
        duration: dur("quick"),
        ease: ease("settle"),
        overwrite: "auto",
      });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x(event.clientX);
      y(event.clientY);
    };
    const press = (event: PointerEvent) => {
      if (event.pointerType === "mouse")
        gsap.to(el, { scale: 0.88, duration: dur("quick"), ease: ease("settle"), overwrite: "auto" });
    };
    const release = () =>
      gsap.to(el, {
        scale: root.hasAttribute("data-rail-disc-on") ? 1 : 0.6,
        duration: dur("quick"),
        ease: ease("settle"),
        overwrite: "auto",
      });
    track.addEventListener("pointerenter", show);
    track.addEventListener("pointerleave", hide);
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerdown", press);
    track.addEventListener("pointerup", release);
    offDisc = () => {
      track.removeEventListener("pointerenter", show);
      track.removeEventListener("pointerleave", hide);
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerdown", press);
      track.removeEventListener("pointerup", release);
    };
  }

  return () => {
    tween?.kill();
    settle();
    ro.disconnect();
    track.removeEventListener("scroll", onScroll);
    track.removeEventListener("keydown", onKey);
    prev?.removeEventListener("click", onPrev);
    next?.removeEventListener("click", onNext);
    track.removeEventListener("pointerdown", onDown);
    track.removeEventListener("pointermove", onMove);
    track.removeEventListener("pointerup", onUp);
    track.removeEventListener("pointercancel", onUp);
    track.removeEventListener("dragstart", onDragStart);
    track.removeAttribute("data-dragging");
    offDisc?.();
    if (disc) {
      gsap.killTweensOf(disc);
      disc.remove();
    }
    root.removeAttribute("data-rail-disc-on");
  };
};
