import { lang } from "next/root-params";
import { isLang, makeT, type Lang } from "./i18n";

// Язык страницы на сервере: берётся из сегмента [lang] без передачи через пропсы.
export async function getLang(): Promise<Lang> {
  const l = await lang();
  return isLang(l) ? l : "ru";
}

export async function getT() {
  return makeT(await getLang());
}
