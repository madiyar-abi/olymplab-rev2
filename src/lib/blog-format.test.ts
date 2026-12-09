import { describe, expect, it } from "vitest";
import { postExcerpt, validatePost } from "./blog-format";

describe("postExcerpt", () => {
  it("turns markdown into plain text and drops code blocks", () => {
    const body = "# Заголовок\n\nПервый **абзац** со [ссылкой](https://x.y) и `кодом`.\n\n```cpp\nint main() {}\n```\n\n- пункт";
    expect(postExcerpt(body)).toBe("Заголовок Первый абзац со ссылкой и кодом. пункт");
  });

  it("cuts long text on a word boundary with an ellipsis", () => {
    const text = postExcerpt("слово ".repeat(100), 30);
    expect(text.length).toBeLessThanOrEqual(31);
    expect(text.endsWith("…")).toBe(true);
    expect(text).not.toMatch(/\s…$/);
  });
});

describe("validatePost", () => {
  it("requires a title and a body within limits", () => {
    expect(validatePost("  ", "текст")).toBe("Нужен заголовок.");
    expect(validatePost("Заголовок", " ")).toBe("Нужен текст поста.");
    expect(validatePost("x".repeat(121), "текст")).toBe("Заголовок длиннее 120 символов.");
    expect(validatePost("Заголовок", "x".repeat(20001))).toBe("Текст длиннее 20000 символов.");
    expect(validatePost("Заголовок", "текст")).toBeNull();
  });
});
