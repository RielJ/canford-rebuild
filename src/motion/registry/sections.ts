import { pathDraw } from "../pathDraw";
import { stickySync } from "../stickySync";
import type { Recipe } from "../types";

/**
 * Recipes owned by the kit-sections package (docs/component-inventory.md §8).
 * Add entries as `"name": recipe, // MO-xx`; index.ts merges this map into the registry.
 */
export const recipes = {
  "path-draw": pathDraw, // MO-07
  "sticky-sync": stickySync, // MO-10
} satisfies Record<string, Recipe>;
