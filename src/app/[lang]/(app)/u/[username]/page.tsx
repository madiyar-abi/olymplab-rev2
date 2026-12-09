import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { Profile } from "@/components/discuss/profile";
import { getCatalogIndex, getPaths } from "@/lib/db";
import { getLang } from "@/lib/i18n-server";

// Профилей заранее не знаем; меню читает путь, поэтому страница рендерится по запросу целиком.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  return { title: decodeURIComponent(username), robots: { index: false } };
}

// Профиль читается из браузера: комментарии меняются часто, кэш на сервере тут только мешал бы.
// Каталог и темы — общие и кэшируются: по ним считаем решения пользователя в браузере.
export default async function ProfilePage({ params }: PageProps<"/[lang]/u/[username]">) {
  const lang = await getLang();
  const [index, paths] = await Promise.all([getCatalogIndex(lang), getPaths(lang)]);
  return (
    <Suspense fallback={<Loader2 className="size-4 animate-spin text-fg-subtle" />}>
      <Profile params={params} index={index} paths={paths.map((p) => ({ slug: p.slug, title: p.title, urls: p.items.map((i) => i.url) }))} />
    </Suspense>
  );
}
