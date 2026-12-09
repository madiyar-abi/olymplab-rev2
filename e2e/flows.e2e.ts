import { expect, test } from "@playwright/test";

test("поиск в каталоге находит задачу", async ({ page }) => {
  await page.goto("/problems");
  await page.getByPlaceholder("Задача или олимпиада").fill("Dice Combinations");
  await expect(page.getByRole("link", { name: "Dice Combinations" }).first()).toBeVisible();
});

test("поиск по олимпиаде находит задачи с источником, страница ведёт на QOJ", async ({ page }) => {
  await page.goto("/problems");
  await page.getByPlaceholder("Задача или олимпиада").fill("USACO 2023 декабрь Gold");
  await expect(page.getByRole("link", { name: "Flight Routes" }).first()).toBeVisible();
  await expect(page.getByText("USACO 2023, декабрь, Gold").first()).toBeVisible();

  await page.goto("/problems/qoj-20848");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Flight Routes");
  await expect(page.getByRole("link", { name: /Решать на QOJ/ })).toHaveAttribute("href", "https://qoj.ac/problem/20848");
  // Темы олимпиадных задач — из Luogu: тег ведёт в каталог.
  await expect(page.getByRole("link", { name: "дп", exact: true })).toHaveAttribute("href", /tag=/);
});

test("китайская задача ищется по русскому названию и по оригиналу", async ({ page }) => {
  await page.goto("/problems");
  const search = page.getByPlaceholder("Задача или олимпиада");
  await search.fill("Османтусовое");
  await expect(page.getByRole("link", { name: "Османтусовое дерево (桂花树)" }).first()).toBeVisible();
  await search.fill("桂花树");
  await expect(page.getByRole("link", { name: "Османтусовое дерево (桂花树)" }).first()).toBeVisible();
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

test("архив олимпиады: тур с задачами, виртуальный тур с таймером", async ({ page }) => {
  await page.goto("/olympiads");
  await page.getByRole("link", { name: /USACO/ }).first().click();
  await expect(page).toHaveURL(/\/olympiads\/usaco$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Архив USACO");
  const tour = page.locator("li").filter({ has: page.getByRole("heading", { name: "декабрь, Gold", exact: true }) }).first();
  await expect(tour.getByRole("link")).toHaveCount(3);
  await tour.getByRole("button", { name: /Виртуальный тур, 4 ч/ }).click();
  await expect(page).toHaveURL(/\/practice$/);
  await expect(page.getByText(/Осталось, USACO \d{4}, декабрь, Gold/)).toBeVisible();
  await expect(page.getByText(/^3:59:/)).toBeVisible();
  await page.getByRole("button", { name: "Завершить" }).click();
  await expect(page.getByText("0 из 3")).toBeVisible();

  // Источник на странице задачи ведёт в архив к нужному году.
  await page.goto("/problems/qoj-20848");
  await expect(page.getByRole("link", { name: "USACO 2023, декабрь, Gold" })).toHaveAttribute("href", "/olympiads/usaco#y2023");
});

test("отметку решённой можно отменить с плашки", async ({ page }) => {
  await page.goto("/problems/cses-1633");
  const mark = page.getByRole("button", { name: "Отметить решённой" }).first();
  await mark.click();
  await expect(page.getByText("Отмечено решённой: Dice Combinations")).toBeVisible();
  await expect(page.getByRole("button", { name: "Снять отметку" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Отменить" }).click();
  await expect(page.getByRole("button", { name: "Отметить решённой" }).first()).toBeVisible();
  await expect(page.getByText("Отмечено решённой: Dice Combinations")).toHaveCount(0);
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

test("блоги: без входа редактор просит войти, чужого поста нет, у профиля есть посты и комментарии", async ({ page }) => {
  await page.goto("/blog");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Блоги");

  await page.goto("/blog/new");
  await expect(page.getByText("Войдите, чтобы писать посты.")).toBeVisible();

  // Несуществующий пост: 404 (при стриминге — метка noindex).
  const res = await page.goto("/blog/999999999");
  const html = await res!.text();
  expect(res!.status() === 404 || html.includes('<meta name="robots" content="noindex"/>')).toBe(true);
  await expect(page.getByRole("heading", { name: "Блоги" })).toHaveCount(0);

  await page.goto("/u/madiyar-abi");
  await expect(page.getByRole("heading", { name: "madiyar-abi" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Посты/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Комментарии/ })).toBeVisible();
});

test("профиль с ником Codeforces показывает решения и прогресс по темам", async ({ page }) => {
  // Подменяем ник в ответе базы и решённые: тест не зависит от Codeforces.
  await page.route("**/rest/v1/profiles*", async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    const withHandle = (p: object) => ({ ...p, cf_handle: "tourist" });
    await route.fulfill({ response: res, json: Array.isArray(body) ? body.map(withHandle) : withHandle(body) });
  });
  await page.route("**/api/solved*", (route) =>
    route.fulfill({ json: { keys: ["cses:1633", "cf:1/A"], hours: { "2026-12-01T10": 2 }, errors: {} } }),
  );
  await page.route("**/api/cf-rating*", (route) => route.fulfill({ json: { rating: 3500 } }));
  await page.goto("/u/madiyar-abi");
  const solved = page.locator("section", { has: page.getByRole("heading", { name: "Решения" }) });
  await expect(solved.getByText("решено на площадках")).toBeVisible();
  await expect(solved.getByText("Codeforces", { exact: true })).toBeVisible();
  await expect(solved.getByRole("heading", { name: "Темы olymplab" })).toBeVisible();
});

test("модерация закрыта для гостей", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Модерация");
  await expect(page.getByText("Эта страница только для модераторов.")).toBeVisible();
});

test("группы: гостю объясняют режим тренера, чужое приглашение просит войти", async ({ page }) => {
  await page.goto("/groups");
  await expect(page.getByText(/Тренер создаёт группу и отправляет ученикам ссылку/)).toBeVisible();
  await page.goto("/groups/join/nope");
  await expect(page.getByText("Вас пригласили в группу на olymplab. Войдите, чтобы вступить.")).toBeVisible();
});

