import { mapMarkers } from "../mapMarkers";
import type { Recipe } from "../types";

/**
 * Recipes owned by the kit-data package (docs/component-inventory.md §8).
 * Add entries as `"name": recipe, // MO-xx`; index.ts merges this map into the registry.
 */
export const recipes = {
  "map-markers": mapMarkers, // MO-21: hover, select, panTo, keys
} satisfies Record<string, Recipe>;
