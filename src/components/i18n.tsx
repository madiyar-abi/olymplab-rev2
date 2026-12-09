"use client";

import { createContext, useContext, useMemo, type ComponentProps } from "react";
import NextLink from "next/link";
import { usePathname, useRouter as useNextRouter } from "next/navigation";
import { localHref, makeT, stripLang, type Lang } from "@/lib/i18n";
import { sourceLabel, tagLabel } from "@/lib/i18n-data";

const LangContext = createContext<Lang>("ru");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext value={lang}>{children}</LangContext>;
}

export const useLang = () => useContext(LangContext);

// Тег и источник задачи на языке страницы (в базе они русские).
export const TagText = ({ tag }: { tag: string }) => tagLabel(tag, useLang());
export const SourceText = ({ source }: { source: string }) => sourceLabel(source, useLang());

export function useT() {
  const lang = useLang();
  return useMemo(() => makeT(lang), [lang]);
}

// Путь без языкового префикса — одинаковый на сервере и в браузере.
export function useLocalPath() {
  return stripLang(usePathname());
}

export function useHref() {
  const lang = useLang();
  return (href: string) => localHref(lang, href);
}

// Ссылка, которая сама добавляет /en на английской версии.
export function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const lang = useLang();
  return <NextLink href={typeof href === "string" ? localHref(lang, href) : href} {...props} />;
}

export function useRouter() {
  const router = useNextRouter();
  const lang = useLang();
  return useMemo(
    () => ({
      ...router,
      push: (href: string, options?: Parameters<typeof router.push>[1]) => router.push(localHref(lang, href), options),
      replace: (href: string, options?: Parameters<typeof router.replace>[1]) => router.replace(localHref(lang, href), options),
    }),
    [router, lang],
  );
}

// Переключатель языка: та же страница на другом языке. Обычная ссылка, а не <Link>: по /en клиентский
// роутер выучил бы шаблон /[lang] и стал бы принимать русские адреса вроде /practice за главную.
export function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const path = useLocalPath();
  const other: Lang = lang === "en" ? "ru" : "en";
  return (
    <a
      href={localHref(other, path)}
      hrefLang={other}
      lang={other}
      title={other === "en" ? "English version" : "Русская версия"}
      className={`grid h-8 min-w-8 place-items-center rounded-full border border-border px-2 font-mono text-[11px] uppercase text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg ${className}`}
    >
      {other}
    </a>
  );
}
