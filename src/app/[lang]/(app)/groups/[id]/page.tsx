import { Suspense } from "react";
import { getLang, pageMeta } from "@/lib/i18n-server";
import { Loader2 } from "lucide-react";
import { getPaths } from "@/lib/db";
import { GroupView } from "@/components/groups/group-view";

// Группы закрыты: страница рендерится по запросу и читает данные из браузера под сессией.
export const instant = false;
export const generateMetadata = () => pageMeta({ title: "Группа", noindex: true });

export default async function GroupPage({ params }: PageProps<"/[lang]/groups/[id]">) {
  const paths = await getPaths(await getLang());
  return (
    <div className="max-w-5xl">
      <Suspense fallback={<Loader2 className="size-4 animate-spin text-fg-subtle" />}>
        <GroupView params={params} paths={paths.map((p) => ({ slug: p.slug, title: p.title, urls: p.items.map((i) => i.url) }))} />
      </Suspense>
    </div>
  );
}
