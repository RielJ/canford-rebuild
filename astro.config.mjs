// @ts-check
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://canford-rebuild.rielj.xyz",
  output: "static",
  trailingSlash: "ignore",
  prefetch: { prefetchAll: false, defaultStrategy: "hover" },
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwindcss()],
  },
});
