// Собирает новые темы из каталога: задачи с нужным тегом, равномерно по рейтингу от простых к сложным.
// Ничего не придумывает: берёт только задачи, которые уже есть в базе (импорт с официальных API).
// Запуск: node scripts/build-paths.mts
import { createClient } from "@supabase/supabase-js";

process.loadEnvFile(".env.local");
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});

type Level = "Новичок" | "Средний" | "Продвинутый";
type Topic = { slug: string; title: string; level: Level; description: string; tag: string; lo: number; hi: number };

// Порядок на странице «Темы»: сначала по уровню. Ручные темы (из seed.sql) тоже получают своё место.
const order = [
  "basics", "brute-force", "sorting-greedy", "two-pointers", "constructive",
  "binary-search", "sorting-searching", "dp", "graphs", "number-theory", "bitmasks", "strings", "combinatorics", "games", "trees",
  // Продвинутый: сначала базовые темы, потом вторые ступени — каждая после своей базовой.
  "range-queries", "dsu", "dp-advanced", "graphs-advanced", "graphs-connectivity", "trees-advanced", "strings-advanced",
  "range-queries-advanced", "math-advanced", "geometry", "interactive", "techniques",
];

const topics: Topic[] = [
  { slug: "two-pointers", title: "Два указателя", level: "Новичок", tag: "два указателя", lo: 800, hi: 1700,
    description: "Окно, которое двигается по массиву, и сумма или условие на отрезке за O(n)." },
  { slug: "constructive", title: "Конструктив", level: "Новичок", tag: "конструктив", lo: 800, hi: 1600,
    description: "Построить ответ, а не посчитать его: перестановки, строки, массивы с заданными свойствами." },
  { slug: "number-theory", title: "Теория чисел", level: "Средний", tag: "теория чисел", lo: 800, hi: 1900,
    description: "Делимость, НОД, простые числа, решето и остатки по модулю." },
  { slug: "bitmasks", title: "Битовые операции", level: "Средний", tag: "битовые маски", lo: 800, hi: 2000,
    description: "XOR, AND, OR, перебор подмножеств и ДП по маскам." },
  { slug: "strings", title: "Строки", level: "Средний", tag: "строки", lo: 800, hi: 2000,
    description: "От аккуратной обработки строк до хешей и префикс-функции." },
  { slug: "combinatorics", title: "Комбинаторика", level: "Средний", tag: "комбинаторика", lo: 1000, hi: 2100,
    description: "Считаем количество вариантов — чаще всего по модулю 10⁹+7." },
  { slug: "trees", title: "Деревья", level: "Средний", tag: "деревья", lo: 1000, hi: 2100,
    description: "Обходы дерева, расстояния и пути, ДП на деревьях." },
  { slug: "dsu", title: "Система непересекающихся множеств", level: "Продвинутый", tag: "снм", lo: 1100, hi: 2300,
    description: "DSU: объединение компонент, связность онлайн, Краскал." },
];

// Темы, подобранные руками целиком: классика CSES и Codeforces в порядке изучения.
// Обрабатываются после остальных, чтобы не менять их выбор.
const handpicked: (Omit<Topic, "tag" | "lo" | "hi"> & { ids: string[] })[] = [
  { slug: "games", title: "Теория игр", level: "Средний",
    description: "Выигрышные и проигрышные позиции, симметрия, ним и функция Шпрага — Гранди.",
    ids: ["cf-1858A", "cf-1373B", "cses-1729", "cf-1382B", "cf-1472D", "cf-1747C",
      "cses-1730", "cf-1370C", "cses-1098", "cses-1099", "cf-1537D", "cses-2207"] },
  { slug: "geometry", title: "Геометрия", level: "Продвинутый",
    description: "Векторное произведение, площади, пересечения и выпуклая оболочка — в целых числах, без погрешностей.",
    ids: ["cf-1620B", "cf-224A", "cses-2189", "cses-2190", "cses-2191", "cses-2192",
      "cses-2193", "cf-2009D", "cf-1216C", "cses-2195", "cses-1740", "cses-2194"] },
  { slug: "interactive", title: "Интерактивные задачи", level: "Продвинутый",
    description: "Диалог с жюри: запросы, ответы и лимит на их число. Бинпоиск, сортировка и конструкции по ответам.",
    ids: ["cses-3112", "cses-3139", "cf-1167B", "cf-1999G1", "cf-1520F1", "cf-1486C1",
      "cf-1407C", "cf-1479A", "cf-1999G2", "cf-1486C2", "cf-1363D", "cf-1520F2"] },
  { slug: "dp-advanced", title: "ДП: продвинутые приёмы", level: "Продвинутый",
    description: "Две строки, отрезки, НВП за n log n, маски, профиль и цифровое ДП — раздел DP из CSES.",
    ids: ["cses-1746", "cses-1745", "cses-1093", "cses-1639", "cses-1744", "cses-1097",
      "cses-1145", "cses-1140", "cses-2413", "cses-1653", "cses-2181", "cses-2220"] },
  { slug: "graphs-advanced", title: "Графы: продвинутые приёмы", level: "Продвинутый",
    description: "Циклы, топологическая сортировка и ДП на DAG, Беллман — Форд, графы состояний, двоичные подъёмы.",
    ids: ["cses-1669", "cses-1678", "cses-1679", "cses-1680", "cses-1681", "cses-1194",
      "cses-1195", "cses-1202", "cses-1673", "cses-1197", "cses-1682", "cses-1750"] },
  { slug: "strings-advanced", title: "Строки: продвинутые приёмы", level: "Продвинутый",
    description: "Z-функция, бор, палиндромы Манакера, суффиксный массив и LCP — раздел String из CSES.",
    ids: ["cses-1753", "cses-1732", "cses-1733", "cses-2107", "cses-1731", "cses-1110",
      "cses-1111", "cses-2420", "cses-2102", "cses-2104", "cses-2105", "cses-2106"] },
  { slug: "range-queries-advanced", title: "Запросы на отрезках: продвинутые приёмы", level: "Продвинутый",
    description: "Ленивое проталкивание, составные вершины, спуск по дереву, офлайн-запросы, 2D и персистентность.",
    ids: ["cses-1652", "cses-1749", "cses-1144", "cses-1735", "cses-1190", "cses-2206",
      "cses-1734", "cses-1739", "cses-3163", "cses-3226", "cses-3304", "cses-1737"] },
  { slug: "trees-advanced", title: "Деревья: продвинутые приёмы", level: "Продвинутый",
    description: "Эйлеров обход, LCA и разности на путях, перенос корня, меньшее к большему, центроид, HLD.",
    ids: ["cses-1674", "cses-1130", "cses-1132", "cses-1687", "cses-1688", "cses-1135",
      "cses-1137", "cses-1133", "cses-1136", "cses-1139", "cses-2079", "cses-2134"] },
  { slug: "math-advanced", title: "Математика: продвинутые приёмы", level: "Продвинутый",
    description: "Степень в степени, матрицы, включения-исключения, суммы по блокам, Бернсайд и матожидание.",
    ids: ["cses-1095", "cses-1712", "cses-1079", "cses-1717", "cses-2064", "cses-1722",
      "cses-1096", "cses-1082", "cses-2185", "cses-2417", "cses-2209", "cses-1727"] },
  { slug: "graphs-connectivity", title: "Графы: компоненты, эйлеровы пути, потоки", level: "Продвинутый",
    description: "Сильная связность и 2-SAT, мосты и точки сочленения, эйлеровы пути, максимальный поток и паросочетания.",
    ids: ["cses-1683", "cses-1686", "cses-2076", "cses-2077", "cses-1691", "cses-1693",
      "cses-1692", "cses-1684", "cses-1694", "cses-1695", "cses-1696", "cses-1711"] },
  { slug: "techniques", title: "Продвинутые техники", level: "Продвинутый",
    description: "Встреча посередине, bitset, выпуклая оболочка прямых, оптимизации ДП, декартово дерево, FFT.",
    ids: ["cses-1628", "cses-2136", "cses-2137", "cses-2138", "cses-2143", "cses-2084",
      "cses-2085", "cses-2086", "cses-2087", "cses-2088", "cses-2072", "cses-2111"] },
  { slug: "sorting-searching", title: "Сортировка и поиск: структуры и приёмы", level: "Средний",
    description: "set и multiset, монотонный стек, префиксные суммы со словарём, скользящее окно и события.",
    ids: ["cses-1074", "cses-2183", "cses-2216", "cses-1141", "cses-1073", "cses-1645",
      "cses-1661", "cses-1662", "cses-1164", "cses-1163", "cses-3221", "cses-1076"] },
  { slug: "brute-force", title: "Формулы и перебор", level: "Новичок",
    description: "Когда ответ считается формулой, а когда вариантов мало: рекурсия, подмножества, перестановки, возврат.",
    ids: ["cses-1617", "cses-1618", "cses-1072", "cses-1071", "cses-1754", "cses-1092",
      "cses-1755", "cses-2205", "cses-2165", "cses-1622", "cses-1623", "cses-1624"] },
];

// Ручные темы из seed.sql: первые `manual` задач подобраны руками, остальное добираем до 12.
const topUps = [
  { slug: "basics", manual: 5, tags: ["реализация"], lo: 800, hi: 1100 },
  { slug: "sorting-greedy", manual: 8, tags: ["сортировка", "жадность"], lo: 900, hi: 1500 },
  { slug: "binary-search", manual: 2, tags: ["бинпоиск"], lo: 1000, hi: 1900 },
  { slug: "graphs", manual: 7, tags: ["обходы графа", "кратчайшие пути"], lo: 1200, hi: 2000 },
  // «структуры данных» на Codeforces слишком широкий тег, а у CSES это ровно раздел Range Queries.
  { slug: "range-queries", manual: 6, tags: ["структуры данных"], lo: 0, hi: 9999, platform: "cses" },
];

const PER_TOPIC = 12;
const cses = { easy: 1000, medium: 1500, hard: 2000 } as Record<string, number>;

type Row = { id: string; tags: string[]; rating: number | null; difficulty: string; platform_id: string };

async function allProblems(): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("problems")
      .select("id, tags, rating, difficulty, platform_id")
      .not("url", "like", "https://qoj.ac/%") // задачи олимпиад (QOJ, oj.uz) в автоподбор тем не берём
      .not("url", "like", "https://oj.uz/%")
      .order("id")
      .range(from, from + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

const problems = await allProblems();

// Сначала убираем всё, что скрипт добавил в прошлый раз, — так запуск можно повторять.
for (const t of [...topics, ...handpicked]) await supabase.from("path_problems").delete().eq("path_slug", t.slug);
for (const t of topUps) await supabase.from("path_problems").delete().eq("path_slug", t.slug).gt("position", t.manual);

const { data: used, error: usedErr } = await supabase.from("path_problems").select("problem_id");
if (usedErr) throw usedErr;
const taken = new Set(used.map((u) => u.problem_id));

const rating = (p: Row) => p.rating ?? cses[p.difficulty];

// Равномерно по сложности: из отсортированного пула берём n задач с одинаковым шагом.
function pick(tags: string[], lo: number, hi: number, n: number, label: string, platform?: string) {
  const pool = problems
    .filter((p) => tags.some((t) => p.tags.includes(t)) && p.tags.length <= 4 && !taken.has(p.id))
    .filter((p) => rating(p) >= lo && rating(p) <= hi && (!platform || p.platform_id === platform))
    .sort((a, b) => rating(a) - rating(b) || a.id.localeCompare(b.id));
  if (pool.length < n) throw new Error(`${label}: всего ${pool.length} задач`);
  const picked = Array.from({ length: n }, (_, i) => pool[Math.round((i * (pool.length - 1)) / Math.max(n - 1, 1))]);
  picked.forEach((p) => taken.add(p.id));
  console.log(`${label}: +${n} из ${pool.length}, рейтинг ${rating(picked[0])}–${rating(picked.at(-1)!)}`);
  return picked;
}

for (const t of topUps) {
  const picked = pick(t.tags, t.lo, t.hi, PER_TOPIC - t.manual, t.slug, "platform" in t ? t.platform : undefined);
  const { error } = await supabase
    .from("path_problems")
    .insert(picked.map((p, i) => ({ path_slug: t.slug, problem_id: p.id, position: t.manual + i + 1 })));
  if (error) throw error;
}

for (const t of topics) {
  // Задача «про тему», если тег есть и тегов немного; без повторов с другими темами.
  const picked = pick([t.tag], t.lo, t.hi, PER_TOPIC, t.slug);

  const { error: pe } = await supabase.from("paths").upsert({
    slug: t.slug, title: t.title, level: t.level, description: t.description, sort: order.indexOf(t.slug),
  });
  if (pe) throw pe;
  const { error: le } = await supabase
    .from("path_problems")
    .insert(picked.map((p, i) => ({ path_slug: t.slug, problem_id: p.id, position: i + 1 })));
  if (le) throw le;
}

for (const t of handpicked) {
  const clash = t.ids.filter((id) => taken.has(id));
  if (clash.length) throw new Error(`${t.slug}: уже в других темах: ${clash.join(", ")}`);
  t.ids.forEach((id) => taken.add(id));
  const { error: pe } = await supabase.from("paths").upsert({
    slug: t.slug, title: t.title, level: t.level, description: t.description, sort: order.indexOf(t.slug),
  });
  if (pe) throw pe;
  const { error: le } = await supabase
    .from("path_problems")
    .insert(t.ids.map((id, i) => ({ path_slug: t.slug, problem_id: id, position: i + 1 })));
  if (le) throw le;
  console.log(`${t.slug}: ${t.ids.length} задач вручную`);
}

for (const slug of order) {
  const { error } = await supabase.from("paths").update({ sort: order.indexOf(slug) }).eq("slug", slug);
  if (error) throw error;
}
console.log("Готово");
