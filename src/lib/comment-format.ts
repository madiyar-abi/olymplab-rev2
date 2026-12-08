// Разметка комментариев: ```блок кода```, `код`, ||спойлер||. Результат — данные, React рендерит их как текст.

export type Inline = { type: "text" | "code" | "spoiler"; value: string };
export type Block = { type: "text"; parts: Inline[] } | { type: "code"; value: string };

function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  const re = /`([^`\n]+)`|\|\|(.+?)\|\|/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) parts.push({ type: "text", value: text.slice(last, m.index) });
    parts.push(m[1] !== undefined ? { type: "code", value: m[1] } : { type: "spoiler", value: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}

export function parseCommentBody(body: string): Block[] {
  const blocks: Block[] = [];
  const chunks = body.split(/^```.*$/m); // чётные — текст, нечётные — код
  chunks.forEach((chunk, i) => {
    const value = chunk.replace(/^\n+|\n+$/g, "");
    if (!value) return;
    blocks.push(i % 2 ? { type: "code", value } : { type: "text", parts: parseInline(value) });
  });
  return blocks;
}

// Короткий текст для ленты: спойлеры скрыты, блоки кода свёрнуты.
export function commentPreview(body: string): string {
  return parseCommentBody(body)
    .map((b) =>
      b.type === "code"
        ? "[код]"
        : b.parts.map((p) => (p.type === "spoiler" ? "▒▒▒" : p.value)).join(""),
    )
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
