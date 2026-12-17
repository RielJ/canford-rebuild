import { gsap } from "gsap";
import { formatCount } from "./countUp";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

/**
 * MO-11 stage-swap. One active item at a time across any number of stacked layers.
 *
 * Markup, all inside the root `[data-motion="stage"]`:
 * - `[data-stage-slide="i"]` — layers that show item i. Slides with the same parent stack in one
 *   grid cell. `data-stage-fx="fade"` crossfades (photos); the default lifts content out y −8 and
 *   in from y 8.
 * - `[data-stage-index="i"]` — anything that mirrors the active item (pins, ledger rows): gets
 *   `data-active`.
 * - `[data-stage-go="i"]`, `[data-stage-prev]`, `[data-stage-next]` — controls. Go buttons get
 *   `aria-pressed`.
 * - `[data-stage-current]` — text set to the active number ("03").
 * - `[data-stage-progress]` — a rule whose scaleX shows position, filling across each autoplay.
 * - `[data-count-to]` inside a slide counts from the previous slide's value (MO-08).
 * Options on the root: `data-stage-autoplay="6000"` (with `data-stage-autoplay-media` to limit it,
 * e.g. P1 autoplays on desktop only), `data-stage-start="2"`, and
 * `data-stage-arm="1440"`: on a load moment the index markers rest unselected and autoplay waits
 * until this many ms (DS 09: "Pin 03 activates, autoplay starts"). Skipped when reduced or at rest.
 *
 * Autoplay pauses on hover, focus and off-screen. Reduced: instant swap and no autoplay.
 * Other scripts drive it through `stageOf(root).go(i)` and listen for `stage:change`.
 */

export type StageController = {
  readonly index: number;
  readonly count: number;
  go: (index: number, opts?: { user?: boolean }) => void;
};

const controllers = new WeakMap<HTMLElement, StageController>();

/** The controller attached to a stage root, once motion has initialised it. */
export function stageOf(root: HTMLElement): StageController | undefined {
  return controllers.get(root);
}

export type StageChangeDetail = { index: number; user: boolean };

const slidesFor = (root: HTMLElement, i: number) =>
  root.querySelectorAll<HTMLElement>(`[data-stage-slide="${i}"]`);

/** Current numeric value of a count target, read from the authored attribute. */
const countValue = (el: Element | null) => (el ? Number(el.getAttribute("data-count-to")) : Number.NaN);

export const stage: Recipe = (root, { reduced, atRest }) => {
  const indices = new Set<number>();
  for (const el of root.querySelectorAll<HTMLElement>("[data-stage-slide]")) {
    indices.add(Number(el.dataset.stageSlide));
  }
  const count = indices.size;
  if (count < 2) return;

  const period = Number(root.dataset.stageAutoplay ?? 0);
  const progress = root.querySelectorAll<HTMLElement>("[data-stage-progress]");
  const live = root.querySelector<HTMLElement>("[data-stage-live]");
  let index = Number(root.dataset.stageStart ?? 0);
  let fill: gsap.core.Tween | undefined;
  let timer: gsap.core.Tween | undefined;
  // Reduced motion: autoplay stays off until the visitor navigates (DS 09 1XH-0).
  const pauses = new Set<string>(reduced ? ["reduced"] : []);
  const armMs = reduced || atRest ? 0 : Number(root.dataset.stageArm ?? 0);
  let arm: gsap.core.Tween | undefined;

  const setStatic = () => {
    for (const el of root.querySelectorAll<HTMLElement>("[data-stage-slide]")) {
      const on = Number(el.dataset.stageSlide) === index;
      el.toggleAttribute("data-active", on);
      el.inert = !on;
      el.setAttribute("aria-hidden", String(!on));
    }
    for (const el of root.querySelectorAll<HTMLElement>("[data-stage-index]")) {
      el.toggleAttribute("data-active", Number(el.dataset.stageIndex) === index);
    }
    for (const el of root.querySelectorAll<HTMLElement>("[data-stage-go]")) {
      el.setAttribute("aria-pressed", String(Number(el.dataset.stageGo) === index));
    }
    const label = String(index + 1).padStart(2, "0");
    for (const el of root.querySelectorAll<HTMLElement>("[data-stage-current]")) el.textContent = label;
  };

  /** Progress shows position: (i + 1) / n at rest, filling from i / n during an autoplay. */
  const runProgress = () => {
    fill?.kill();
    if (!progress.length) return;
    const end = (index + 1) / count;
    if (!period || pauses.size) {
      gsap.set(progress, { scaleX: end, transformOrigin: "left center" });
      return;
    }
    fill = gsap.fromTo(
      progress,
      { scaleX: index / count, transformOrigin: "left center" },
      { scaleX: end, duration: period / 1000, ease: "none" },
    );
  };

  const schedule = () => {
    timer?.kill();
    if (!period || pauses.size) return;
    timer = gsap.delayedCall(period / 1000, () => go(index + 1));
  };

  const animateSwap = (from: number, to: number) => {
    const d = dur("slow");
    const e = ease("standard");
    for (const el of slidesFor(root, from)) {
      el.setAttribute("data-leaving", "");
      const fade = el.dataset.stageFx === "fade";
      gsap.to(el, {
        autoAlpha: 0,
        y: fade ? 0 : -8,
        duration: d,
        ease: e,
        onComplete: () => {
          el.removeAttribute("data-leaving");
          gsap.set(el, { clearProps: "opacity,visibility,transform" });
        },
      });
    }
    for (const el of slidesFor(root, to)) {
      const fade = el.dataset.stageFx === "fade";
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: fade ? 0 : 8 },
        { autoAlpha: 1, y: 0, duration: d, ease: e, clearProps: "opacity,visibility,transform" },
      );
    }
  };

  /** MO-08 inside a swap: the price counts from the old value to the new one. */
  const countPrice = (from: number, to: number) => {
    const next = slidesFor(root, to);
    const prev = slidesFor(root, from);
    next.forEach((slide, k) => {
      const target = slide.querySelector<HTMLElement>("[data-count-to]");
      if (!target) return;
      const start = countValue(prev[k]?.querySelector("[data-count-to]") ?? null);
      const raw = target.dataset.countTo ?? "";
      const end = Number(raw);
      if (!Number.isFinite(start) || !Number.isFinite(end)) return;
      const decimals = raw.split(".")[1]?.length ?? 0;
      const finalText = target.textContent ?? "";
      const state = { v: start };
      gsap.to(state, {
        v: end,
        duration: dur("slow"),
        ease: ease("settle"),
        onUpdate: () => {
          target.textContent = formatCount(state.v, decimals);
        },
        onComplete: () => {
          target.textContent = finalText;
        },
      });
    });
  };

  function go(next: number, opts: { user?: boolean } = {}) {
    const to = ((next % count) + count) % count;
    if (to === index) return;
    const from = index;
    index = to;
    arm?.kill(); // a visitor choice during the load moment ends it
    if (opts.user) pauses.delete("reduced");
    if (live) live.setAttribute("aria-live", opts.user ? "polite" : "off");
    setStatic();
    if (!reduced) {
      animateSwap(from, to);
      countPrice(from, to);
    }
    runProgress();
    schedule();
    root.dispatchEvent(
      new CustomEvent<StageChangeDetail>("stage:change", { detail: { index: to, user: Boolean(opts.user) } }),
    );
  }

  const pause = (why: string) => {
    if (pauses.has(why)) return;
    pauses.add(why);
    timer?.kill();
    fill?.pause();
  };
  const resume = (why: string) => {
    if (!pauses.delete(why) || pauses.size || arm?.isActive()) return;
    runProgress();
    schedule();
  };

  const onClick = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target : null;
    const goEl = target?.closest<HTMLElement>("[data-stage-go]");
    if (goEl && root.contains(goEl)) return go(Number(goEl.dataset.stageGo), { user: true });
    if (target?.closest("[data-stage-prev]")) return go(index - 1, { user: true });
    if (target?.closest("[data-stage-next]")) return go(index + 1, { user: true });
  };
  const onKey = (event: KeyboardEvent) => {
    const t = event.target;
    if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) return;
    if (event.key === "ArrowLeft") go(index - 1, { user: true });
    else if (event.key === "ArrowRight") go(index + 1, { user: true });
  };
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const onEnter = () => fine.matches && pause("hover");
  const onLeave = () => resume("hover");
  const onFocusIn = () => pause("focus");
  const onFocusOut = (event: FocusEvent) => {
    if (!(event.relatedTarget instanceof Node && root.contains(event.relatedTarget))) resume("focus");
  };
  const onVisibility = () => (document.hidden ? pause("hidden") : resume("hidden"));
  const autoplayMedia = window.matchMedia(root.dataset.stageAutoplayMedia ?? "all");
  const onMedia = () => (autoplayMedia.matches ? resume("media") : pause("media"));
  const io = new IntersectionObserver(([entry]) =>
    entry?.isIntersecting ? resume("offscreen") : pause("offscreen"),
  );

  root.addEventListener("click", onClick);
  root.addEventListener("keydown", onKey);
  root.addEventListener("pointerenter", onEnter);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);
  document.addEventListener("visibilitychange", onVisibility);
  autoplayMedia.addEventListener("change", onMedia);
  if (!autoplayMedia.matches) pauses.add("media");
  if (period) io.observe(root);

  setStatic();
  if (armMs) {
    for (const el of root.querySelectorAll("[data-stage-index]")) el.removeAttribute("data-active");
    gsap.set(progress, { scaleX: index / count, transformOrigin: "left center" });
    arm = gsap.delayedCall(armMs / 1000, () => {
      setStatic();
      runProgress();
      schedule();
    });
  } else {
    runProgress();
    schedule();
  }

  controllers.set(root, {
    get index() {
      return index;
    },
    count,
    go,
  });

  return () => {
    arm?.kill();
    timer?.kill();
    fill?.kill();
    io.disconnect();
    root.removeEventListener("click", onClick);
    root.removeEventListener("keydown", onKey);
    root.removeEventListener("pointerenter", onEnter);
    root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("focusin", onFocusIn);
    root.removeEventListener("focusout", onFocusOut);
    document.removeEventListener("visibilitychange", onVisibility);
    autoplayMedia.removeEventListener("change", onMedia);
    controllers.delete(root);
  };
};
