import type { Lang } from "./i18n";

// Перевод данных каталога. Темы, площадки и олимпиады переведены в базе (колонки *_en),
// а теги и источники задач — здесь: они же служат значениями фильтров в адресах, поэтому в базе остаются русскими.

// Английский текст из базы; пустой — перевода нет, остаётся русский.
export const pickLang = (lang: Lang, ru: string, en: string | null | undefined) => (lang === "en" && en ? en : ru);

const tagsEn: Record<string, string> = {
  "реализация": "implementation",
  "дп": "dp",
  "жадность": "greedy",
  "обходы графа": "graph traversal",
  "графы": "graphs",
  "деревья": "trees",
  "структуры данных": "data structures",
  "разделяй и властвуй": "divide and conquer",
  "бинпоиск": "binary search",
  "два указателя": "two pointers",
  "битовые маски": "bitmasks",
  "перебор": "brute force",
  "встреча посередине": "meet in the middle",
  "снм": "dsu",
  "математика": "math",
  "теория чисел": "number theory",
  "паросочетания": "matchings",
  "комбинаторика": "combinatorics",
  "строки": "strings",
  "кратчайшие пути": "shortest paths",
  "потоки": "flows",
  "геометрия": "geometry",
  "бпф": "fft",
  "вероятности": "probability",
  "сортировка": "sorting",
  "конструктив": "constructive",
  "интерактив": "interactive",
  "матрицы": "matrices",
  "хеширование": "hashing",
  "тернарный поиск": "ternary search",
  "суффиксные структуры": "suffix structures",
  "игры": "games",
  "китайская теорема": "chinese remainder theorem",
  "расписания": "scheduling",
  "разбор выражений": "expression parsing",
  "разное": "misc",
  "продвинутые техники": "advanced techniques",
};

export const tagLabel = (tag: string, lang: Lang) => (lang === "en" ? (tagsEn[tag] ?? tag) : tag);

// «Всеросс 2024, заключительный этап, день 1» → «ROI 2024, Final Stage, Day 1».
const sourceWords: [RegExp, string][] = [
  [/Всеросс/, "ROI"],
  [/региональный этап/, "Regional Stage"],
  [/заключительный этап/, "Final Stage"],
  [/(I+) этап/, "Stage $1"],
  [/весенний сбор/, "Spring Camp"],
  [/финал/, "Final"],
  [/день (\d)/, "Day $1"],
  [/первый тур/, "Round 1"],
  [/второй тур/, "Round 2"],
  [/третий тур/, "Round 3"],
  [/декабрь/, "December"],
  [/январь/, "January"],
  [/февраль/, "February"],
  [/март/, "March"],
];

export const sourceLabel = (source: string, lang: Lang) =>
  lang === "en" ? sourceWords.reduce((s, [re, en]) => s.replace(re, en), source) : source;
