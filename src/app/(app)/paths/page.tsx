import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPaths } from "@/lib/db";
import { plural } from "@/lib/data";
import { Card, PageHeader } from "@/components/ui";
import { PathProgress } from "@/components/progress/path-progress";

export const metadata: Metadata = { title: "Темы", description: "Маршруты по темам олимпиадного программирования: задачи в порядке решения." };

const levels = ["Новичок", "Средний", "Продвинутый"];

export default async function PathsPage() {
  const paths = await getPaths();
  return (
    <>
      <PageHeader title="Темы" description="Маршруты по темам: задачи идут в том порядке, в котором их стоит решать." />
      <div className="flex flex-col gap-10">
        {levels.map((level) => {
          const group = paths.filter((p) => p.level === level);
          if (group.length === 0) return null;
          return (
            <section key={level}>
              <h2 className="mb-3 text-sm font-medium text-fg-muted">{level}</h2>
              <div className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((p) => (
                  <Link key={p.slug} href={`/paths/${p.slug}`} className="group">
                    <Card className="flex h-full flex-col gap-2 p-5 transition-[border-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:border-border-strong">
                      <h3 className="font-medium">{p.title}</h3>
                      <p className="text-fg-muted">{p.description}</p>
                      <div className="mt-auto flex items-center justify-between pt-3 text-xs text-fg-subtle">
                        <span className="flex items-center gap-3">
                          {plural(p.problemCount, ["задача", "задачи", "задач"])}
                          <PathProgress urls={p.items.map((i) => i.url)} compact />
                        </span>
                        <ArrowRight className="size-3.5 transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-fg" />
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
