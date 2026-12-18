import { gsap } from "gsap";
import { registerRecipe } from "@/motion";
import { dur, ease } from "@/motion/tokens";
import type { Recipe } from "@/motion/types";
import { ADDRESSES, STEP_COUNT } from "./data";

/**
 * P6 · Book an appraisal: the "Only here" motion and the small state machine behind it, as one
 * page recipe (`data-motion="appraisal-flow"` on the hero root). No island: the state is one
 * number, kept in the URL (`?step=2`, step 1 has no query) so Back and Forward step through it.
 *
 * - Steps: the photo and copy crossfade in CSS (`[data-layer]`); the card panel fades out and
 *   the next fades in (y 8 → 0); the step label crossfades and the newest progress segment fills.
 * - Validation: MO-19 and lib/demoForm.ts show errors on blur; Next validates its own step,
 *   submit validates all of them and jumps back to the first step with a problem.
 * - Submit: MO-19 turns the button into progress then a tick, then the panel crossfades to the
 *   confirmation (tick draws once, slot / buttons / agent card rise 80 ms apart, the "what
 *   happens next" hairlines draw). demoForm raises the demo toast.
 * - Address search (SFO-0): combobox over placeholder suggestions.
 */

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const STAGGER_ROW = 0.06;
const STAGGER_ITEM = 0.08;

const readStep = (): number => {
  if (location.hash === "#booked") return STEP_COUNT;
  const n = Number(new URLSearchParams(location.search).get("step"));
  return Number.isInteger(n) && n >= 1 && n <= STEP_COUNT ? n : 1;
};

const stepUrl = (step: number) => `${location.pathname}${step > 1 ? `?step=${step}` : ""}`;

const errorNode = (field: Control) => {
  const id = field
    .getAttribute("aria-describedby")
    ?.split(" ")
    .find((x) => x.endsWith("-error"));
  return id ? document.getElementById(id) : null;
};

/** Same markup contract as lib/demoForm.ts: aria-invalid on the field, message in the error node. */
function flag(field: Control): boolean {
  if (field.checkValidity()) return true;
  field.setAttribute("aria-invalid", "true");
  const node = errorNode(field);
  if (node) {
    const text = node.querySelector("[data-error-text]") ?? node;
    text.textContent = field.dataset.error ?? field.validationMessage;
    node.hidden = false;
  }
  return false;
}

const controls = (scope: ParentNode) => [...scope.querySelectorAll<Control>("input, select, textarea")];

/* ── Address search ───────────────────────────────────────────── */

function addressSearch(root: HTMLElement, reduced: boolean): (() => void) | undefined {
  const wrap = root.querySelector<HTMLElement>("[data-address]");
  const input = wrap?.querySelector<HTMLInputElement>("input");
  const box = input?.parentElement;
  if (!(wrap && input && box)) return;
  const count = wrap.querySelector<HTMLElement>("[data-address-count]");
  const check = wrap.querySelector<HTMLElement>("[data-address-check]");
  const list = wrap.querySelector<HTMLElement>("[data-address-list]");
  const row = wrap.querySelector<HTMLTemplateElement>("template[data-address-row]");
  if (!(count && check && list && row)) return;

  // Move the parts into the field's input box once. The section persists across router swaps,
  // so this setup can run again on the same DOM: it must be safe to repeat.
  const extras = wrap.querySelector<HTMLElement>("[data-address-extras]");
  if (extras) {
    box.append(count, check, list, row);
    extras.remove();
  }
  input.classList.add("pr-8"); // room for the tick; the match count takes more while the list is open
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", list.id);

  type Hit = { street: string; place: string; bold: number };
  let hits: Hit[] = [];
  let active = -1;
  let silent = false;
  const resolvedValue = { v: input.defaultValue };

  const common = (a: string, b: string) => {
    let i = 0;
    while (i < a.length && i < b.length && a[i]?.toLowerCase() === b[i]?.toLowerCase()) i++;
    return i;
  };
  const search = (raw: string): Hit[] => {
    const q = raw.trim();
    if (!q) return [];
    const need = q.length <= 2 ? q.length : q.length - 2;
    return ADDRESSES.map((a) => ({ ...a, bold: common(q, a.street) }))
      .filter((a) => a.bold >= need)
      .sort((a, b) => b.bold - a.bold)
      .slice(0, 5);
  };

  const setResolved = (on: boolean, animate = false) => {
    check.hidden = !on;
    const path = check.querySelector("path");
    if (on && animate && !reduced && path) {
      const len = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        {
          strokeDashoffset: 0,
          duration: dur("base"),
          ease: ease("settle"),
          clearProps: "strokeDasharray,strokeDashoffset",
        },
      );
    }
  };
  setResolved(input.value !== "" && input.value === resolvedValue.v);

  const setActive = (i: number) => {
    active = i;
    list.querySelectorAll<HTMLElement>("[role=option]").forEach((el, n) => {
      el.setAttribute("aria-selected", String(n === i));
    });
    if (i >= 0) input.setAttribute("aria-activedescendant", `address-opt-${i}`);
    else input.removeAttribute("aria-activedescendant");
  };

  const close = () => {
    if (list.hidden) return;
    list.hidden = true;
    input.classList.replace("pr-24", "pr-8");
    count.textContent = "";
    input.setAttribute("aria-expanded", "false");
    setActive(-1);
  };

  const render = () => {
    const wasClosed = list.hidden;
    list.replaceChildren();
    hits.forEach((h, i) => {
      const li = row.content.firstElementChild?.cloneNode(true) as HTMLElement;
      li.id = `address-opt-${i}`;
      li.setAttribute("aria-selected", "false");
      const [match, rest, place] = ["match", "rest", "place"].map((k) =>
        li.querySelector<HTMLElement>(`[data-row-${k}]`),
      );
      if (match) match.textContent = h.street.slice(0, h.bold);
      if (rest) rest.textContent = h.street.slice(h.bold);
      if (place) place.textContent = ` · ${h.place}`;
      li.addEventListener("mouseenter", () => setActive(i));
      li.addEventListener("mousedown", (e) => e.preventDefault());
      li.addEventListener("click", () => pick(i));
      list.append(li);
    });
    if (!hits.length) return close();
    list.hidden = false;
    input.classList.replace("pr-8", "pr-24");
    input.setAttribute("aria-expanded", "true");
    count.textContent = `${hits.length} ${hits.length === 1 ? "match" : "matches"}`;
    setActive(0);
    if (wasClosed) {
      gsap.from(list.children, {
        autoAlpha: 0,
        y: reduced ? 0 : 8,
        duration: dur("quick"),
        ease: ease("settle"),
        stagger: reduced ? 0 : STAGGER_ROW,
        clearProps: "all",
      });
    }
  };

  function pick(i: number) {
    const h = hits[i];
    if (!h) return;
    const field: HTMLInputElement = input as HTMLInputElement;
    silent = true;
    field.value = `${h.street}, ${h.place}`;
    resolvedValue.v = field.value;
    field.dispatchEvent(new Event("input", { bubbles: true })); // clears an error (lib/demoForm.ts)
    silent = false;
    close();
    gsap.fromTo(
      field,
      { opacity: 0 },
      { opacity: 1, duration: dur("quick"), ease: ease("standard"), clearProps: "opacity" },
    );
    setResolved(true, true);
  }

  const onInput = () => {
    if (silent) return;
    setResolved(false);
    hits = search(input.value);
    render();
  };
  const onKey = (e: KeyboardEvent) => {
    const open = !list.hidden;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!open) {
        hits = search(input.value);
        render();
        e.preventDefault();
        return;
      }
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + hits.length) % hits.length);
    } else if (e.key === "Enter" && open && active >= 0) {
      e.preventDefault();
      pick(active);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") close();
  };
  const onBlur = () => close();
  const onReset = () =>
    setTimeout(() => {
      resolvedValue.v = input.defaultValue;
      close();
      setResolved(input.value !== "");
    });

  input.addEventListener("input", onInput);
  input.addEventListener("keydown", onKey);
  input.addEventListener("blur", onBlur);
  input.form?.addEventListener("reset", onReset);
  return () => {
    input.removeEventListener("input", onInput);
    input.removeEventListener("keydown", onKey);
    input.removeEventListener("blur", onBlur);
    input.form?.removeEventListener("reset", onReset);
  };
}

/* ── Flow ─────────────────────────────────────────────────────── */

const flow: Recipe = (root, { reduced }) => {
  const form = root.querySelector<HTMLFormElement>("[data-appraisal-form]");
  if (!form) return;
  root.setAttribute("data-enhanced", "");
  form.noValidate = true; // lib/demoForm.ts and Next show the errors, not the browser bubble

  const panel = (n: number) =>
    n === STEP_COUNT
      ? root.querySelector<HTMLElement>("#booked-panel")
      : form.querySelector<HTMLElement>(`[data-panel="${n}"]`);
  const card = root.querySelector<HTMLElement>("[data-hero-card]");
  const cleanups: Array<() => void> = [];
  const timers: number[] = [];
  let current = Number(root.dataset.pstep ?? root.dataset.step ?? 1);
  let tween: gsap.core.Tween | undefined;

  /* Entering a step */
  const enter = (step: number, prev: number, animate: boolean, focus: boolean, delay = 0) => {
    const inn = panel(step);
    if (!inn) return;
    // After the fade: a panel that is visibility:hidden cannot hold focus.
    const focusTitle = () => {
      if (focus) inn.querySelector<HTMLElement>("[data-step-title]")?.focus({ preventScroll: true });
    };
    if (!(animate || delay)) focusTitle();
    if (animate || delay) {
      gsap.fromTo(
        inn,
        { autoAlpha: 0, y: reduced ? 0 : 8 },
        {
          autoAlpha: 1,
          y: 0,
          duration: dur(reduced ? "quick" : "base"),
          delay,
          ease: ease("settle"),
          clearProps: "all",
          onComplete: focusTitle,
        },
      );
    }
    if (!reduced && animate && step > prev && step < STEP_COUNT) {
      const label = inn.querySelector("[data-step-label]");
      const seg = inn.querySelector("[data-seg-new]");
      if (label)
        gsap.from(label, {
          autoAlpha: 0,
          duration: dur("base"),
          delay: 0.1,
          ease: ease("standard"),
          clearProps: "all",
        });
      if (seg) {
        gsap.from(seg, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: dur("reveal"),
          delay: 0.1,
          ease: ease("settle"),
          clearProps: "all",
        });
      }
    }
    if (step === STEP_COUNT && !reduced) booked(inn, delay);
    if (animate && card && card.getBoundingClientRect().top < 0) {
      card.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    }
  };

  /* MO-04 reveal (80 ms stagger) · MO-06 rule-draw · the tick draws once */
  const booked = (inn: HTMLElement, delay: number) => {
    const tick = inn.querySelector("[data-booked-tick]");
    const path = tick?.querySelector("path");
    const t0 = delay + dur("base");
    if (tick)
      gsap.from(tick, {
        scale: 0.6,
        autoAlpha: 0,
        duration: dur("base"),
        delay: t0 - 0.1,
        ease: ease("settle"),
        clearProps: "all",
      });
    if (path) {
      const len = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: dur("slow"), delay: t0, ease: ease("settle"), clearProps: "all" },
      );
    }
    gsap.from(inn.querySelectorAll("[data-booked-item]"), {
      y: 24,
      autoAlpha: 0,
      duration: dur("reveal"),
      delay: t0,
      ease: ease("settle"),
      stagger: STAGGER_ITEM,
      clearProps: "all",
    });
    for (const list of root.querySelectorAll<HTMLElement>("[data-next-steps]")) {
      if (!list.offsetParent) continue;
      gsap.from(list.querySelectorAll("[data-rule]"), {
        scaleX: 0,
        transformOrigin: "left center",
        duration: dur("reveal"),
        delay: t0,
        ease: ease("settle"),
        stagger: 0.12,
        clearProps: "all",
      });
      gsap.from(list.querySelectorAll("[data-rule-text]"), {
        y: 12,
        autoAlpha: 0,
        duration: dur("reveal"),
        delay: t0 + 0.1,
        ease: ease("settle"),
        stagger: 0.04,
        clearProps: "all",
      });
    }
  };

  /* Switch step: photo and copy crossfade at once, the panel swaps after its fade out. */
  const show = (step: number, opts: { push?: boolean; animate?: boolean; focus?: boolean } = {}) => {
    const { push = false, animate = true, focus = true } = opts;
    if (step === current) return;
    const prev = current;
    current = step;
    tween?.kill();
    if (push) history.pushState(history.state, "", stepUrl(step));
    root.dataset.step = String(step);
    const out = panel(prev);
    const swap = () => {
      if (out) gsap.set(out, { clearProps: "all" });
      root.dataset.pstep = String(step);
      enter(step, prev, animate, focus);
    };
    if (!animate || !out) {
      root.dataset.pstep = String(step);
      enter(step, prev, false, focus);
    } else {
      tween = gsap.to(out, { autoAlpha: 0, duration: dur("quick"), ease: ease("exit"), onComplete: swap });
    }
  };

  /* Next / Back */
  const firstInvalid = (scope: ParentNode): Control | undefined => {
    let first: Control | undefined;
    for (const c of controls(scope)) if (!flag(c) && !first) first = c;
    return first;
  };
  const onClick = (e: Event) => {
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest("[data-next]")) {
      const bad = firstInvalid(panel(current) ?? form);
      if (bad) bad.focus();
      else show(current + 1, { push: true });
    } else if (target?.closest("[data-back]")) {
      show(current - 1, { push: true });
    }
  };
  root.addEventListener("click", onClick);

  /* Submit: capture on window runs before MO-19's button and lib/demoForm.ts (which resets the form). */
  const onSubmit = (e: Event) => {
    if (e.target !== form) return;
    const bad = controls(form).find((c) => !c.checkValidity());
    if (bad) {
      const n = Number(bad.closest("[data-panel]")?.getAttribute("data-panel"));
      if (n && n !== current) show(n, { animate: false, focus: false });
      return; // demoForm shows every error and focuses the first
    }
    const data = new FormData(form);
    const set = (key: string, value: string) => {
      for (const el of root.querySelectorAll(`[data-fill="${key}"]`)) el.textContent = value;
    };
    set(
      "firstName",
      String(data.get("fullName") ?? "")
        .trim()
        .split(/\s+/)[0] || "there",
    );
    set("email", String(data.get("email") ?? ""));
    set("place", String(data.get("address") ?? "").replace(/\s+QLD\s+\d{4}$/, ""));
    // MO-19 runs label → progress → tick for slow × 2 (× 1 reduced); let the tick sit, then crossfade.
    const wait = dur("slow") * (reduced ? 1 : 2) + 0.5;
    timers.push(window.setTimeout(() => show(STEP_COUNT, { push: true }), wait * 1000));
  };
  window.addEventListener("submit", onSubmit, true);

  /* Back / Forward. The view-transitions router handles this traversal too (it re-fetches the page
     for a changed query). The hero is `transition:persist`, so the same DOM, form values and step
     survive that swap; this handler just changes the step at once. */
  const here = location.pathname;
  const onPop = () => {
    if (location.pathname !== here) return;
    show(readStep(), { focus: false });
  };
  window.addEventListener("popstate", onPop);

  const addr = addressSearch(root, reduced);
  if (addr) cleanups.push(addr);

  // First paint: the inline script already set the step; entrance of the confirmation on a direct load.
  current = readStep();
  root.dataset.step = String(current);
  root.dataset.pstep = String(current);
  if (current === STEP_COUNT && !reduced) enter(current, current, false, false, 0.9);

  return () => {
    root.removeEventListener("click", onClick);
    window.removeEventListener("submit", onSubmit, true);
    window.removeEventListener("popstate", onPop);
    for (const t of timers) clearTimeout(t);
    tween?.kill();
    for (const c of cleanups) c();
    root.removeAttribute("data-enhanced");
    form.noValidate = false;
  };
};

registerRecipe("appraisal-flow", flow);
