import type { Recipe } from "../types";

/**
 * Recipes owned by the kit-controls package (docs/component-inventory.md §8).
 * Add entries as `"name": recipe, // MO-xx`; index.ts merges this map into the registry.
 */
export const recipes = {} satisfies Record<string, Recipe>;
