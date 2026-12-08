import type { MetadataRoute } from "next";
import { getAllProblemIds, getPaths } from "@/lib/db";
import { getLectureSlugs } from "@/lib/lectures";

const BASE = "https://www.olymplab.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [paths, problemIds, lectures] = await Promise.all([getPaths(), getAllProblemIds(), getLectureSlugs()]);
  return [
    ...["", "/overview", "/paths", "/problems", "/practice", "/olympiads", "/platforms", "/discuss"].map((p) => ({ url: BASE + p })),
    ...paths.map((p) => ({ url: `${BASE}/paths/${p.slug}` })),
    ...lectures.map((slug) => ({ url: `${BASE}/paths/${slug}/lecture` })),
    ...problemIds.map((id) => ({ url: `${BASE}/problems/${id}` })),
  ];
}
