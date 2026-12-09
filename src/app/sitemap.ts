import type { MetadataRoute } from "next";
import { ARCHIVE_PLATFORMS, getAllProblemIds, getPaths } from "@/lib/db";
import { getLectureSlugs } from "@/lib/lectures";
import { getPosts } from "@/lib/blog";

const BASE = "https://www.olymplab.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [paths, problemIds, lectures, posts] = await Promise.all([getPaths(), getAllProblemIds(), getLectureSlugs(), getPosts()]);
  return [
    ...["", "/overview", "/paths", "/problems", "/practice", "/olympiads", "/platforms", "/discuss", "/blog", "/groups", "/privacy"].map((p) => ({ url: BASE + p })),
    ...ARCHIVE_PLATFORMS.map((id) => ({ url: `${BASE}/olympiads/${id}` })),
    ...paths.map((p) => ({ url: `${BASE}/paths/${p.slug}` })),
    ...lectures.map((slug) => ({ url: `${BASE}/paths/${slug}/lecture` })),
    ...problemIds.map((id) => ({ url: `${BASE}/problems/${id}` })),
    ...posts.map((p) => ({ url: `${BASE}/blog/${p.id}`, lastModified: p.edited_at ?? p.created_at })),
  ];
}
