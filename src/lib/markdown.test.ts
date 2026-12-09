import { describe, expect, it } from "vitest";
import { headingId, parseInline, parseMarkdown, readingMinutes, walkthroughs } from "./markdown";

describe("parseMarkdown", () => {
  it("parses headings, paragraphs, lists and code", () => {
    const md = [
      "# Заголовок",
      "",
      "Первая строка",
      "продолжение.",
      "",
      "## Раздел",
      "- раз",
      "- два",
      "",
      "1. первый",
      "2. второй",
      "",
      "```cpp",
      "int main() {",
      "",
      "  return 0;",
      "}",
      "```",
    ].join("\n");
    expect(parseMarkdown(md)).toEqual([
      { type: "h1", text: "Заголовок" },
      { type: "p", text: "Первая строка продолжение." },
      { type: "h2", text: "Раздел" },
      { type: "ul", items: ["раз", "два"] },
      { type: "ol", items: ["первый", "второй"] },
      { type: "code", lang: "cpp", text: "int main() {\n\n  return 0;\n}" },
    ]);
  });

  it("treats an unclosed fence as code until the end", () => {
    expect(parseMarkdown("```\nx\ny")).toEqual([{ type: "code", lang: "", text: "x\ny" }]);
  });
});

describe("parseInline", () => {
  it("splits code, bold and links", () => {
    expect(parseInline("Сложность `O(n)`, **важно**, см. [e-maxx](http://e-maxx.ru/algo/dsu).")).toEqual([
      { t: "text", v: "Сложность " },
      { t: "code", v: "O(n)" },
      { t: "text", v: ", " },
      { t: "bold", v: "важно" },
      { t: "text", v: ", см. " },
      { t: "link", v: "e-maxx", href: "http://e-maxx.ru/algo/dsu" },
      { t: "text", v: "." },
    ]);
  });

  it("does not parse markup inside code and rejects non-http links", () => {
    expect(parseInline("`a**b**`")).toEqual([{ t: "code", v: "a**b**" }]);
    expect(parseInline("[x](javascript:alert(1))")).toEqual([{ t: "text", v: "[x](javascript:alert(1))" }]);
  });

  it("accepts site-internal links but not protocol-relative ones", () => {
    expect(parseInline("[Labyrinth](/problems/cses-1193)")).toEqual([{ t: "link", v: "Labyrinth", href: "/problems/cses-1193" }]);
    expect(parseInline("[x](//evil.com)")).toEqual([{ t: "text", v: "[x](//evil.com)" }]);
  });
});

describe("walkthroughs", () => {
  it("finds problems linked from «Разбор:» sections", () => {
    const blocks = parseMarkdown(
      "# T\n\n## Идея\n\nсм. [x](/problems/cf-1A)\n\n## Разбор: Labyrinth\n\n[Labyrinth](/problems/cses-1193): найдите путь.\n\n```cpp\nint x;\n```\n\n## Ошибки\n\nтекст",
    );
    expect(walkthroughs(blocks)).toEqual([{ problemId: "cses-1193", heading: "Разбор: Labyrinth" }]);
  });
});

describe("readingMinutes", () => {
  it("counts about 180 words per minute, at least 1", () => {
    expect(readingMinutes("слово ".repeat(360))).toBe(2);
    expect(readingMinutes("коротко")).toBe(1);
  });
});

describe("headingId", () => {
  it("makes readable anchors and keeps cyrillic", () => {
    expect(headingId("Дейкстра: рёбра с неотрицательными весами")).toBe("дейкстра-рёбра-с-неотрицательными-весами");
    expect(headingId("C(n, k) по модулю")).toBe("cn-k-по-модулю");
    expect(headingId("**Жирный** `код`")).toBe("жирный-код");
  });
});

describe("self-check questions", () => {
  it("parses '?? question' followed by answer lines until a blank line", () => {
    const md = "?? Сколько вершин?\nРовно `n`.\nПотому что так.\n\n?? Второй?\nДа.";
    expect(parseMarkdown(md)).toEqual([
      { type: "qa", q: "Сколько вершин?", a: "Ровно `n`. Потому что так." },
      { type: "qa", q: "Второй?", a: "Да." },
    ]);
  });
});

