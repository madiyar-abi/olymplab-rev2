import type { Lang } from "./i18n";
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
  rating: number | null;
  // Олимпиада, год и этап — для задач олимпиад с QOJ.
  source: string | null;
  platform: { id: string; name: string };
};

export type Path = {
  slug: string;
  title: string;
  level: string;
  description: string;
  problemCount: number;
  items: { title: string; url: string }[]; // задачи темы по порядку
};

export type Olympiad = {
  id: string;
  name: string;
  level: string;
  typicalMonth: number; // 1..12, когда обычно проходит
  periodNote: string; // «обычно в январе»
  url: string;
  note: string;
};

export const difficultyLabel: Record<Difficulty, string> = {
  easy: "Лёгкая",
  medium: "Средняя",
  hard: "Сложная",
};

// Фиксированные локаль и часовой пояс, чтобы сервер и браузер рисовали одно и то же.
export function formatDate(iso: string, locale = "ru-RU") {
  return new Date(iso).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const months = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];

export function monthName(m: number) {
  return months[m - 1];
}

const ruPlural = new Intl.PluralRules("ru-RU");

// plural(5, ["задача", "задачи", "задач"]) -> "5 задач"
export function plural(n: number, [one, few, many]: [string, string, string]) {
  const form = ruPlural.select(n);
  return `${n} ${form === "one" ? one : form === "few" ? few : many}`;
}

// 135 -> "2 ч 15 мин"
export function formatDuration(min: number, lang: Lang = "ru") {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const [hu, mu] = lang === "en" ? ["h", "min"] : ["ч", "мин"];
  return [h && `${h} ${hu}`, m && `${m} ${mu}`].filter(Boolean).join(" ");
}

const rtf = { ru: new Intl.RelativeTimeFormat("ru", { numeric: "auto" }), en: new Intl.RelativeTimeFormat("en", { numeric: "auto" }) };

// «только что», «5 минут назад», «вчера», старше месяца — дата.
export function timeAgo(iso: string, now = Date.now(), lang: Lang = "ru") {
  const sec = Math.round((now - new Date(iso).getTime()) / 1000);
  if (sec < 60) return lang === "en" ? "just now" : "только что";
  if (sec < 3600) return rtf[lang].format(-Math.floor(sec / 60), "minute");
  if (sec < 86400) return rtf[lang].format(-Math.floor(sec / 3600), "hour");
  if (sec < 30 * 86400) return rtf[lang].format(-Math.floor(sec / 86400), "day");
  return formatDate(iso, lang === "en" ? "en-US" : "ru-RU");
}
