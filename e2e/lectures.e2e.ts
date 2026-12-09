import { readdirSync } from "node:fs";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Все лекции из content/lectures: открываются, без ошибок и серьёзных проблем axe, разбор ссылается на задачу,
// внутренние ссылки живые.
const slugs = readdirSync("content/lectures")
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.slice(0, -3));

for (const slug of slugs) {
  test(`лекция ${slug}`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const res = await page.goto(`/paths/${slug}/lecture`);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1:visible").first()).toBeVisible();
    await expect(page.locator('article a[href^="/problems/"]').first()).toBeVisible();
    const axe = await new AxeBuilder({ page }).analyze();
    const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id);
    expect(serious).toEqual([]);
    const internal = await page.locator('article a[href^="/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!.split("#")[0]))]);
    for (const href of internal) {
      // При потоковой отдаче «не найдено» может прийти со статусом 200, но всегда с noindex.
      const res = await request.get(href);
      expect(res.status(), href).toBe(200);
      expect(await res.text(), href).not.toContain('<meta name="robots" content="noindex"/>');
    }
    expect(errors).toEqual([]);
  });
}
