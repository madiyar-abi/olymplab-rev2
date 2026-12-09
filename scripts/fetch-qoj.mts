// Снимок задач национальных олимпиад с QOJ (qoj.ac) в content/qoj.json.
// QOJ закрыт Cloudflare для обычных запросов, поэтому страницы поиска читает настоящий браузер (Playwright).
// Запуск: node scripts/fetch-qoj.mts   (потом node scripts/import-catalog.mts)
// Берём только публичный список задач /problems (robots.txt его разрешает), с паузой между страницами.
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const TERMS = ["USACO", "JOI", "POI", "NOI", "NOIP", "IZhO", "ROI"];

type QojProblem = { id: number; title: string; tags: string[] };

// Полный Chromium в новом headless-режиме: урезанный headless shell Cloudflare не пропускает.
const browser = await chromium.launch({ channel: "chromium", args: ["--disable-blink-features=AutomationControlled"] });
const page = await (
  await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
  })
).newPage();

async function open(url: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
    for (let i = 0; i < 20; i++) {
      await page.waitForTimeout(1500);
      if (!(await page.title()).includes("moment")) return;
    }
  }
  throw new Error(`Cloudflare не пропустил: ${url}`);
}

const byId = new Map<number, QojProblem>();
for (const term of TERMS) {
  let last = 1;
  for (let n = 1; n <= last; n++) {
    await open(`https://qoj.ac/problems?search=${encodeURIComponent(term)}&page=${n}`);
    if (n === 1) {
      const pages = await page
        .locator('a[href*="page="]')
        .evaluateAll((as) => as.map((a) => Number(new URL(a.getAttribute("href")!, location.href).searchParams.get("page"))));
      last = Math.max(1, ...pages.filter(Number.isFinite));
    }
    const rows: QojProblem[] = await page.locator("tbody tr").evaluateAll((trs) =>
      trs.flatMap((tr) => {
        const a = tr.querySelector('a[href^="/problem/"]');
        if (!a) return [];
        const id = Number(a.getAttribute("href")!.split("/")[2]);
        const tags = [...tr.querySelectorAll("a.uoj-problem-tag")].map((t) => (t.textContent ?? "").trim());
        return [{ id, title: (a.textContent ?? "").trim(), tags }];
      }),
    );
    for (const r of rows) byId.set(r.id, r);
    console.log(`${term}: страница ${n} из ${last}, ${rows.length} задач`);
    await page.waitForTimeout(1500);
  }
}
await browser.close();

const all = [...byId.values()].sort((a, b) => a.id - b.id);
writeFileSync("content/qoj.json", JSON.stringify(all, null, 1) + "\n");
console.log(`Всего: ${all.length}`);
