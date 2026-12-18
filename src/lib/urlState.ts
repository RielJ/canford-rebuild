import type { OpportunityStatus, OpportunityType } from "./sites";

/**
 * Filter state in the URL: `/opportunities?view=map&status=eoi&type=development`. The grid and
 * the map read the same state. Writes use `pushState`, so back and forward step through filter
 * changes; `subscribe` fires on `popstate` so the page follows. Defaults are left out of the URL.
 */

export const VIEWS = ["grid", "map"] as const satisfies readonly string[];
export const STATUSES = ["eoi", "offer", "off"] as const satisfies readonly OpportunityStatus[];
export const TYPES = ["development", "collective", "whole"] as const satisfies readonly OpportunityType[];

export type View = (typeof VIEWS)[number];

export type FilterState = {
  view: View;
  status: OpportunityStatus | null;
  type: OpportunityType | null;
};

export const DEFAULT_STATE: FilterState = { view: "grid", status: null, type: null };

const pick = <T extends string>(list: readonly T[], value: string | null): T | null =>
  list.find((v) => v === value) ?? null;

/** Parse a query string. Unknown values fall back to the defaults, so a stale link still works. */
export function parseFilterState(search: string | URLSearchParams): FilterState {
  const p = typeof search === "string" ? new URLSearchParams(search) : search;
  return {
    view: pick(VIEWS, p.get("view")) ?? DEFAULT_STATE.view,
    status: pick(STATUSES, p.get("status")),
    type: pick(TYPES, p.get("type")),
  };
}

/** Serialise to a query string without the leading "?"; defaults are omitted. */
export function serializeFilterState(state: FilterState): string {
  const p = new URLSearchParams();
  if (state.view !== DEFAULT_STATE.view) p.set("view", state.view);
  if (state.status) p.set("status", state.status);
  if (state.type) p.set("type", state.type);
  return p.toString();
}

/** The current state from `location.search`. */
export function readFilterState(): FilterState {
  return parseFilterState(window.location.search);
}

/**
 * Write the state to the URL. A change adds a history entry (so Back undoes it); pass
 * `replace` for changes that should not (initial normalisation). No-op when nothing changed.
 */
export function writeFilterState(state: FilterState, opts: { replace?: boolean } = {}): void {
  const query = serializeFilterState(state);
  const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  if (url === `${window.location.pathname}${window.location.search}${window.location.hash}`) return;
  if (opts.replace) window.history.replaceState(window.history.state, "", url);
  else window.history.pushState(window.history.state, "", url);
}

/** Call `onChange` with the new state on Back and Forward. Returns the unsubscribe function. */
export function subscribeFilterState(onChange: (state: FilterState) => void): () => void {
  const handler = () => onChange(readFilterState());
  window.addEventListener("popstate", handler);
  return () => window.removeEventListener("popstate", handler);
}
