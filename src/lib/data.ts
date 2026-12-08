// Типы и форматирование для каталога. Сами данные лежат в Supabase (см. db.ts).

export type Difficulty = "easy" | "medium" | "hard";

export type Platform = {
  id: string;
  name: string;
  url: string;
  description: string;
  lang: string;
};

export type Problem = {
  id: string;
  title: string;
  url: string;
  difficulty: Difficulty;
  tags: string[];
  platform: { id: string; name: string };
};

export type Path = {
  slug: string;
  title: string;
  level: string;
  description: string;
  problemCount: number;
};

export type Olympiad = {
  id: string;
  name: string;
  level: string;
  start: string; // ISO-дата
  url: string;
  note: string;
};

export const difficultyLabel: Record<Difficulty, string> = {
  easy: "Лёгкая",
  medium: "Средняя",
  hard: "Сложная",
};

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
