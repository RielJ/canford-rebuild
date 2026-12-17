import { demo, isDemoAction } from "./demo";

/**
 * Plain HTML forms with `data-demo-form="<action>"` validate with the browser's constraint
 * API (DS 08: on blur, never per keystroke), show the error under the field, and on a valid
 * submit raise the demo toast and reset. Messages come from `data-error` on the field.
 *
 * Field markup: <input id name aria-describedby="x-error" data-error="..."> + <p id="x-error" hidden>
 */

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const isField = (el: EventTarget | null): el is Field =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;

function errorNode(field: Field): HTMLElement | null {
  const id = field
    .getAttribute("aria-describedby")
    ?.split(" ")
    .find((x) => x.endsWith("-error"));
  return id ? document.getElementById(id) : null;
}

function showValidity(field: Field): boolean {
  const valid = field.checkValidity();
  const node = errorNode(field);
  if (valid) {
    field.removeAttribute("aria-invalid");
    if (node) node.hidden = true;
  } else {
    field.setAttribute("aria-invalid", "true");
    if (node) {
      const text = node.querySelector("[data-error-text]") ?? node;
      text.textContent = field.dataset.error ?? field.validationMessage;
      node.hidden = false;
    }
  }
  return valid;
}

let bound = false;

export function delegateDemoForms(): void {
  if (bound) return;
  bound = true;

  document.addEventListener(
    "blur",
    (event) => {
      const field = event.target;
      if (!isField(field) || !field.form?.dataset.demoForm) return;
      if (field.value === "" && !field.hasAttribute("aria-invalid")) return;
      showValidity(field);
    },
    true,
  );

  document.addEventListener("input", (event) => {
    const field = event.target;
    // Only clear an existing error while typing; never raise one per keystroke.
    if (isField(field) && field.hasAttribute("aria-invalid") && field.checkValidity()) {
      showValidity(field);
    }
  });

  // Capture phase: Astro's ClientRouter also listens for submit on document (registered first)
  // and turns GET forms into navigations unless the event is already defaultPrevented.
  document.addEventListener(
    "submit",
    (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      const action = form.dataset.demoForm;
      if (!action) return;
      event.preventDefault();
      const fields = [...form.elements].filter(isField);
      const invalid = fields.filter((f) => !showValidity(f));
      if (invalid.length) {
        invalid[0]?.focus();
        return;
      }
      if (isDemoAction(action)) demo(action);
      form.reset();
    },
    true,
  );
}
