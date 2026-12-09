import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Все лекции из content/lectures: открываются, без ошибок, разбор ссылается на страницу задачи.
const slugs = readdirSync("content/lectures")
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.slice(0, -3));

for (const slug of slugs) {
  test(`лекция ${slug}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const res = await page.goto(`/paths/${slug}/lecture`);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1:visible").first()).toBeVisible();
    await expect(page.locator('article a[href^="/problems/"]').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}
