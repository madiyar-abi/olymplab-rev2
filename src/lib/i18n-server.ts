import { lang } from "next/root-params";
import type { Metadata } from "next";
import { alternates, isLang, makeT, type Lang } from "./i18n";

// Язык страницы на сервере: берётся из сегмента [lang] без передачи через пропсы.
export async function getLang(): Promise<Lang> {
  const l = await lang();
  return isLang(l) ? l : "ru";
}

export async function getT() {
  return makeT(await getLang());
}

// Метаданные страницы на нужном языке: заголовок, описание, канонический адрес и пара ru/en.
export async function pageMeta({ path, title, description, noindex }: { path?: string; title?: string; description?: string; noindex?: boolean }): Promise<Metadata> {
  const t = await getT();
  return {
    ...(title && { title: t(title) }),
    ...(description && { description: t(description) }),
    ...(path && { alternates: alternates(t.lang, path) }),
    ...(noindex && { robots: { index: false } }),
  };
}
