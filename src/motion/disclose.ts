import { gsap } from "gsap";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

/**
 * MO-18 disclose. A `<details>` opens by grid rows 0 fr → 1 fr; its content fades up 8 px; the
 * plus turns into a minus (CSS, keyed on `data-state`). Reduced: instant.
 *
 * Markup (the `Accordion` component): `<div data-motion="disclose">` holding `<details>` whose
 * `[data-disclose-body]` child wraps `[data-disclose-content]`. Items that share a `name` stay
 * grouped, one open at a time: the recipe takes over the native grouping so the one that closes
 * can animate too. `<details>` keeps `open` until its close finishes, so it works without script.
 */
export const disclose: Recipe = (root, { reduced }) => {
  const items = [...root.querySelectorAll<HTMLDetailsElement>("details")];
  const names = new Map<HTMLDetailsElement, string>();
  for (const item of items) {
    const name = item.getAttribute("name");
    if (name) {
      names.set(item, name);
      item.removeAttribute("name");
    }
    item.dataset.state = item.open ? "open" : "closed";
  }

  const parts = (item: HTMLDetailsElement) => ({
    body: item.querySelector<HTMLElement>(":scope > [data-disclose-body]"),
    content: item.querySelector<HTMLElement>("[data-disclose-content]"),
  });

  const reset = (item: HTMLDetailsElement) => {
    const { body, content } = parts(item);
    gsap.killTweensOf([body, content]);
    gsap.set([body, content], { clearProps: "gridTemplateRows,opacity,transform" });
  };

  const setOpen = (item: HTMLDetailsElement, open: boolean) => {
    if ((item.dataset.state === "open") === open) return;
    const { body, content } = parts(item);
    reset(item);
    item.dataset.state = open ? "open" : "closed";
    if (open) item.open = true;
    if (reduced || !body) {
      item.open = open;
      return;
    }
    const duration = dur("base");
    const easing = ease("standard");
    if (open) {
      gsap.fromTo(
        body,
        { gridTemplateRows: "0fr" },
        { gridTemplateRows: "1fr", duration, ease: easing, clearProps: "gridTemplateRows" },
      );
      if (content)
        gsap.fromTo(
          content,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration, ease: easing, clearProps: "opacity,transform" },
        );
    } else {
      gsap.fromTo(
        body,
        { gridTemplateRows: "1fr" },
        {
          gridTemplateRows: "0fr",
          duration,
          ease: easing,
          onComplete: () => {
            item.open = false;
            reset(item);
          },
        },
      );
      if (content) gsap.to(content, { opacity: 0, duration, ease: easing });
    }
  };

  const onClick = (event: MouseEvent) => {
    const summary = (event.target as Element).closest("summary");
    const item = summary?.parentElement;
    if (!(item instanceof HTMLDetailsElement) || !items.includes(item)) return;
    event.preventDefault();
    const open = item.dataset.state !== "open";
    if (open) {
      const name = names.get(item);
      if (name)
        for (const other of items) if (other !== item && names.get(other) === name) setOpen(other, false);
    }
    setOpen(item, open);
  };
  root.addEventListener("click", onClick);

  return () => {
    root.removeEventListener("click", onClick);
    for (const item of items) {
      reset(item);
      item.removeAttribute("data-state");
      const name = names.get(item);
      if (name) item.setAttribute("name", name);
    }
  };
};
