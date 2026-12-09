import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

// Каждая основная страница открывается, без ошибок в консоли, без горизонтальной прокрутки
// и без серьёзных нарушений доступности.
const pages = [
  ["/", "Олимпиадное программирование"],
  ["/overview", "Обзор"],
  ["/privacy", "Персональные данные"],
  ["/paths", "Темы"],
  ["/paths/dp", "Динамическое программирование"],
  ["/paths/graphs/lecture", "Графы"],
  ["/problems", "Задачи"],
  ["/practice", "Тренировка"],
  ["/olympiads", "Олимпиады"],
  ["/platforms", "Платформы"],
  ["/discuss", "Обсуждения"],
  ["/blog", "Блоги"],
  ["/groups", "Группы"],
  ["/stats", "Статистика"],
] as const;

for (const [path, heading] of pages) {
  test(`страница ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1:visible").first()).toContainText(heading);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).analyze();
    const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id);
    expect(serious).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("несуществующая страница отдаёт 404", async ({ page }) => {
  const res = await page.goto("/nope");
  expect(res?.status()).toBe(404);
});

test("у темы, лекции и задачи свои картинки для соцсетей", async ({ page, request }) => {
  for (const path of ["/paths/dp", "/paths/dp/lecture", "/problems/cses-1633", "/problems/qoj-6756"]) {
    await page.goto(path);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    const url = new URL(og!);
    // Картинки лежат под языковым сегментом: /ru/paths/dp/opengraph-image.
    expect(url.pathname).toMatch(new RegExp(`^/ru${path}/opengraph-image`));
    const res = await request.get(url.pathname + url.search);
    expect(res.headers()["content-type"]).toBe("image/png");
  }
});

test("английская версия: /en, переключатель языка и ссылки с префиксом", async ({ page }) => {
  await page.goto("/en/problems");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1, name: "Problems" })).toBeVisible();
  await expect(page.locator('a[hreflang="ru"]').first()).toHaveAttribute("href", "/problems");
  await page.goto("/problems");
  await expect(page.locator('a[hreflang="en"]').first()).toHaveAttribute("href", "/en/problems");
  await page.goto("/en/paths");
  await expect(page.getByRole("heading", { level: 1, name: "Topics" })).toBeVisible();
  await page.locator('a[href^="/en/paths/"]').first().click();
  await expect(page).toHaveURL(/\/en\/paths\/[a-z-]+$/);
});
