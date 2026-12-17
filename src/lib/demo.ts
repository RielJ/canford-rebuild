/**
 * Demo behaviour. Nothing is sent, booked, signed, downloaded or dialled.
 * Any element with `data-demo="<action>"` (and optional `data-demo-detail`) raises a toast
 * through a window CustomEvent, so plain .astro markup needs no island.
 */

const SENT = "Demo only, nothing was sent.";

const COPY = {
  "appraisal-submit": {
    title: "Appraisal request ready",
    description: "Demo only: in the live site Canford would call you within one business day.",
  },
  "site-pack": { title: "Site pack would be emailed", description: SENT },
  enquire: { title: "Enquiry would be sent to the agent", description: SENT },
  contact: { title: "Message would reach the office", description: SENT },
  "ca-sign": {
    title: "Agreement would be signed",
    description: "Demo only: the data room is unlocked for this session.",
  },
  "download-report": { title: "Report would download", description: "Demo only, no file is served." },
  "data-room-doc": { title: "Document would open", description: "Demo only, no file is served." },
  "add-to-calendar": { title: "Calendar invite would download", description: SENT },
  share: { title: "Share sheet would open", description: SENT },
  save: { title: "Site would be saved to your shortlist", description: SENT },
  newsletter: { title: "You would be subscribed", description: SENT },
  "report-email": { title: "Report would be emailed", description: SENT },
  call: { title: "Would call", description: "Demo only: no call is placed." },
  email: { title: "Would email", description: "Demo only: no mail client opens." },
  directions: { title: "Directions would open in Maps", description: SENT },
  "saved-search": { title: "Saved search would be created", description: SENT },
} as const satisfies Record<string, { title: string; description: string }>;

export type DemoAction = keyof typeof COPY;

export type DemoToastDetail = { title: string; description: string };

export const DEMO_EVENT = "demo:toast";

export function isDemoAction(value: string): value is DemoAction {
  return Object.hasOwn(COPY, value);
}

/** Raise the toast for an action. `detail` is appended to the title (a number, an address). */
export function demo(action: DemoAction, detail?: string): void {
  const copy = COPY[action];
  const title = detail ? `${copy.title} ${detail}` : copy.title;
  window.dispatchEvent(
    new CustomEvent<DemoToastDetail>(DEMO_EVENT, {
      detail: { title, description: copy.description },
    }),
  );
}

let delegated = false;

/** One document-level listener for every `[data-demo]` element, across view transitions. */
export function delegateDemoClicks(): void {
  if (delegated) return;
  delegated = true;
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const el = event.target.closest<HTMLElement>("[data-demo]");
    if (!el) return;
    const action = el.dataset.demo ?? "";
    if (!isDemoAction(action)) return;
    event.preventDefault();
    demo(action, el.dataset.demoDetail);
  });
}
