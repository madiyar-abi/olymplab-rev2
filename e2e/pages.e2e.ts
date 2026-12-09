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

test("английская версия: данные из базы на английском", async ({ page }) => {
  await page.goto("/en/paths");
  await expect(page.getByText("Basics and implementation")).toBeVisible();
  await expect(page.getByText("Основы и реализация")).toHaveCount(0);
  await page.goto("/en/paths/dp");
  await expect(page.getByRole("heading", { level: 1, name: "Dynamic programming" })).toBeVisible();
  await page.goto("/en/problems/cses-1633");
  await expect(page.getByRole("link", { name: "dp", exact: true })).toHaveAttribute("href", /tag=%D0%B4%D0%BF/); // фильтр по-прежнему по русскому тегу
  await page.goto("/en/olympiads/roi");
  await expect(page.getByText(/Final Stage, Day 1/).first()).toBeVisible();
  await page.goto("/en/olympiads/joi");
  await expect(page.getByText("Paint Color (ペンキの色)")).toBeVisible();
  await page.goto("/en/platforms");
  await expect(page.getByText("A classic collection of 300+ problems by topic.")).toBeVisible();
  await page.goto("/paths");
  await expect(page.getByText("Основы и реализация")).toBeVisible();
});

test("английская версия: переведённая лекция и ссылка на её разбор", async ({ page }) => {
  await page.goto("/en/paths/basics/lecture");
  await expect(page.getByRole("heading", { level: 2, name: "Walkthrough: Increasing Array" })).toBeVisible();
  expect(await page.locator("article").innerText()).not.toMatch(/[а-яё]/i);
  await page.goto("/en/problems/cses-1094");
  await expect(page.getByRole("link", { name: "Explained in the lecture" })).toHaveAttribute(
    "href",
    "/en/paths/basics/lecture#walkthrough-increasing-array",
  );
  await page.goto("/paths/basics/lecture");
  await expect(page.getByRole("heading", { level: 2, name: "Разбор: Increasing Array" })).toBeVisible();
});
