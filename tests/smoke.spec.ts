import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

for (const route of ROUTES) {
  test.describe(route, () => {
    test("renders with one h1 and no console errors", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("footer")).toContainText("Concept redesign");
      expect(errors).toEqual([]);
    });

    test("has no serious axe violations", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      const serious = result.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  });
}

test("demo forms validate on submit and toast when valid", async ({ page }) => {
  await page.goto("/");
  const email = page.locator("#footer-email");
  await email.fill("nope");
  await page.locator("footer button[type=submit]").click();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#footer-email-error")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);

  await email.fill("you@canford.au");
  await page.locator("footer button[type=submit]").click();
  await expect(page.getByText("You would be subscribed")).toBeVisible();
});
