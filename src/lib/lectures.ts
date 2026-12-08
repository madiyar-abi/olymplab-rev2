import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { parseMarkdown, readingMinutes, type Block } from "./markdown";

const SLUG_RE = /^[a-z0-9-]+$/;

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
