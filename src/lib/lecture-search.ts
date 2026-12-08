// Поиск по лекциям для ⌘K: название темы, затем заголовки разделов, затем текст.

export type LectureEntry = { slug: string; title: string; sections: { heading: string; text: string }[] };
export type LectureHit = { slug: string; title: string; section?: string };

const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");

export function searchLectures(entries: LectureEntry[], q: string, limit = 4): LectureHit[] {
  const needle = norm(q.trim());
  if (needle.length < 2) return [];
  const hits: LectureHit[] = [];
  for (const e of entries) {
    if (norm(e.title).includes(needle)) {
      hits.push({ slug: e.slug, title: e.title });
      continue;
    }
    const s =
      e.sections.find((x) => norm(x.heading).includes(needle)) ?? e.sections.find((x) => norm(x.text).includes(needle));
    if (s) hits.push({ slug: e.slug, title: e.title, section: s.heading });
  }
  return hits.slice(0, limit);
}
