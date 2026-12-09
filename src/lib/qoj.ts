// Классификация снимка QOJ (content/qoj.json) в строки каталога: какая олимпиада, этап и сложность.
// Берём только главные этапы — см. docs/superpowers/plans/2026-12-09-olymplab-phase45.md.
import type { Difficulty } from "./data";

export type QojProblem = { id: number; title: string; tags: string[] };
// Задача из снимка Luogu (content/luogu.json): оценка сложности 1–8 (0 — нет) и теги алгоритмов по-китайски.
export type LuoguProblem = { pid: string; name: string; difficulty: number; tags: string[] };

export type QojRow = {
  id: string;
  title: string;
  title_en: string;
  platform_id: string;
  url: string;
  difficulty: Difficulty;
  tags: string[];
  rating: null;
  source: string;
};

// Сколько первых задач источника (тура) считать средними; остальные сложные.
// family и year — для поиска той же задачи на Luogu.
// division — буква дивизиона USACO: на Luogu одно название бывает в нескольких дивизионах.
type Match = { platform: string; source: string; medium: number; family: string; year: number; division?: string };

const month: Record<string, string> = {
  January: "январь",
  February: "февраль",
  March: "март",
  December: "декабрь",
  "US Open": "US Open",
  Open: "US Open",
  First: "первый тур",
  Second: "второй тур",
  Third: "третий тур",
};

const day = (d: string | undefined) => (d ? `, день ${d}` : "");

function classify(tag: string): Match | null {
  const m = stage(tag);
  if (!m) return null;
  // Год — последний в метке: «JOI 2023/2024» — финал 2024 года, «POI 2016/2017» — POI 2017.
  const year = Number(tag.match(/\d{4}/g)!.at(-1));
  const family = /^NOIP /.test(tag) ? "noip" : m.platform;
  const division = family === "usaco" ? / (Silver|Gold|Platinum)$/.exec(tag)![1][0].toLowerCase() : undefined;
  return { ...m, family, year, division };
}

function stage(tag: string): Omit<Match, "family" | "year" | "division"> | null {
  let m: RegExpExecArray | null;
  if ((m = /^USACO (\d{4}) (.+?) (?:Contest )?(Silver|Gold|Platinum)$/.exec(tag))) {
    const [, y, when, div] = m;
    const year = Number(y);
    if (!month[when] || year < 2015 || (year === 2015 && when !== "December")) return null;
    return { platform: "usaco", source: `USACO ${y}, ${month[when]}, ${div}`, medium: div === "Silver" ? Infinity : 0 };
  }
  if ((m = /^JOI (\d{4})\/(\d{4})$/.exec(tag))) return { platform: "joi", source: `JOI ${m[1]}/${m[2]}, финал`, medium: 2 };
  if ((m = /^JOI Final (\d{4}) Day (\d)$/.exec(tag))) return { platform: "joi", source: `JOI ${m[1]}, финал${day(m[2])}`, medium: 1 };
  if ((m = /^JOISC (\d{4}) Day (\d)$/.exec(tag))) return { platform: "joi", source: `JOI, весенний сбор ${m[1]}${day(m[2])}`, medium: 0 };
  if ((m = /^JOIST (\d{4}) Day (\d)$/.exec(tag))) return { platform: "joi", source: `JOI, весенний сбор ${m[1]}${day(m[2])}`, medium: 0 };
  if ((m = /^POI (\d{4}(?:\/\d{4})?) Stage ([23])(?: Day (\d))?$/.exec(tag)))
    return { platform: "poi", source: `POI ${m[1]}, ${m[2] === "2" ? "II" : "III"} этап${day(m[3])}`, medium: 0 };
  if ((m = /^NOI (\d{4})(?: Day (\d)(?: \(China\))?)?$/.exec(tag))) return { platform: "noi", source: `NOI ${m[1]}${day(m[2])}`, medium: 0 };
  if ((m = /^NOIP (\d{4})(?: Day (\d))?$/.exec(tag))) return { platform: "noi", source: `NOIP ${m[1]}${day(m[2])}`, medium: 1 };
  if ((m = /^ROI (\d{4}) Day (\d)$/.exec(tag)))
    return { platform: "roi", source: `Всеросс ${m[1]}, заключительный этап${day(m[2])}`, medium: 0 };
  if ((m = /^ROI Regional (\d{4}) Day (\d)$/.exec(tag)))
    return { platform: "roi", source: `Всеросс ${m[1]}, региональный этап${day(m[2])}`, medium: 2 };
  if ((m = /^IZhO (\d{4})(?: Day (\d))?$/.exec(tag))) return { platform: "izho", source: `IZhO ${m[1]}${day(m[2])}`, medium: 0 };
  return null;
}

// Теги Luogu → теги каталога (как у Codeforces). Неизвестные теги пропускаем.
const luoguTag: Record<string, string[]> = {
  ...Object.fromEntries(
    ["动态规划 DP", "树形 DP", "区间 DP", "背包 DP", "动态规划优化", "记忆化搜索", "数位 DP", "斜率优化", "轮廓线 DP", "递推", "决策单调性", "四边形不等式"].map((t) => [t, ["дп"]]),
  ),
  "状压 DP": ["дп", "битовые маски"],
  贪心: ["жадность"],
  反悔贪心: ["жадность"],
  ...Object.fromEntries(
    ["线段树", "树状数组", "平衡树", "堆", "优先队列", "单调队列", "单调栈", "栈", "队列", "ST 表", "分块", "可持久化线段树", "线段树合并", "李超线段树", "树形数据结构", "莫队", "扫描线", "链表", "字典树 Trie", "笛卡尔树", "颜色段均摊（珂朵莉树 ODT）", "动态树 LCT", "bitset", "树套树", "吉司机线段树 segment tree beats", "K-D Tree", "线性数据结构"].map((t) => [t, ["структуры данных"]]),
  ),
  二分: ["бинпоиск"],
  ...Object.fromEntries(["数学", "进制", "高精度", "线性代数", "向量", "高斯消元", "线性递推", "鸽笼原理", "Fibonacci 数列"].map((t) => [t, ["математика"]])),
  ...Object.fromEntries(["数论", "最大公约数 gcd", "素数判断", "逆元", "莫比乌斯反演", "整除分块", "扩展欧几里德算法", "欧拉函数", "线性筛法", "杜教筛"].map((t) => [t, ["теория чисел"]])),
  ...Object.fromEntries(["组合数学", "容斥原理", "排列组合", "生成函数", "二项式定理"].map((t) => [t, ["комбинаторика"]])),
  概率论: ["вероятности"],
  期望: ["вероятности"],
  模拟: ["реализация"],
  枚举: ["перебор"],
  搜索: ["перебор"],
  剪枝: ["перебор"],
  "深度优先搜索 DFS": ["обходы графа"],
  "广度优先搜索 BFS": ["обходы графа"],
  并查集: ["снм"],
  ...Object.fromEntries(
    ["图论", "图论建模", "拓扑排序", "生成树", "Tarjan", "强连通分量", "双连通分量", "基环树", "欧拉回路", "连通块", "圆方树", "差分约束", "矩阵树定理", "平面图"].map((t) => [t, ["графы"]]),
  ),
  二分图: ["графы", "паросочетания"],
  最短路: ["графы", "кратчайшие пути"],
  "Floyd 算法": ["графы", "кратчайшие пути"],
  ...Object.fromEntries(
    ["最近公共祖先 LCA", "树链剖分", "树的直径", "树的遍历", "点分治", "树上启发式合并", "Kruskal 重构树", "树的重心", "虚树"].map((t) => [t, ["деревья"]]),
  ),
  构造: ["конструктив"],
  ...Object.fromEntries(["字符串", "KMP 算法", "Z 函数", "Manacher 算法", "AC 自动机"].map((t) => [t, ["строки"]])),
  "哈希 hashing": ["хеширование"],
  哈希表: ["хеширование"],
  "后缀数组 SA": ["строки", "суффиксные структуры"],
  "后缀自动机 SAM": ["строки", "суффиксные структуры"],
  "双指针 two-pointer": ["два указателя"],
  分治: ["разделяй и властвуй"],
  "cdq 分治": ["разделяй и властвуй"],
  线段树分治: ["разделяй и властвуй"],
  整体二分: ["бинпоиск"],
  图遍历: ["обходы графа"],
  "中国剩余定理 CRT": ["теория чисел", "китайская теорема"],
  ...Object.fromEntries(["计算几何", "凸包", "平面几何", "极角排序", "叉积", "闵可夫斯基和 Minkowski sum"].map((t) => [t, ["геометрия"]])),
  排序: ["сортировка"],
  位运算: ["битовые маски"],
  ...Object.fromEntries(["网络流", "最小割", "费用流"].map((t) => [t, ["потоки"]])),
  博弈论: ["игры"],
  矩阵乘法: ["матрицы"],
  矩阵加速: ["матрицы"],
  "2-SAT": ["2-sat"],
  "快速傅里叶变换 FFT": ["бпф"],
  "快速数论变换 NTT": ["бпф"],
  "折半搜索 meet in the middle": ["встреча посередине"],
  三分: ["тернарный поиск"],
  交互题: ["интерактив"],
};

// Сравниваем названия без регистра, пробелов и знаков: «Ski 2» = «ski2».
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

// «[USACO23DEC] Flight Routes G», «[JOI 2024 Final] 室温 / Room Temperature», «[POI 2017 R2] 罢工 Strikes».
function luoguKeys(p: LuoguProblem): { family: string; year: number; titles: string[] } | null {
  const m = /^\[([A-Za-z]+) ?(\d{2,4})?[^\]]*\]\s*(.+)$/.exec(p.name);
  if (!m) return null;
  const [, name, digits, rest] = m;
  const family = name === "NOIP" ? "noip" : name.startsWith("JOI") ? "joi" : name.toLowerCase();
  const year = Number(digits?.length === 2 ? `20${digits}` : digits ?? p.name.match(/\d{4}/)?.[0]);
  let title = rest.replace(/\s*\(Day \d\)$/, "");
  if (family === "usaco") {
    // «Flight Routes G» → «flightroutes» + буква дивизиона.
    const m = / ([BSGP])$/.exec(title);
    return m ? { family, year, titles: [norm(title.slice(0, -2)) + m[1].toLowerCase()] } : null;
  }
  if (family === "poi") title = title.replace(/^[A-Z]{3}-/, ""); // «ANT-Antisymmetry»
  const latin = title.match(/[A-Za-z][A-Za-z0-9 '\-]*[A-Za-z0-9]/g)?.join(" ");
  const titles = [title, ...title.split("/"), ...(latin ? [latin] : [])].map(norm).filter(Boolean);
  return { family, year, titles };
}

function luoguIndex(luogu: LuoguProblem[]) {
  const byYear = new Map<string, LuoguProblem[]>();
  const byFamily = new Map<string, LuoguProblem[]>();
  const add = (map: Map<string, LuoguProblem[]>, key: string, p: LuoguProblem) => {
    const list = map.get(key) ?? [];
    if (!list.includes(p)) map.set(key, [...list, p]);
  };
  for (const p of luogu) {
    const k = luoguKeys(p);
    if (!k) continue;
    for (const t of k.titles) {
      add(byYear, `${k.family}|${k.year}|${t}`, p);
      add(byFamily, `${k.family}|${t}`, p);
    }
  }
  // Та же олимпиада и год; иначе — единственная задача олимпиады с таким названием (метки лет иногда расходятся).
  return (m: Match, title: string): LuoguProblem | undefined => {
    const t = norm(title) + (m.division ?? "");
    const sameYear = byYear.get(`${m.family}|${m.year}|${t}`);
    if (sameYear?.length === 1) return sameYear[0];
    const sameFamily = byFamily.get(`${m.family}|${t}`);
    return !sameYear && sameFamily?.length === 1 ? sameFamily[0] : undefined;
  };
}

// Оценка Luogu: 1–2 — до «普及−» (лёгкая), 3–4 — до «普及+/提高» (средняя), дальше — сложная.
const luoguDifficulty = (d: number): Difficulty | null => (d <= 0 ? null : d <= 2 ? "easy" : d <= 4 ? "medium" : "hard");

// Всеросс на Luogu переведён на китайский, поэтому названия не совпадают. Задачи одного дня идут
// в том же порядке, что и на QOJ, — сопоставляем по порядку, если в дне столько же задач.
function roiByPosition(problems: QojProblem[], luogu: LuoguProblem[]): Map<number, LuoguProblem> {
  const group = <T,>(items: T[], key: (x: T) => string | undefined) => {
    const map = new Map<string, T[]>();
    for (const x of items) {
      const k = key(x);
      if (k) map.set(k, [...(map.get(k) ?? []), x]);
    }
    return map;
  };
  const qoj = group(
    [...problems].sort((a, b) => a.id - b.id),
    (p) => p.tags.map((t) => /^ROI (\d{4}) Day (\d)$/.exec(t)).find(Boolean)?.slice(1).join("|"),
  );
  const lg = group(luogu, (p) => /^\[ROI (\d{4})\].*\(Day (\d)\)$/.exec(p.name)?.slice(1).join("|"));
  const out = new Map<number, LuoguProblem>();
  for (const [k, ps] of qoj) {
    const ls = (lg.get(k) ?? []).sort((a, b) => a.pid.localeCompare(b.pid, "en", { numeric: true }));
    if (ls.length === ps.length) ps.forEach((p, i) => out.set(p.id, ls[i]));
  }
  return out;
}

// ru и en — переводы названий по id QOJ: «Османтусовое дерево (桂花树)», оригинал остаётся для поиска.
export function qojRows(problems: QojProblem[], luogu: LuoguProblem[] = [], ru: Record<string, string> = {}, en: Record<string, string> = {}): QojRow[] {
  const findLuogu = luoguIndex(luogu);
  const roi = roiByPosition(problems, luogu);
  const matched = problems
    .map((p) => ({ p, m: p.tags.map(classify).find((x) => x !== null) }))
    .filter((x): x is { p: QojProblem; m: Match } => x.m !== undefined)
    .sort((a, b) => a.p.id - b.p.id);
  // Номер задачи внутри тура — по возрастанию id на QOJ.
  const seen = new Map<string, number>();
  return matched.map(({ p, m }) => {
    const pos = seen.get(m.source) ?? 0;
    seen.set(m.source, pos + 1);
    const lg = roi.get(p.id) ?? findLuogu(m, p.title);
    const tags = new Set([...new Set((lg?.tags ?? []).flatMap((t) => luoguTag[t] ?? []))].slice(0, 4));
    if (p.tags.some((t) => t === "Interactive" || t === "Communication")) tags.add("интерактив");
    return {
      id: `qoj-${p.id}`,
      title: ru[p.id] ? `${ru[p.id]} (${p.title})` : p.title,
      title_en: en[p.id] ? `${en[p.id]} (${p.title})` : "",
      platform_id: m.platform,
      url: `https://qoj.ac/problem/${p.id}`,
      difficulty: (lg && luoguDifficulty(lg.difficulty)) || (pos < m.medium ? "medium" : "hard"),
      tags: [...tags],
      rating: null,
      source: m.source,
    };
  });
}

// IZhO 2011–2014 с oj.uz (content/ojuz.json): на QOJ их нет. Дней в источнике нет, задачи — все сложные, как у IZhO с QOJ.
export type OjuzProblem = { code: string; title: string; year: number };

export const ojuzRows = (problems: OjuzProblem[]): QojRow[] =>
  problems.map((p) => ({
    id: `ojuz-${p.code.toLowerCase()}`,
    title: p.title,
    title_en: "",
    platform_id: "izho",
    url: `https://oj.uz/problem/view/${p.code}`,
    difficulty: "hard",
    tags: [],
    rating: null,
    source: `IZhO ${p.year}`,
  }));

