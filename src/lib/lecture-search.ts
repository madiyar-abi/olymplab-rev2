// Поиск по лекциям для ⌘K: название темы, затем заголовки разделов, затем текст.

export type LectureEntry = { slug: string; title: string; sections: { heading: string; text: string }[] };
export type LectureHit = { slug: string; title: string; section?: string };

const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");

export function searchLectures(entries: LectureEntry[], q: string, limit = 4): LectureHit[] {
  const needle = norm(q.trim());
  if (needle.length < 2) return [];
  // tier: 0 — совпало название, 1 — заголовок раздела, 2 — текст. Сортировка устойчивая.
  const hits: (LectureHit & { tier: number })[] = [];
  for (const e of entries) {
    if (norm(e.title).includes(needle)) {
      hits.push({ slug: e.slug, title: e.title, tier: 0 });
      continue;
    }
    const h = e.sections.find((x) => norm(x.heading).includes(needle));
    const t = h ?? e.sections.find((x) => norm(x.text).includes(needle));
    if (t) hits.push({ slug: e.slug, title: e.title, section: t.heading, tier: h ? 1 : 2 });
  }
  return hits
    .sort((a, b) => a.tier - b.tier)
    .slice(0, limit)
    .map((h) => ({ slug: h.slug, title: h.title, ...(h.section !== undefined && { section: h.section }) }));
}
