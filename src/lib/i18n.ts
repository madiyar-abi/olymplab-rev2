import en from "./i18n-en";

// Переводы: ключ — русская строка, английская берётся из словаря i18n-en.ts (нет перевода — остаётся русская).
// {0}, {1} — подстановки; формы множественного числа — ключ «задача|задачи|задач» → «problem|problems».
export const langs = ["ru", "en"] as const;
export type Lang = (typeof langs)[number];
export const isLang = (s: string | undefined): s is Lang => s === "ru" || s === "en";

export type T = ((ru: string, ...args: (string | number)[]) => string) & {
  lang: Lang;
  locale: string;
  plural: (n: number, forms: [string, string, string]) => string;
};

const ruPlural = new Intl.PluralRules("ru-RU");

export function makeT(lang: Lang): T {
  const t = ((ru: string, ...args: (string | number)[]) => {
    const s = lang === "en" ? (en[ru] ?? ru) : ru;
    return args.length ? s.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)])) : s;
  }) as T;
  t.lang = lang;
  t.locale = lang === "en" ? "en-US" : "ru-RU";
  t.plural = (n, forms) => {
    if (lang === "en") {
      const [one, many] = (en[forms.join("|")] ?? `${forms[0]}|${forms[2]}`).split("|");
      return `${n} ${n === 1 ? one : many}`;
    }
    const form = ruPlural.select(n);
    return `${n} ${form === "one" ? forms[0] : form === "few" ? forms[1] : forms[2]}`;
  };
  return t;
}

// Ссылка внутри сайта на нужном языке: /problems → /en/problems.
export function localHref(lang: Lang, href: string) {
  if (lang !== "en" || !href.startsWith("/") || href.startsWith("/api/") || href.startsWith("/en")) return href;
  return href === "/" ? "/en" : `/en${href}`;
}

// Канонический адрес и пара ru/en для метаданных.
export function alternates(lang: Lang, path: string) {
  return { canonical: localHref(lang, path), languages: { ru: path, en: localHref("en", path) } };
}

// Путь без языка: /en/problems и /ru/problems (так его видит сервер после переписывания) → /problems.
export function stripLang(pathname: string) {
  return pathname.replace(/^\/(ru|en)(?=\/|$)/, "") || "/";
}
