import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { headingId, parseMarkdown, readingMinutes, walkthroughs, type Block } from "./markdown";
import type { LectureEntry } from "./lecture-search";
import type { Lang } from "./i18n";

const SLUG_RE = /^[a-z0-9-]+$/;

// Темы, у которых есть лекция.
export async function getLectureSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("days");
  try {
    const files = await readdir(join(process.cwd(), "content/lectures"));
    return files.filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));
  } catch {
    return [];
  }
}

async function readLecture(file: string) {
  try {
    return await readFile(join(process.cwd(), "content/lectures", file), "utf8");
  } catch {
    return null;
  }
}

// Лекции лежат в content/lectures/<slug темы>.md, перевод — в content/lectures/en/<slug>.md.
// Нет файла — у темы нет лекции; нет перевода — английская версия показывает русский текст (lang: "ru").
export async function getLecture(
  slug: string,
  lang: Lang = "ru",
): Promise<{ blocks: Block[]; minutes: number; lang: Lang } | null> {
  "use cache";
  cacheLife("days");
  if (!SLUG_RE.test(slug)) return null;
  const en = lang === "en" ? await readLecture(`en/${slug}.md`) : null;
  const src = en ?? (await readLecture(`${slug}.md`));
  if (src === null) return null;
  return { blocks: parseMarkdown(src), minutes: readingMinutes(src), lang: en ? "en" : "ru" };
}

// Задачи, разобранные в лекциях: id задачи → тема и якорь раздела «Разбор: …».
export async function getWalkthroughs(lang: Lang = "ru"): Promise<Record<string, { slug: string; anchor: string }>> {
  "use cache";
  cacheLife("days");
  const out: Record<string, { slug: string; anchor: string }> = {};
  for (const slug of await getLectureSlugs()) {
    const lecture = await getLecture(slug, lang);
    for (const w of lecture ? walkthroughs(lecture.blocks) : []) out[w.problemId] = { slug, anchor: headingId(w.heading) };
  }
  return out;
}

// Индекс для поиска ⌘K: разделы лекции (по h2) с текстом абзацев и списков, без кода.
export async function getLectureIndex(titles: Record<string, string>, lang: Lang = "ru"): Promise<LectureEntry[]> {
  const out: LectureEntry[] = [];
  for (const slug of await getLectureSlugs()) {
    const lecture = await getLecture(slug, lang);
    if (!lecture) continue;
    const sections: LectureEntry["sections"] = [];
    for (const b of lecture.blocks) {
      if (b.type === "h2") sections.push({ heading: b.text, text: "" });
      else if (sections.length && (b.type === "p" || b.type === "h3")) sections.at(-1)!.text += " " + b.text;
      else if (sections.length && (b.type === "ul" || b.type === "ol")) sections.at(-1)!.text += " " + b.items.join(" ");
      else if (sections.length && b.type === "qa") sections.at(-1)!.text += ` ${b.q} ${b.a}`;
    }
    out.push({ slug, title: titles[slug] ?? slug, sections });
  }
  return out;
}
