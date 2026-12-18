import { disclose } from "../disclose";
import { dragRail } from "../dragRail";
import { filter } from "../filter";
import { formStates } from "../formStates";
import { hoverPreview } from "../hoverPreview";
import { pillSlide } from "../pillSlide";
import { stickyCta } from "../stickyCta";
import type { Recipe } from "../types";

/**
 * Recipes owned by the kit-controls package (docs/component-inventory.md §8).
 * Add entries as `"name": recipe, // MO-xx`; index.ts merges this map into the registry.
 * MO-13 card-hover is CSS only: `[data-card-hover]` in styles/kit/controls.css.
 */
export const recipes = {
  "pill-slide": pillSlide, // MO-14
  filter, // MO-15
  "hover-preview": hoverPreview, // MO-16
  "drag-rail": dragRail, // MO-17
  disclose, // MO-18
  "form-states": formStates, // MO-19
  "sticky-cta": stickyCta, // CTA bar (§3.1)
} satisfies Record<string, Recipe>;
