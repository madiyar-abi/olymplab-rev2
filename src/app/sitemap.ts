import type { MetadataRoute } from "next";
import { getAllProblemIds, getPaths } from "@/lib/db";

const BASE = "https://www.olymplab.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [paths, problemIds] = await Promise.all([getPaths(), getAllProblemIds()]);
  return [
    ...["", "/overview", "/paths", "/problems", "/olympiads", "/platforms", "/discuss"].map((p) => ({ url: BASE + p })),
    ...paths.map((p) => ({ url: `${BASE}/paths/${p.slug}` })),
    ...problemIds.map((id) => ({ url: `${BASE}/problems/${id}` })),
  ];
}
