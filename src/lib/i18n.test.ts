import { describe, expect, it } from "vitest";
import en from "./i18n-en";
import { collectKeys, uiFiles } from "./i18n-keys";
import { localHref, makeT, stripLang } from "./i18n";

describe("переводы", () => {
  it("у каждой русской строки интерфейса есть английский перевод", () => {
    const missing = new Set<string>();
    for (const file of uiFiles(process.cwd())) for (const k of collectKeys(file).keys) if (!(k in en)) missing.add(k);
    expect([...missing]).toEqual([]);
  });

  it("подстановки и множественное число", () => {
    const ru = makeT("ru");
    const enT = makeT("en");
    expect(enT("Найдено: {0}", enT.plural(5, ["задача", "задачи", "задач"]))).toBe("Found: 5 problems");
    expect(enT.plural(1, ["задача", "задачи", "задач"])).toBe("1 problem");
    expect(ru.plural(3, ["задача", "задачи", "задач"])).toBe("3 задачи");
    expect(ru("Найдено: {0}", 7)).toBe("Найдено: 7");
    expect(enT("строки нет в словаре")).toBe("строки нет в словаре");
  });

  it("адреса", () => {
    expect(localHref("en", "/problems?tag=dp")).toBe("/en/problems?tag=dp");
    expect(localHref("en", "/")).toBe("/en");
    expect(localHref("en", "/api/random")).toBe("/api/random");
    expect(localHref("en", "#hint")).toBe("#hint");
    expect(localHref("ru", "/problems")).toBe("/problems");
    expect(stripLang("/en/problems")).toBe("/problems");
    expect(stripLang("/ru")).toBe("/");
    expect(stripLang("/english")).toBe("/english");
  });
});
