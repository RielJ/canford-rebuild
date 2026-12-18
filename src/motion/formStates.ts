import { gsap } from "gsap";
import { dur, ease } from "./tokens";
import type { Recipe } from "./types";

/**
 * MO-19 form-states. Attaches to a `[data-field]` (the `Field`, `Select` and `Textarea`
 * components) or to a `<form>`.
 *
 * Field: the brass underline (`[data-field-line]`, dark fields) draws on focus in CSS. The error is
 * raised on blur, never per keystroke, and fades in (opacity only, nothing shakes); it clears on
 * the next valid input. Messages come from `data-error` on the control, else the browser's.
 * Forms with `data-demo-form` get the same behaviour from lib/demoForm.ts; this recipe also
 * watches the error node so the fade runs either way.
 *
 * Form: the submit button goes label → progress → tick once a valid submit starts, then rests.
 * The button's children are wrapped on attach and restored on cleanup. Reduced: no movement
 * (opacity and the static ring only).
 */

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const CONTROL = "input, textarea, select";

const errorNode = (control: Control): HTMLElement | null => {
  const id = control
    .getAttribute("aria-describedby")
    ?.split(" ")
    .find((x) => x.endsWith("-error"));
  return id ? document.getElementById(id) : null;
};

function field(el: HTMLElement, reduced: boolean) {
  const control = el.querySelector<Control>(CONTROL);
  if (!control) return;
  const node = errorNode(control);
  const line = el.querySelector<HTMLElement>("[data-field-line]");

  const sync = () => {
    line?.toggleAttribute("data-invalid", control.hasAttribute("aria-invalid"));
  };

  /* Fade the message in whoever reveals it. */
  let mo: MutationObserver | undefined;
  if (node) {
    mo = new MutationObserver(() => {
      if (!node.hidden && !reduced) {
        gsap.fromTo(
          node,
          { opacity: 0 },
          {
            opacity: 1,
            duration: dur("quick"),
            ease: ease("standard"),
            overwrite: true,
            clearProps: "opacity",
          },
        );
      }
    });
    mo.observe(node, { attributes: true, attributeFilter: ["hidden"] });
  }
  const mo2 = new MutationObserver(sync);
  mo2.observe(control, { attributes: true, attributeFilter: ["aria-invalid"] });
  sync();

  /* Standalone fields validate themselves; demo forms already do (lib/demoForm.ts). */
  const own = !control.form?.dataset.demoForm;
  const show = () => {
    const valid = control.checkValidity();
    if (valid) {
      control.removeAttribute("aria-invalid");
      if (node) node.hidden = true;
      return;
    }
    control.setAttribute("aria-invalid", "true");
    if (node) {
      const text = node.querySelector("[data-error-text]") ?? node;
      text.textContent = control.dataset.error ?? control.validationMessage;
      node.hidden = false;
    }
  };
  const onBlur = () => {
    if (control.value === "" && !control.hasAttribute("aria-invalid")) return;
    show();
  };
  const onInput = () => {
    if (control.hasAttribute("aria-invalid") && control.checkValidity()) show();
  };
  if (own) {
    control.addEventListener("blur", onBlur);
    control.addEventListener("input", onInput);
  }

  return () => {
    mo?.disconnect();
    mo2.disconnect();
    control.removeEventListener("blur", onBlur);
    control.removeEventListener("input", onInput);
    if (node) gsap.killTweensOf(node);
  };
}

const TICK =
  '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8.5 L6.5 12 L13 4.5" /></svg>';

function form(el: HTMLFormElement, reduced: boolean) {
  const button = el.querySelector<HTMLButtonElement>('button[type="submit"], button:not([type])');
  if (!button) return;
  const original = [...button.childNodes];
  const label = document.createElement("span");
  label.setAttribute("data-submit-label", "");
  label.className = "inline-flex items-center gap-2.5";
  label.append(...original);
  const spinner = document.createElement("span");
  spinner.setAttribute("data-submit-progress", "");
  spinner.setAttribute("aria-hidden", "true");
  const tick = document.createElement("span");
  tick.setAttribute("data-submit-tick", "");
  tick.className = "items-center";
  tick.innerHTML = TICK;
  const status = document.createElement("span");
  status.className = "sr-only";
  status.setAttribute("role", "status");
  button.append(label, spinner, tick, status);
  button.setAttribute("data-submit-button", "");

  const timers: number[] = [];
  const set = (state: "idle" | "loading" | "done") => {
    if (state === "idle") {
      button.removeAttribute("data-state");
      button.style.minWidth = "";
      button.removeAttribute("aria-busy");
      return;
    }
    if (!button.style.minWidth) button.style.minWidth = `${button.offsetWidth}px`;
    button.dataset.state = state;
    button.setAttribute("aria-busy", String(state === "loading"));
    status.textContent = state === "done" ? "Sent" : "Sending";
  };
  /* Capture on window: it runs before lib/demoForm.ts resets the form, so validity is still true. */
  const onSubmit = (event: Event) => {
    if (event.target !== el || !el.checkValidity()) return;
    for (const t of timers.splice(0)) clearTimeout(t);
    set("loading");
    const wait = dur("slow") * 1000 * (reduced ? 1 : 2);
    timers.push(
      window.setTimeout(() => {
        set("done");
        timers.push(window.setTimeout(() => set("idle"), 1600));
      }, wait),
    );
  };
  window.addEventListener("submit", onSubmit, true);

  return () => {
    window.removeEventListener("submit", onSubmit, true);
    for (const t of timers) clearTimeout(t);
    set("idle");
    button.removeAttribute("data-submit-button");
    label.remove();
    spinner.remove();
    tick.remove();
    status.remove();
    button.prepend(...original);
  };
}

export const formStates: Recipe = (el, { reduced }) => {
  if (el instanceof HTMLFormElement) return form(el, reduced);
  return field(el, reduced);
};
