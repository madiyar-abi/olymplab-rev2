// Маленький Markdown для лекций: заголовки, абзацы, списки, блоки кода, `код`, **жирный**, [ссылки](https://… или /путь),
// вопросы для самопроверки (`?? вопрос`, следующие строки до пустой — ответ).
// Своё, а не библиотека: тексты пишем сами, а этого подмножества хватает.

export type Block =
  | { type: "h1" | "h2" | "h3" | "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "code"; lang: string; text: string }
  | { type: "qa"; q: string; a: string }; // «Проверь себя»: вопрос и ответ под спойлером

export type Inline =
  | { t: "text" | "code" | "bold"; v: string }
  | { t: "link"; v: string; href: string };

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      flush();
      const body: string[] = [];
      while (++i < lines.length && !/^```\s*$/.test(lines[i])) body.push(lines[i]);
      blocks.push({ type: "code", lang: fence[1], text: body.join("\n") });
      continue;
    }
    const qa = line.match(/^\?\? (.+)$/);
    if (qa) {
      flush();
      const answer: string[] = [];
      while (i + 1 < lines.length && lines[i + 1].trim() !== "") answer.push(lines[++i].trim());
      blocks.push({ type: "qa", q: qa[1].trim(), a: answer.join(" ") });
      continue;
    }
    const h = line.match(/^(#{1,3}) (.+)$/);
    if (h) {
      flush();
      blocks.push({ type: (["h1", "h2", "h3"] as const)[h[1].length - 1], text: h[2].trim() });
      continue;
    }
    const li = line.match(/^(-|\d+\.) (.+)$/);
    if (li) {
      flush();
      const type = li[1] === "-" ? "ul" : "ol";
      const last = blocks.at(-1);
      if (last?.type === type) last.items.push(li[2].trim());
      else blocks.push({ type, items: [li[2].trim()] });
      continue;
    }
    if (line.trim() === "") flush();
    else para.push(line.trim());
  }
  flush();
  return blocks;
}

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const re = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push({ t: "text", v: text.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ t: "code", v: m[1] });
    else if (m[2] !== undefined) out.push({ t: "bold", v: m[2] });
    else out.push({ t: "link", v: m[3], href: m[4] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: "text", v: text.slice(last) });
  return out;
}

export const readingMinutes = (src: string) => Math.max(1, Math.round(src.split(/\s+/).filter(Boolean).length / 180));

// Якорь заголовка: только буквы, цифры и дефисы; кириллица остаётся.
export const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[`*]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");

// Разделы «Разбор: …» (в английских лекциях «Walkthrough: …») и задача, на которую ссылается первый абзац раздела (/problems/<id>).
export function walkthroughs(blocks: Block[]): { problemId: string; heading: string }[] {
  const out: { problemId: string; heading: string }[] = [];
  let heading: string | null = null;
  for (const b of blocks) {
    if (b.type === "h2") heading = /^(Разбор|Walkthrough):/.test(b.text) ? b.text : null;
    else if (heading && b.type === "p") {
      const m = b.text.match(/\]\(\/problems\/([\w-]+)\)/);
      if (m) out.push({ problemId: m[1], heading });
      heading = null;
    }
  }
  return out;
}
