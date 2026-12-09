import type { MetadataRoute } from "next";
import { ARCHIVE_PLATFORMS, getAllProblemIds, getPaths } from "@/lib/db";
import { getLectureSlugs } from "@/lib/lectures";
import { getPosts } from "@/lib/blog";
import { localHref } from "@/lib/i18n";

const BASE = "https://www.olymplab.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [paths, problemIds, lectures, posts] = await Promise.all([getPaths(), getAllProblemIds(), getLectureSlugs(), getPosts()]);
  const pages: { path: string; lastModified?: string }[] = [
    ...["", "/overview", "/paths", "/problems", "/practice", "/olympiads", "/platforms", "/discuss", "/blog", "/groups", "/privacy"].map((p) => ({ path: p })),
    ...ARCHIVE_PLATFORMS.map((id) => ({ path: `/olympiads/${id}` })),
    ...paths.map((p) => ({ path: `/paths/${p.slug}` })),
    ...lectures.map((slug) => ({ path: `/paths/${slug}/lecture` })),
    ...problemIds.map((id) => ({ path: `/problems/${id}` })),
    ...posts.map((p) => ({ path: `/blog/${p.id}`, lastModified: p.edited_at ?? p.created_at })),
  ];
  // Каждая страница — в двух языках, и обе ссылаются друг на друга (hreflang).
  return pages.flatMap(({ path, lastModified }) => {
    const ru = BASE + path, en = BASE + localHref("en", path || "/");
    const alternates = { languages: { ru, en } };
    return [{ url: ru, lastModified, alternates }, { url: en, lastModified, alternates }];
  });
}
