import { test } from "@playwright/test";
import { ROUTES } from "./routes";

/** Full-page captures for comparing with the Pinion frames. Output: docs/compare/. */
const WIDTHS = [1440, 390] as const;

for (const route of ROUTES) {
  for (const width of WIDTHS) {
    test(`${route} @ ${width}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: width > 600 ? 900 : 844 });
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const slug = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
      await page.screenshot({ path: `docs/compare/${slug}-${width}.png`, fullPage: true });
    });
  }
}
