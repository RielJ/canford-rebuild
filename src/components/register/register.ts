import { gsap } from "gsap";
import { demo } from "@/lib/demo";
import { registerRecipe } from "@/motion";
import { dur, ease } from "@/motion/tokens";
import type { Recipe } from "@/motion/types";
import { PREFILL } from "./data";

/**
 * P10 · Register: "register-flow" (the "Only here" line), on the page root `[data-register]`.
 * - Sign is disabled until both boxes are ticked; fields validate on blur (MO-19) and on submit.
 * - A valid submit raises the demo toast, MO-19 runs label → progress → tick on the button, then
 *   `[data-unlocked]` goes on the root: the photo sharpens (CSS), the copy and the four rows
 *   cross over (CSS, 80 ms apart), and the form panel gives way to the signed panel here.
 * - The unlocked state is kept in `sessionStorage` for this session only (the page's inline
 *   script restores it before first paint).
 * Reduced: the same states without movement; the swaps are opacity only.
 */

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Saved = { firstName: string; email: string; signed: string };

const errorNode = (control: Control) => {
  const id = control
    .getAttribute("aria-describedby")
    ?.split(" ")
    .find((x) => x.endsWith("-error"));
  return id ? document.getElementById(id) : null;
};

/** Same markup contract as lib/demoForm.ts: aria-invalid on the control, message in the error node. */
function flag(control: Control): boolean {
  if (control.checkValidity()) {
    control.removeAttribute("aria-invalid");
    const node = errorNode(control);
    if (node) node.hidden = true;
    return true;
  }
  control.setAttribute("aria-invalid", "true");
  const node = errorNode(control);
  if (node) {
    const text = node.querySelector("[data-error-text]") ?? node;
    text.textContent = control.dataset.error ?? control.validationMessage;
    node.hidden = false;
  }
  return false;
}

const stamp = (): string => {
  const d = new Date();
  const date = d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
  const time = d.toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", hour12: false });
  return `${date} at ${time}`;
};

const read = (key: string): Saved | null => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
};

const write = (key: string, saved: Saved) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(saved));
  } catch {
    /* not persisted: the page unlocks for now and locks again on reload */
  }
};

const fill = (root: HTMLElement, saved: Saved) => {
  for (const el of root.querySelectorAll<HTMLElement>("[data-fill]")) {
    const key = el.dataset.fill as keyof Saved;
    if (saved[key]) el.textContent = saved[key];
  }
};

const registerFlow: Recipe = (root, { reduced }) => {
  const form = root.querySelector<HTMLFormElement>("[data-register-form]");
  const formPanel = root.querySelector<HTMLElement>('[data-panel="form"]');
  const donePanel = root.querySelector<HTMLElement>('[data-panel="done"]');
  const sign = root.querySelector<HTMLButtonElement>("[data-sign]");
  if (!(form && formPanel && donePanel && sign)) return;

  const agree = [...form.querySelectorAll<HTMLInputElement>("[data-agree]")];
  const controls = [
    ...form.querySelectorAll<HTMLInputElement>("input:not([type=checkbox]):not([type=radio])"),
  ];
  const timers: number[] = [];

  const key = root.dataset.storageKey ?? "cf-register-unlocked";
  const saved = read(key);
  if (saved) fill(root, saved);

  /* Sign stays disabled until both boxes are ticked. */
  const syncSign = () => {
    sign.disabled = !agree.every((a) => a.checked);
  };
  syncSign();
  const onAgree = () => syncSign();
  for (const a of agree) a.addEventListener("change", onAgree);

  /* The agreement scrolls inside its box; the fade at the foot clears at the end. */
  const box = form.querySelector<HTMLElement>("[data-agreement]");
  const fade = form.querySelector<HTMLElement>("[data-agreement-fade]");
  const syncFade = () => {
    if (!(box && fade)) return;
    fade.toggleAttribute("data-end", box.scrollTop + box.clientHeight >= box.scrollHeight - 4);
  };
  box?.addEventListener("scroll", syncFade, { passive: true });
  syncFade();

  /* Phones: with the keyboard up, the active field scrolls to the middle of what is left. */
  const onFocus = (event: FocusEvent) => {
    const t = event.target;
    if (!(t instanceof HTMLInputElement) || t.type === "checkbox" || t.type === "radio") return;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    timers.push(
      window.setTimeout(
        () => t.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" }),
        300,
      ),
    );
  };
  form.addEventListener("focusin", onFocus);

  const unlock = (details: Saved) => {
    fill(root, details);
    const items = [...donePanel.querySelectorAll<HTMLElement>("[data-done-item]")];
    const finish = () => {
      formPanel.hidden = true;
      donePanel.hidden = false;
      root.setAttribute("data-unlocked", "");
      const tick = donePanel.querySelector<SVGPathElement>("[data-done-path]");
      if (reduced) {
        gsap.fromTo(items, { autoAlpha: 0 }, { autoAlpha: 1, duration: dur("quick"), ease: "none" });
      } else {
        gsap.fromTo(
          items,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: dur("reveal"),
            ease: ease("settle"),
            stagger: 0.08,
            clearProps: "transform",
          },
        );
        if (tick) {
          const len = tick.getTotalLength();
          gsap.fromTo(
            tick,
            { strokeDasharray: len, strokeDashoffset: len },
            { strokeDashoffset: 0, duration: 0.5, ease: ease("settle"), delay: dur("quick") },
          );
        }
      }
      const title = donePanel.querySelector<HTMLElement>("#register-done-title");
      title?.focus({ preventScroll: true });
      // On phones the signed panel sits below the photo: bring it into view.
      if (window.matchMedia("(max-width: 1023px)").matches) {
        donePanel.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    };
    if (reduced) {
      finish();
      return;
    }
    gsap.to(formPanel, {
      autoAlpha: 0,
      duration: dur("base"),
      ease: ease("standard"),
      onComplete: () => {
        finish();
        gsap.set(formPanel, { clearProps: "opacity,visibility" });
      },
    });
  };

  const onSubmit = (event: Event) => {
    event.preventDefault();
    let first: Control | undefined;
    for (const c of controls) {
      if (!flag(c) && !first) first = c;
    }
    if (first) {
      first.focus();
      return;
    }
    const value = (name: string) =>
      form.querySelector<HTMLInputElement>(`[name="${name}"]`)?.value.trim() ?? "";
    const full = value("fullName") || PREFILL.fullName;
    const details: Saved = {
      firstName: full.split(/\s+/)[0] ?? full,
      email: value("email") || PREFILL.email,
      signed: `${stamp()} AEST`,
    };
    demo("ca-sign");
    write(key, details);
    // MO-19 plays label → progress → tick on the button (2 × slow, or 1 × reduced), then the room opens.
    const wait = dur("slow") * 1000 * (reduced ? 1 : 2) + 320;
    timers.push(window.setTimeout(() => unlock(details), wait));
  };
  form.addEventListener("submit", onSubmit);

  return () => {
    form.removeEventListener("submit", onSubmit);
    form.removeEventListener("focusin", onFocus);
    box?.removeEventListener("scroll", syncFade);
    for (const a of agree) a.removeEventListener("change", onAgree);
    for (const t of timers) clearTimeout(t);
    gsap.killTweensOf([formPanel, ...donePanel.querySelectorAll("[data-done-item]")]);
  };
};

registerRecipe("register-flow", registerFlow);
