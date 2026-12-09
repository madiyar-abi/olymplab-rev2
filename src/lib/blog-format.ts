// Посты блога: ограничения (как в базе, миграция blogs_profiles) и превью для ленты.
import { parseInline, parseMarkdown } from "./markdown";

export const TITLE_MAX = 120;
export const BODY_MAX = 20000;

// Текст ошибки для формы или null, если пост можно сохранять.
export function validatePost(title: string, body: string): string | null {
  if (!title.trim()) return "Нужен заголовок.";
  if (!body.trim()) return "Нужен текст поста.";
  if (title.trim().length > TITLE_MAX) return `Заголовок длиннее ${TITLE_MAX} символов.`;
  if (body.trim().length > BODY_MAX) return `Текст длиннее ${BODY_MAX} символов.`;
  return null;
}

const plain = (text: string) => parseInline(text).map((n) => n.v).join("");

// Превью для ленты: текст без разметки и блоков кода, обрезанный по слову.
export function postExcerpt(body: string, max = 220): string {
  const text = parseMarkdown(body)
    .flatMap((b) => {
      if (b.type === "code") return [];
      if ("items" in b) return b.items;
      if (b.type === "qa") return [b.q, b.a];
      return [b.text];
    })
    .map(plain)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : max).replace(/[\s,.;:—-]+$/, "") + "…";
}
