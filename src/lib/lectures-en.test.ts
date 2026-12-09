import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseMarkdown, walkthroughs, type Block } from "./markdown";
import { getHint, hintIds, hintIdsEn } from "./hints";

// Перевод лекции повторяет русскую: те же разделы, тот же код (кроме комментариев), те же ссылки.
const dir = "content/lectures/en";
const slugs = readdirSync(dir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.slice(0, -3));

const read = (file: string) => parseMarkdown(readFileSync(file, "utf8"));
const count = (blocks: Block[], type: Block["type"]) => blocks.filter((b) => b.type === type).length;
const code = (blocks: Block[]) =>
  blocks.flatMap((b) => (b.type === "code" ? [b.text.replace(/\/\/.*$/gm, "").replace(/\s+/g, " ").trim()] : []));
const links = (src: string) => [...src.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).sort();

describe("английские лекции", () => {
  for (const slug of slugs) {
    it(slug, () => {
      const ruFile = `content/lectures/${slug}.md`;
      expect(existsSync(ruFile)).toBe(true);
      const enSrc = readFileSync(`${dir}/${slug}.md`, "utf8");
      const en = parseMarkdown(enSrc);
      const ru = read(ruFile);
      expect(enSrc.match(/[а-яё]/gi) ?? []).toEqual([]);
      for (const type of ["h1", "h2", "h3", "code", "qa", "ul", "ol"] as const) expect(count(en, type), type).toBe(count(ru, type));
      expect(code(en)).toEqual(code(ru));
      expect(links(enSrc)).toEqual(links(readFileSync(ruFile, "utf8")));
      expect(walkthroughs(en).map((w) => w.problemId)).toEqual(walkthroughs(ru).map((w) => w.problemId));
    });
  }
});

describe("английские подсказки", () => {
  it("есть русский оригинал, без кириллицы, короткие", () => {
    for (const id of hintIdsEn) {
      expect(hintIds).toContain(id);
      const h = getHint(id, "en")!;
      expect(h, id).not.toMatch(/[а-яё]/i);
      expect(h.length, id).toBeLessThanOrEqual(300);
    }
  });

  it("нет перевода — русская подсказка", () => {
    expect(getHint("nope", "en")).toBeUndefined();
    const ruOnly = hintIds.find((id) => !hintIdsEn.includes(id));
    if (ruOnly) expect(getHint(ruOnly, "en")).toBe(getHint(ruOnly));
  });
});
