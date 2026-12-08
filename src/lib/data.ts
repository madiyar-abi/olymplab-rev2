// Моковые данные для каркаса. Потом это переедет в Supabase.

export type Platform = {
  id: string;
  name: string;
  url: string;
  description: string;
  lang: string;
};

export type Difficulty = "easy" | "medium" | "hard";

export type Problem = {
  id: string;
  title: string;
  platform: Platform["id"];
  url: string;
  difficulty: Difficulty;
  tags: string[];
};

export type Olympiad = {
  id: string;
  name: string;
  level: "Международная" | "Региональная" | "Национальная" | "Онлайн";
  start: string; // ISO-дата
  url: string;
  note: string;
};

export const platforms: Platform[] = [
  { id: "cf", name: "Codeforces", url: "https://codeforces.com", description: "Регулярные раунды, огромный архив задач с рейтингом.", lang: "EN / RU" },
  { id: "atcoder", name: "AtCoder", url: "https://atcoder.jp", description: "Чистые задачи, ABC — отличный старт для новичков.", lang: "EN / JA" },
  { id: "cses", name: "CSES", url: "https://cses.fi/problemset", description: "Классический сборник из 300+ задач по темам.", lang: "EN" },
  { id: "eolymp", name: "eolymp", url: "https://eolymp.com", description: "Большой архив олимпиадных задач СНГ.", lang: "RU / EN" },
  { id: "acmp", name: "acmp.ru", url: "https://acmp.ru", description: "Школьный архив, удобно идти по сложности.", lang: "RU" },
  { id: "informatics", name: "informatics.msk.ru", url: "https://informatics.msk.ru", description: "Задачи по темам и архив олимпиад России.", lang: "RU" },
];

export const problems: Problem[] = [
  { id: "cf-4A", title: "Watermelon", platform: "cf", url: "https://codeforces.com/problemset/problem/4/A", difficulty: "easy", tags: ["математика"] },
  { id: "cf-1352C", title: "K-th Not Divisible by n", platform: "cf", url: "https://codeforces.com/problemset/problem/1352/C", difficulty: "medium", tags: ["математика", "бинпоиск"] },
  { id: "cf-1520F2", title: "Guess the K-th Zero (Hard)", platform: "cf", url: "https://codeforces.com/problemset/problem/1520/F2", difficulty: "hard", tags: ["интерактив", "дерево отрезков"] },
  { id: "cses-1068", title: "Weird Algorithm", platform: "cses", url: "https://cses.fi/problemset/task/1068", difficulty: "easy", tags: ["реализация"] },
  { id: "cses-1633", title: "Dice Combinations", platform: "cses", url: "https://cses.fi/problemset/task/1633", difficulty: "medium", tags: ["дп"] },
  { id: "cses-1671", title: "Shortest Routes I", platform: "cses", url: "https://cses.fi/problemset/task/1671", difficulty: "medium", tags: ["графы", "дейкстра"] },
  { id: "atcoder-abc086c", title: "Traveling", platform: "atcoder", url: "https://atcoder.jp/contests/abs/tasks/arc089_a", difficulty: "easy", tags: ["реализация"] },
  { id: "atcoder-dp-a", title: "DP Contest — Frog 1", platform: "atcoder", url: "https://atcoder.jp/contests/dp/tasks/dp_a", difficulty: "easy", tags: ["дп"] },
  { id: "atcoder-dp-x", title: "DP Contest — Tower", platform: "atcoder", url: "https://atcoder.jp/contests/dp/tasks/dp_x", difficulty: "hard", tags: ["дп", "жадность"] },
  { id: "acmp-1", title: "A+B", platform: "acmp", url: "https://acmp.ru/index.asp?main=task&id_task=1", difficulty: "easy", tags: ["реализация"] },
];

export const olympiads: Olympiad[] = [
  { id: "izho", name: "IZhO", level: "Международная", start: "2027-01-10", url: "https://izho.kz", note: "Жаутыковская олимпиада, Алматы" },
  { id: "roi", name: "ВСОШ, заключительный этап", level: "Национальная", start: "2027-04-12", url: "https://olympiads.ru", note: "Всероссийская олимпиада школьников" },
  { id: "apio", name: "APIO", level: "Международная", start: "2027-05-18", url: "https://apio-olympiad.github.io", note: "Азиатско-Тихоокеанская олимпиада" },
  { id: "ejoi", name: "EJOI", level: "Международная", start: "2027-08-20", url: "https://ejoi.org", note: "Европейская юниорская олимпиада" },
  { id: "ioi", name: "IOI", level: "Международная", start: "2027-08-01", url: "https://ioinformatics.org", note: "Международная олимпиада по информатике" },
  { id: "cf-round", name: "Codeforces Round", level: "Онлайн", start: "2026-12-12", url: "https://codeforces.com/contests", note: "Ближайший рейтинговый раунд" },
];

export const difficultyLabel: Record<Difficulty, string> = {
  easy: "Лёгкая",
  medium: "Средняя",
  hard: "Сложная",
};

export function platformName(id: string) {
  return platforms.find((p) => p.id === id)?.name ?? id;
}

// Фиксированные локаль и часовой пояс, чтобы сервер и браузер рисовали одно и то же.
export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const ruPlural = new Intl.PluralRules("ru-RU");

// plural(5, ["задача", "задачи", "задач"]) -> "5 задач"
export function plural(n: number, [one, few, many]: [string, string, string]) {
  const form = ruPlural.select(n);
  return `${n} ${form === "one" ? one : form === "few" ? few : many}`;
}
