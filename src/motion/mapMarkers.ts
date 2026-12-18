import { gsap } from "gsap";
import { panOffset, stepIndex } from "../lib/map";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

/**
 * MO-21 map, the interaction half (the drop is `markerDrop`). Markup: MapStage.astro.
 *   Hover   scale 1.12 and a glass tooltip (CSS, gated by (hover: hover)); also reported.
 *   Select  the site becomes the brass pill, one pulse ring, the plane pans to it (panTo).
 *   Keys    arrows, Home and End step through the visible sites (roving tabindex); Enter opens.
 * Reduced: the plane jumps, no pulse.
 *
 * Events on the root: `map:select` { id }, `map:hover` { id | null }, `map:open` { id, href }.
 * It listens for `map:select-id` { id, pan?: boolean } so a card or edge chip can select a site.
 */
export const mapMarkers: Recipe = (root, { reduced }) => {
  const plane = root.querySelector<HTMLElement>("[data-map-plane]");
  if (!plane) return;
  const sites = () => [...root.querySelectorAll<HTMLElement>(".map-site")].filter((s) => !s.hidden);
  const pinOf = (s: HTMLElement) => s.querySelector<HTMLButtonElement>(".map-pin");
  const byId = (id: string) => root.querySelector<HTMLElement>(`.map-site[data-site-id="${CSS.escape(id)}"]`);
  const emit = (name: string, detail: unknown) =>
    root.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));

  /** Centre the plane on a site, never exposing the plane's edge. */
  const panTo = (site: HTMLElement, instant: boolean) => {
    const { x: px, y: py } = panOffset(
      { x: Number.parseFloat(site.style.left), y: Number.parseFloat(site.style.top) },
      { w: plane.offsetWidth, h: plane.offsetHeight },
      { w: root.clientWidth, h: root.clientHeight },
    );
    if (instant || reduced) plane.dataset.instant = "";
    plane.style.setProperty("--pan-x", `${px}px`);
    plane.style.setProperty("--pan-y", `${py}px`);
    if (instant || reduced) {
      void plane.offsetWidth;
      delete plane.dataset.instant;
    }
  };

  const pulse = (site: HTMLElement) => {
    const ring = site.querySelector<HTMLElement>(".map-pin-ring");
    if (!ring || reduced) return;
    gsap.fromTo(
      ring,
      { scale: 1, opacity: 0.5 },
      { scale: 3, opacity: 0, duration: dur("slow"), ease: ease("settle"), clearProps: "transform,opacity" },
    );
  };

  /** Roving focus: only the current site is in the tab order. */
  const rove = (site: HTMLElement) => {
    for (const s of root.querySelectorAll<HTMLElement>(".map-site")) {
      pinOf(s)?.setAttribute("tabindex", s === site ? "0" : "-1");
    }
  };

  const select = (
    site: HTMLElement | null,
    opts: { pan?: boolean; instant?: boolean; announce?: boolean } = {},
  ) => {
    const { pan = true, instant = false, announce = true } = opts;
    for (const s of root.querySelectorAll<HTMLElement>(".map-site[data-active]")) {
      if (s === site) continue;
      delete s.dataset.active;
      pinOf(s)?.setAttribute("aria-pressed", "false");
    }
    if (!site) {
      delete root.dataset.selected;
      return;
    }
    const was = site.dataset.active !== undefined;
    site.dataset.active = "";
    pinOf(site)?.setAttribute("aria-pressed", "true");
    root.dataset.selected = site.dataset.siteId;
    rove(site);
    if (pan) panTo(site, instant);
    if (!was && !instant) pulse(site);
    if (announce) emit("map:select", { id: site.dataset.siteId });
  };

  const open = (site: HTMLElement) =>
    emit("map:open", { id: site.dataset.siteId, href: site.dataset.href ?? null });

  const siteFrom = (t: EventTarget | null) =>
    t instanceof Element ? t.closest<HTMLElement>(".map-site") : null;

  const onClick = (e: Event) => {
    if (!(e.target instanceof Element) || !e.target.closest(".map-pin")) return;
    const site = siteFrom(e.target);
    if (site) select(site);
  };

  const onKey = (e: KeyboardEvent) => {
    const site = siteFrom(e.target);
    if (!site || !(e.target instanceof Element) || !e.target.closest(".map-pin")) return;
    if (e.key === "Enter") {
      e.preventDefault();
      open(site);
      return;
    }
    const list = sites();
    const next = stepIndex(e.key, list.indexOf(site), list.length);
    if (next === null) return;
    e.preventDefault();
    const target = list[next];
    if (!target) return;
    pinOf(target)?.focus();
    select(target);
  };

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const site = siteFrom(e.target);
    if (!site || site.dataset.hover !== undefined) return;
    site.dataset.hover = "";
    emit("map:hover", { id: site.dataset.siteId });
  };
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const site = siteFrom(e.target);
    if (!site || siteFrom(e.relatedTarget) === site) return;
    delete site.dataset.hover;
    emit("map:hover", { id: null });
  };

  const onExternal = (e: Event) => {
    const { id, pan = true } = (e as CustomEvent<{ id: string; pan?: boolean }>).detail ?? {};
    const site = id ? byId(id) : null;
    if (site) select(site, { pan, announce: false });
  };

  root.addEventListener("click", onClick);
  root.addEventListener("keydown", onKey);
  root.addEventListener("pointerover", onEnter);
  root.addEventListener("pointerout", onLeave);
  root.addEventListener("map:select-id", onExternal);

  // Start where the server left the selection (no pulse, no animation).
  const initial = root.dataset.selected ? byId(root.dataset.selected) : null;
  if (initial) select(initial, { instant: true, announce: false });

  return () => {
    root.removeEventListener("click", onClick);
    root.removeEventListener("keydown", onKey);
    root.removeEventListener("pointerover", onEnter);
    root.removeEventListener("pointerout", onLeave);
    root.removeEventListener("map:select-id", onExternal);
  };
};
