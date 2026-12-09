// Снимок IZhO 2011–2014 с oj.uz в content/ojuz.json: на QOJ IZhO есть только с 2017 года.
// Запуск: node scripts/fetch-ojuz.mts   (потом node scripts/import-catalog.mts OJUZ)
// Читаем публичные страницы источников, по одной с паузой.
import { writeFileSync } from "node:fs";

const YEARS = [2011, 2012, 2013, 2014];

type OjuzProblem = { code: string; title: string; year: number };

const all: OjuzProblem[] = [];
for (const year of YEARS) {
  const html = await (await fetch(`https://oj.uz/problems/source/izho${year}`)).text();
  const found = [...html.matchAll(/href="\/problem\/view\/([A-Za-z0-9_]+)">([^<]+)</g)].map(([, code, title]) => ({
    code,
    title: title.replace(/&amp;/g, "&").replace(/&#39;/g, "'").trim(),
    year,
  }));
  console.log(`IZhO ${year}: ${found.length}`);
  all.push(...found);
  await new Promise((r) => setTimeout(r, 1500));
}
writeFileSync("content/ojuz.json", JSON.stringify(all, null, 1) + "\n");
