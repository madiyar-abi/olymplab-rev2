import type { MetadataRoute } from "next";
import { getPaths } from "@/lib/db";

const BASE = "https://www.olymplab.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = await getPaths();
  return [
    ...["", "/paths", "/problems", "/olympiads", "/platforms"].map((p) => ({ url: BASE + p })),
    ...paths.map((p) => ({ url: `${BASE}/paths/${p.slug}` })),
  ];
}
