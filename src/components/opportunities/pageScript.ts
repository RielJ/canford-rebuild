import { gsap } from "gsap";
import { demo } from "@/lib/demo";
import { type FilterState, parseFilterState, subscribeFilterState } from "@/lib/urlState";
import { dur, ease, stagger } from "@/motion/tokens";
import { isSortKey, SORTS, type SortKey } from "./sort";

/**
 * P2 page script (index.astro). One state (type, status, view, sort) lives in the chips and
 * dropdowns of the filter bar and in the URL (`?view=map&status=eoi&type=development&sort=area`).
 * lib/urlState.ts knows grid and map only, so this script reads and writes the URL itself for the
 * `list` view and the `sort` key, and leaves `view` out only when it is the device default
 * (the map on desktop, the grid on phones).
 *
 * Views: Grid, Map, List are panes (`[data-view-pane]`). Phones have no List, so a `?view=list`
 * link opens the card list there. MO-15 filter runs on the grid and the list from the same chips;
 * this script reads the grid's hidden state as the single list of visible sites.
 */

type View = "grid" | "map" | "list";
type State = Omit<FilterState, "view"> & { view: View; sort: SortKey };

const root = document.querySelector<HTMLElement>("[data-opportunities]");
if (root) {
  const scope: HTMLElement = root;
  const need = (sel: string): HTMLElement => {
    const el = scope.querySelector<HTMLElement>(sel);
    if (!el) throw new Error(`Opportunities page is missing ${sel}`);
    return el;
  };
  const bar = need("[data-filter-bar]");
  const desktop = matchMedia("(min-width: 1024px)");
  const phone = matchMedia("(max-width: 1023px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const chip = (group: string, value: string) =>
    bar.querySelector<HTMLElement>(
      `[data-chip-group="${group}"] [data-chip-value="${value}"], [data-chip-group="${group}"] input[value="${value}"]`,
    );
  const panes = [...root.querySelectorAll<HTMLElement>("[data-view-pane]")];
  const stage = root.querySelector<HTMLElement>("[data-map-view] [data-motion~='map-markers']");
  const plane = stage?.querySelector<HTMLElement>(".map-plane") ?? null;
  const cards = [...root.querySelectorAll<HTMLElement>("[data-map-card]")];
  const gridPane = need("[data-view-pane='grid']");
  const sortSelect = bar.querySelector<HTMLSelectElement>("select[name='sort']");
  const statusSelect = bar.querySelector<HTMLSelectElement>("select[name='status']");
  const pad = (n: number) => String(n).padStart(2, "0");

  /** The grid's items in their current (sorted) order; the list and the map follow them. */
  const gridItems = () => [...gridPane.querySelectorAll<HTMLElement>("[data-filter-item]")];
  const visibleIds = () =>
    gridItems()
      .filter((i) => !i.hidden)
      .flatMap((i) => (i.dataset.siteId ? [i.dataset.siteId] : []));

  const pressed = (group: string): string => {
    const el = bar.querySelector<HTMLElement>(
      `[data-chip-group="${group}"] [aria-pressed="true"], [data-chip-group="${group}"] input:checked`,
    );
    if (!el) return "all";
    return el instanceof HTMLInputElement ? el.value : (el.dataset.chipValue ?? "all");
  };
  const currentSort = (): SortKey => {
    const v = sortSelect?.value;
    return isSortKey(v) ? v : "closing";
  };
  const current = (): State => {
    const t = pressed("type");
    const s = pressed("status");
    const v = pressed("view");
    return {
      view: v === "map" || v === "list" ? v : "grid",
      type: t === "all" ? null : (t as FilterState["type"]),
      status: s === "all" ? null : (s as FilterState["status"]),
      sort: currentSort(),
    };
  };

  // URL <-> state. The default view depends on the device (map on desktop, card list on phones).
  const defaultView = (): View => (desktop.matches ? "map" : "grid");
  const readState = (): State => {
    const p = new URLSearchParams(window.location.search);
    const base = parseFilterState(p);
    const view = p.get("view");
    const sort = p.get("sort");
    return {
      view: view === "grid" || view === "map" || view === "list" ? view : defaultView(),
      type: base.type,
      status: base.status,
      sort: isSortKey(sort) ? sort : "closing",
    };
  };
  const writeState = (s: State) => {
    const p = new URLSearchParams();
    if (s.view !== defaultView()) p.set("view", s.view);
    if (s.status) p.set("status", s.status);
    if (s.type) p.set("type", s.type);
    if (s.sort !== "closing") p.set("sort", s.sort);
    const query = p.toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    if (url === `${window.location.pathname}${window.location.search}${window.location.hash}`) return;
    window.history.pushState(window.history.state, "", url);
  };

  // ── Views ──────────────────────────────────────────────
  const showView = (view: View) => {
    const shown = view === "list" && phone.matches ? "grid" : view;
    for (const p of panes) p.hidden = p.dataset.viewPane !== shown;
    if (root.dataset.view !== shown) {
      root.dataset.view = shown;
      if (shown === "map" && phone.matches) window.scrollTo(0, 0);
    }
    syncMarkers();
  };

  // ── Map ────────────────────────────────────────────────
  /** Keeps the card's progress bar, "01 / 12", the "Next" row and the legend counts in step with the filters. */
  const refreshCard = () => {
    const ids = visibleIds();
    const card = cards.find((c) => !c.hidden);
    const cardId = card?.dataset.mapCard;
    const at = cardId ? ids.indexOf(cardId) : -1;
    if (card && at >= 0) {
      card.querySelectorAll<HTMLElement>("[data-map-seg]").forEach((seg, n) => {
        seg.hidden = n >= ids.length;
        seg.toggleAttribute("data-on", n === at);
      });
      const pos = card.querySelector<HTMLElement>("[data-map-pos]");
      const total = card.querySelector<HTMLElement>("[data-map-total]");
      if (pos) pos.textContent = pad(at + 1);
      if (total) total.textContent = pad(ids.length);
    }
    const nextId = at >= 0 && ids.length > 1 ? ids[(at + 1) % ids.length] : undefined;
    for (const b of root.querySelectorAll<HTMLElement>("[data-map-goto]"))
      b.hidden = b.dataset.mapGoto !== nextId;
    const nextRow = root.querySelector<HTMLElement>("[data-map-next]");
    if (nextRow) nextRow.hidden = !nextId;
    const items = gridItems();
    for (const el of root.querySelectorAll<HTMLElement>("[data-legend-count]")) {
      const status = el.dataset.legendCount;
      el.textContent = String(items.filter((i) => !i.hidden && i.dataset.filterStatus === status).length);
    }
  };
  const selectCard = (id: string | undefined) => {
    for (const c of cards) c.hidden = c.dataset.mapCard !== id;
    refreshCard();
  };
  // map:select-id moves the pin without announcing, so swap the card here too.
  const selectSite = (id: string, pan: boolean) => {
    stage?.dispatchEvent(new CustomEvent("map:select-id", { detail: { id, pan } }));
    selectCard(id);
  };
  // Markers follow the grid: a site is hidden on the map when its grid item is filtered out.
  const syncMarkers = () => {
    if (!stage) return;
    const ids = visibleIds();
    const visible = new Set(ids);
    for (const site of stage.querySelectorAll<HTMLElement>(".map-site")) {
      const id = site.querySelector<HTMLElement>("[data-site-id]")?.dataset.siteId ?? site.dataset.siteId;
      site.hidden = !visible.has(id ?? "");
    }
    const empty = root.querySelector<HTMLElement>("[data-map-view] [data-filter-empty]");
    if (empty) empty.hidden = visible.size > 0;
    const active = cards.find((c) => !c.hidden);
    const activeId = active?.dataset.mapCard;
    if ((!activeId || !visible.has(activeId)) && ids[0]) selectSite(ids[0], false);
    else refreshCard();
  };
  stage?.addEventListener("map:select", (e) => selectCard((e as CustomEvent<{ id: string }>).detail.id));
  for (const btn of root.querySelectorAll<HTMLElement>("[data-map-step]")) {
    btn.addEventListener("click", () => {
      const step = Number(btn.dataset.mapStep);
      const visible = visibleIds();
      const at = cards.findIndex((c) => !c.hidden);
      const id = cards[at]?.dataset.mapCard ?? visible[0];
      const i = Math.max(0, visible.indexOf(id ?? ""));
      const next = visible[(i + step + visible.length) % visible.length];
      if (next) selectSite(next, true);
    });
  }
  for (const btn of root.querySelectorAll<HTMLElement>("[data-map-goto]")) {
    btn.addEventListener("click", () => btn.dataset.mapGoto && selectSite(btn.dataset.mapGoto, true));
  }

  // Zoom: the plane grows around its centre, the pan follows the selected site (panTo reads the plane size).
  const ZOOMS = [1, 1.5, 2, 3];
  let zoomAt = 0;
  const zoomBtn = (kind: string) => root.querySelectorAll<HTMLButtonElement>(`[data-zoom="${kind}"]`);
  const setZoom = (to: number) => {
    zoomAt = Math.max(0, Math.min(ZOOMS.length - 1, to));
    if (zoomAt === 0) plane?.style.removeProperty("--plane-w");
    else plane?.style.setProperty("--plane-w", `calc(max(100cqw, 150cqh) * ${ZOOMS[zoomAt]})`);
    for (const b of zoomBtn("in")) b.disabled = zoomAt === ZOOMS.length - 1;
    for (const b of zoomBtn("out")) b.disabled = zoomAt === 0;
    centre();
  };
  const centre = () => {
    const id = stage?.dataset.selected;
    if (id) stage?.dispatchEvent(new CustomEvent("map:select-id", { detail: { id, pan: true } }));
  };
  for (const b of zoomBtn("in")) b.addEventListener("click", () => setZoom(zoomAt + 1));
  for (const b of zoomBtn("out")) b.addEventListener("click", () => setZoom(zoomAt - 1));
  for (const b of zoomBtn("reset")) b.addEventListener("click", centre);
  for (const b of zoomBtn("out")) b.disabled = true;

  // "Search as I move the map" (demo: the basemap is static) and "Saved search" are switches.
  const searchSwitches = [...root.querySelectorAll<HTMLElement>("[data-search-move]")];
  for (const sw of searchSwitches) {
    sw.addEventListener("click", () => {
      const on = sw.getAttribute("aria-checked") !== "true";
      for (const other of searchSwitches) other.setAttribute("aria-checked", String(on));
    });
  }
  for (const sw of root.querySelectorAll<HTMLElement>("[data-saved-search]")) {
    sw.addEventListener("click", () => {
      const on = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", String(on));
      if (on) demo("saved-search");
    });
  }
  // Phone map bar: the list button.
  bar.querySelector<HTMLElement>("[data-view-set]")?.addEventListener("click", (e) => {
    chip("view", (e.currentTarget as HTMLElement).dataset.viewSet ?? "grid")?.click();
  });

  // ── Sort ───────────────────────────────────────────────
  const applySort = (key: SortKey) => {
    const num = (el: HTMLElement, name: string) => Number(el.dataset[name] ?? 0);
    const order = (a: HTMLElement, b: HTMLElement) => num(a, "sortOrder") - num(b, "sortOrder");
    const cmp: Record<SortKey, (a: HTMLElement, b: HTMLElement) => number> = {
      closing: order,
      area: (a, b) => num(b, "sortArea") - num(a, "sortArea") || order(a, b),
      name: (a, b) => (a.dataset.sortName ?? "").localeCompare(b.dataset.sortName ?? "") || order(a, b),
    };
    for (const list of root.querySelectorAll<HTMLElement>("[data-motion='filter']")) {
      const els = [...list.children].filter(
        (c): c is HTMLElement => c instanceof HTMLElement && c.hasAttribute("data-filter-item"),
      );
      list.append(...els.sort(cmp[key]));
    }
    const label = SORTS.find((s) => s.value === key)?.label.toLowerCase() ?? "";
    for (const el of root.querySelectorAll<HTMLElement>("[data-map-sort]")) el.textContent = label;
    syncMarkers();
    paginate();
  };
  const syncSelects = () => {
    if (statusSelect) statusSelect.value = pressed("status");
  };
  sortSelect?.addEventListener("change", () => {
    applySort(currentSort());
    writeState(current());
  });
  statusSelect?.addEventListener("change", () => chip("status", statusSelect.value)?.click());

  // Chips -> URL and view. MO-15 filter listens to the same chipchange events for the grid and the list.
  let applying = false;
  bar.addEventListener("chipchange", () => {
    syncSelects();
    updateBadge();
    if (applying) return;
    const state = current();
    showView(state.view);
    writeState(state);
  });
  root.addEventListener("filterchange", syncMarkers);

  // Load more (I5T-0): phones list five at a time; "Load more" appends five with a reveal stagger.
  const PAGE = 5;
  const more = root.querySelector<HTMLElement>("[data-load-more]");
  const moreBtn = root.querySelector<HTMLElement>("[data-load-more-btn]");
  let limit = PAGE;
  function paginate(reveal = false) {
    const visible = gridItems().filter((i) => !i.hidden);
    const added: HTMLElement[] = [];
    visible.forEach((el, i) => {
      const paged = phone.matches && i >= limit;
      if (!paged && el.hasAttribute("data-paged")) added.push(el);
      el.toggleAttribute("data-paged", paged);
    });
    const shown = phone.matches ? Math.min(limit, visible.length) : visible.length;
    const set = (sel: string, v: string) => {
      const el = scope.querySelector<HTMLElement>(sel);
      if (el) el.textContent = v;
    };
    set("[data-load-shown]", String(shown));
    set("[data-load-total]", String(visible.length));
    set("[data-showing]", visible.length ? `Showing 1–${shown}` : "No sites");
    const barEl = scope.querySelector<HTMLElement>("[data-load-bar]");
    if (barEl) barEl.style.width = `${visible.length ? (shown / visible.length) * 100 : 0}%`;
    if (more) more.hidden = visible.length <= PAGE || shown >= visible.length;
    if (reveal && added.length) {
      if (reduced.matches) return;
      gsap.fromTo(
        added,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: dur("reveal"),
          ease: ease("settle"),
          stagger: stagger(),
          clearProps: "opacity,visibility,transform",
        },
      );
    }
  }
  moreBtn?.addEventListener("click", () => {
    limit += PAGE;
    paginate(true);
  });
  root.addEventListener("filterchange", () => {
    limit = PAGE;
    paginate();
  });
  // I52-0: the phone toggle reads "List" (the card list) and "Map"; the desktop one Grid / Map / List.
  const relabel = () => {
    const text = [...(chip("view", "grid")?.childNodes ?? [])].find(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
    );
    if (text) text.textContent = phone.matches ? "List" : "Grid";
  };
  relabel();
  phone.addEventListener("change", () => {
    relabel();
    paginate();
    showView(current().view);
  });
  paginate();

  // Filters sheet (I52-0): choices stay in the sheet until "Show N sites", then the real chips move.
  const sheet = document.querySelector<HTMLDialogElement>("[data-filter-sheet]");
  const badge = bar.querySelector<HTMLElement>("[data-filters-badge]");
  function updateBadge() {
    const s = current();
    const n = (s.type ? 1 : 0) + (s.status ? 1 : 0);
    if (badge) {
      badge.hidden = n === 0;
      badge.textContent = String(n);
    }
  }
  if (sheet) {
    const opt = (group: string) => [
      ...sheet.querySelectorAll<HTMLElement>(`[data-sheet-group="${group}"] [data-sheet-option]`),
    ];
    const chosen = (group: string) =>
      opt(group).find((o) => o.getAttribute("aria-pressed") === "true")?.dataset.sheetOption ?? "all";
    const pick = (group: string, value: string) => {
      for (const o of opt(group)) o.setAttribute("aria-pressed", String(o.dataset.sheetOption === value));
    };
    const count = () => {
      const t = chosen("type");
      const s = chosen("status");
      const n = gridItems().filter(
        (i) => (t === "all" || i.dataset.filterType === t) && (s === "all" || i.dataset.filterStatus === s),
      ).length;
      const out = sheet.querySelector<HTMLElement>("[data-sheet-count]");
      if (out) out.textContent = String(n);
    };
    bar.querySelector<HTMLElement>("[data-filters-open]")?.addEventListener("click", () => {
      pick("type", pressed("type"));
      pick("status", pressed("status"));
      count();
      sheet.showModal();
    });
    sheet.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;
      if (target === sheet || target.closest("[data-sheet-close]")) return sheet.close();
      const o = target.closest<HTMLElement>("[data-sheet-option]");
      const group = o?.closest<HTMLElement>("[data-sheet-group]")?.dataset.sheetGroup;
      if (o?.dataset.sheetOption && group) {
        pick(group, o.dataset.sheetOption);
        count();
      }
      if (target.closest("[data-sheet-clear]")) {
        pick("type", "all");
        pick("status", "all");
        count();
      }
      if (target.closest("[data-sheet-apply]")) {
        for (const g of ["type", "status"]) if (pressed(g) !== chosen(g)) chip(g, chosen(g))?.click();
        sheet.close();
      }
    });
    // The page matches the desktop layout when it grows: close a sheet left open.
    desktop.addEventListener("change", (e) => e.matches && sheet.open && sheet.close());
  }

  // URL -> chips, dropdowns and panes (first load, Back and Forward).
  const apply = (state: State) => {
    applying = true;
    const view: View = phone.matches && state.view === "list" ? "grid" : state.view;
    const want = { type: state.type ?? "all", status: state.status ?? "all", view };
    for (const [group, value] of Object.entries(want)) {
      if (pressed(group) !== value) chip(group, value)?.click();
    }
    applying = false;
    if (sortSelect && sortSelect.value !== state.sort) sortSelect.value = state.sort;
    applySort(state.sort);
    syncSelects();
    showView(view);
    updateBadge();
  };
  // Wait for motion's pill-slide to attach (Base inits it on astro:page-load) before clicking chips.
  const start = () => setTimeout(() => apply(readState()), 0);
  if (document.documentElement.classList.contains("motion-ready")) start();
  else document.addEventListener("astro:page-load", start, { once: true });
  subscribeFilterState(() => apply(readState()));
}
