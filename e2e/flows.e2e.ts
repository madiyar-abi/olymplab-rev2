import { expect, test } from "@playwright/test";

test("поиск в каталоге находит задачу", async ({ page }) => {
  await page.goto("/problems");
  await page.getByPlaceholder("Название задачи").fill("Dice Combinations");
  await expect(page.getByRole("link", { name: "Dice Combinations" }).first()).toBeVisible();
});

test("⌘K находит раздел лекции и ведёт к нему", async ({ page }) => {
  await page.goto("/problems");
  await page.getByRole("button", { name: /Поиск/ }).click();
  await page.getByRole("combobox", { name: "Поиск по сайту" }).fill("дейкстр");
  await expect(page.getByRole("option", { name: /Дейкстра/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/paths\/graphs\/lecture#/);
});

test("вопрос самопроверки раскрывается", async ({ page }) => {
  await page.goto("/paths/graphs/lecture");
  const q = page.locator("details").filter({ has: page.locator("summary", { hasText: "Почему BFS" }) });
  await q.locator("summary").click();
  await expect(q).toHaveAttribute("open", "");
});

test("тренировка: старт, отметка, итог и история", async ({ page }) => {
  await page.goto("/practice");
  await page.getByRole("button", { name: "Начать тренировку" }).click();
  await expect(page.getByText("Осталось")).toBeVisible();
  await expect(page.locator("ol li")).toHaveCount(4);
  await page.locator("ol li").first().getByRole("button", { name: "Отметить решённой" }).click();
  await page.getByRole("button", { name: "Завершить" }).click();
  await expect(page.getByText("1 из 4")).toBeVisible();
  await expect(page.getByText("Прошлые тренировки")).toBeVisible();
});

test("отложенная задача появляется на «Обзоре»", async ({ page }) => {
  await page.goto("/problems/cses-1633");
  await page.getByRole("button", { name: "Отложить", exact: true }).click();
  await expect(page.getByRole("button", { name: "Отложено" })).toBeVisible();
  await page.goto("/overview");
  await expect(page.getByRole("heading", { name: /Отложенные/ })).toBeVisible();
  await expect(page.getByText("Dice Combinations").first()).toBeVisible();
});

test("тренировка по теме из адреса", async ({ page }) => {
  await page.goto("/practice?tag=графы");
  await expect(page.getByLabel("Тема")).toHaveValue("графы");
});

test("подсказка: из списка темы открыта сразу, на странице задачи раскрывается", async ({ page }) => {
  await page.goto("/paths/dp");
  await page.getByRole("link", { name: "Подсказка: Dice Combinations" }).click();
  await expect(page).toHaveURL(/\/problems\/cses-1633#hint$/);
  await expect(page.locator("details#hint")).toHaveAttribute("open", "");
  await expect(page.getByText("dp[s] = dp[s−1]")).toBeVisible();

  await page.goto("/problems/cses-1634");
  const hint = page.locator("details#hint");
  await expect(hint).not.toHaveAttribute("open", "");
  await hint.locator("summary").click();
  await expect(hint).toHaveAttribute("open", "");
});

test("разбор в лекции ведёт на страницу задачи внутри сайта", async ({ page }) => {
  await page.goto("/paths/graphs/lecture");
  const link = page.locator("article").getByRole("link", { name: "Labyrinth" }).first();
  await expect(link).not.toHaveAttribute("target", "_blank");
  await link.click();
  await expect(page).toHaveURL(/\/problems\/cses-1193$/);
});

test("задача, разобранная в лекции, ссылается на раздел разбора", async ({ page }) => {
  await page.goto("/problems/cses-1193");
  await page.getByRole("link", { name: "Разбор в лекции" }).click();
  await expect(page).toHaveURL(/\/paths\/graphs\/lecture#/);
  expect(decodeURIComponent(new URL(page.url()).hash)).toBe("#разбор-labyrinth");
});

test("тема ведёт к следующей по порядку изучения, у последней ссылки нет", async ({ page }) => {
  await page.goto("/paths/basics");
  await page.getByRole("link", { name: /Следующая тема/ }).click();
  await expect(page).toHaveURL(/\/paths\/brute-force$/);
  await page.goto("/paths/techniques");
  await expect(page.getByRole("link", { name: /Следующая тема/ })).toHaveCount(0);
});
