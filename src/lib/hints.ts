import hints from "../../content/hints.json";
import hintsEn from "../../content/hints-en.json";
import type { Lang } from "./i18n";

// Короткие подсказки (одна ключевая идея) к задачам тем: id задачи → текст.
// Английские — в hints-en.json; нет перевода — показывается русская.
const map: Record<string, string> = hints;
const mapEn: Record<string, string> = hintsEn;

export const hintIds = Object.keys(map);
export const hintIdsEn = Object.keys(mapEn);

export function getHint(id: string, lang: Lang = "ru"): string | undefined {
  return (lang === "en" ? mapEn[id] : undefined) ?? map[id];
}
