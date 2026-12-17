import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { countUp } from "./countUp";
import { drift } from "./drift";
import { headerState } from "./headerState";
import { heroSettle } from "./heroSettle";
import { imageWipe } from "./imageWipe";
import { lineRise } from "./lineRise";
import { livePulse } from "./livePulse";
import { lotFill } from "./lotFill";
import { markerDrop } from "./markerDrop";
import { recipes as controlsRecipes } from "./registry/controls";
import { recipes as dataRecipes } from "./registry/data";
import { recipes as sectionsRecipes } from "./registry/sections";
import { reveal } from "./reveal";
import { ruleDraw } from "./ruleDraw";
import { sheet } from "./sheet";
import { stage } from "./stage";
import type { Recipe } from "./types";

gsap.registerPlugin(ScrollTrigger);

/**
 * Every catalogue recipe that attaches by attribute: `data-motion="line-rise reveal"`.
 * Islands use the same helpers through useGSAP instead of attributes.
 */
const RECIPES = {
  "header-state": headerState, // MO-01
  "hero-settle": heroSettle, // MO-02
  "line-rise": lineRise, // MO-03
  reveal, // MO-04
  "image-wipe": imageWipe, // MO-05
  "rule-draw": ruleDraw, // MO-06
  "count-up": countUp, // MO-08
  drift, // MO-09
  stage, // MO-11
  "lot-fill": lotFill, // MO-12
  "live-pulse": livePulse, // MO-20
  "marker-drop": markerDrop, // MO-21
  sheet, // bottom sheet (P1 hero, mobile)
  ...controlsRecipes,
  ...sectionsRecipes,
  ...dataRecipes,
} satisfies Record<string, Recipe>;

export type RecipeName = keyof typeof RECIPES;

const isRecipe = (name: string): name is RecipeName => Object.hasOwn(RECIPES, name);

let mm: gsap.MatchMedia | undefined;

/** Extra recipes registered by page scripts (the "Only here" lines). */
const extra = new Map<string, Recipe>();
export function registerRecipe(name: string, recipe: Recipe): void {
  extra.set(name, recipe);
}

/* Once-per-session moments. Storage can throw (privacy modes); then the moment always plays. */
const SESSION_PREFIX = "cf-motion:";
function hasPlayed(key: string): boolean {
  try {
    return sessionStorage.getItem(SESSION_PREFIX + key) === "1";
  } catch {
    return false;
  }
}
function markPlayed(key: string): void {
  try {
    sessionStorage.setItem(SESSION_PREFIX + key, "1");
  } catch {
    /* not persisted; the moment plays again next load */
  }
}

export function initMotion(root: ParentNode = document): void {
  mm?.revert();
  mm = gsap.matchMedia();
  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      reduced: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const reduced = Boolean(context.conditions?.reduced);
      const cleanups: Array<() => void> = [];
      const played = new Set<string>();
      for (const el of root.querySelectorAll<HTMLElement>("[data-motion]")) {
        const session = el.closest<HTMLElement>("[data-motion-session]")?.dataset.motionSession;
        if (session) played.add(session);
        const atRest = session !== undefined && hasPlayed(session);
        for (const name of (el.dataset.motion ?? "").split(/\s+/)) {
          const recipe = isRecipe(name) ? RECIPES[name] : extra.get(name);
          const cleanup = recipe?.(el, { reduced, atRest });
          if (cleanup) cleanups.push(cleanup);
        }
      }
      for (const key of played) markPlayed(key);
      document.documentElement.classList.add("motion-ready");
      return () => {
        for (const c of cleanups) c();
      };
    },
  );
}

export function killMotion(): void {
  mm?.revert();
  mm = undefined;
  for (const t of ScrollTrigger.getAll()) t.kill();
}
