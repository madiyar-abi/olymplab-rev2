import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { parseMarkdown, readingMinutes, type Block } from "./markdown";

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

// Лекции лежат в content/lectures/<slug темы>.md. Нет файла — у темы нет лекции.
export async function getLecture(slug: string): Promise<{ blocks: Block[]; minutes: number } | null> {
  "use cache";
  cacheLife("days");
  if (!SLUG_RE.test(slug)) return null;
  try {
    const src = await readFile(join(process.cwd(), "content/lectures", `${slug}.md`), "utf8");
    return { blocks: parseMarkdown(src), minutes: readingMinutes(src) };
  } catch {
    return null;
  }
}
