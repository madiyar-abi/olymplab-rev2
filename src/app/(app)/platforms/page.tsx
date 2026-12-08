import type { Metadata } from "next";
import { plural } from "@/lib/data";
import { getPlatforms } from "@/lib/db";
import { Card, ExternalLink, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Платформы", description: "Где решать задачи: архивы, раунды и онлайн-судьи." };

export default async function PlatformsPage() {
  const platforms = await getPlatforms();
  return (
    <>
      <PageHeader title="Платформы" description="Где решать: архивы, раунды и онлайн-судьи." />
      <div className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {platforms.map((p) => {
          const count = p.problemCount;
          return (
            <Card key={p.id} className="flex flex-col gap-2 p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-border-strong">
              <ExternalLink href={p.url} className="font-medium">
                {p.name}
              </ExternalLink>
              <p className="text-fg-muted">{p.description}</p>
              <div className="mt-auto flex items-center justify-between pt-3 text-xs text-fg-subtle">
                <span className="font-mono">{p.lang}</span>
                {count > 0 && <span>{plural(count, ["задача", "задачи", "задач"])} в подборке</span>}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
