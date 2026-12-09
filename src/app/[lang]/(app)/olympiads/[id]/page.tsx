import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import { Link } from "@/components/i18n";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ARCHIVE_PLATFORMS, getArchive, getPlatforms } from "@/lib/db";
import { groupArchive } from "@/lib/archive";
import { PageHeader } from "@/components/ui";
import { TourList } from "@/components/archive/tour-list";
import { getT, getLang } from "@/lib/i18n-server";

async function load(id: string) {
  const lang = await getLang();
  const [platforms, rows] = await Promise.all([getPlatforms(lang), getArchive(id, lang)]);
  const platform = platforms.find((p) => p.id === id);
  if (!platform || rows.length === 0) return null;
  return { platform, rows, years: groupArchive(rows) };
}

export function generateStaticParams() {
  return ARCHIVE_PLATFORMS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/olympiads/[id]">): Promise<Metadata> {
  const t = await getT();
  const data = await load((await params).id);
  if (!data) return {};
  const { platform, rows, years } = data;
  return {
    title: t("Архив {0}", platform.name),
    alternates: alternates(await getLang(), `/olympiads/${platform.id}`),
    description: t("{0} {1} за {2}–{3} по турам, с виртуальным туром на время.", t.plural(rows.length, ["задача", "задачи", "задач"]), platform.name, years.at(-1)!.year, years[0].year),
  };
}

export default async function ArchivePage({ params }: PageProps<"/[lang]/olympiads/[id]">) {
  const t = await getT();
  const data = await load((await params).id);
  if (!data) notFound();
  const { platform, rows, years } = data;
  const tours = years.reduce((n, y) => n + y.tours.length, 0);

  return (
    <>
      <Link href="/olympiads" className="mb-6 inline-flex items-center gap-1 text-fg-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> {t("Олимпиады")}
      </Link>
      <PageHeader
        title={t("Архив {0}", platform.name)}
        description={t(
          "{0} и {1}. Условия и проверка решений на {2}, решённые отмечайте кружком. Виртуальный тур запускает задачи тура с таймером на его настоящую длительность.",
          t.plural(tours, ["тур", "тура", "туров"]),
          t.plural(rows.length, ["задача", "задачи", "задач"]),
          rows.some((r) => r.url.startsWith("https://oj.uz/")) ? t("QOJ и oj.uz") : "QOJ",
        )}
      />
      <nav aria-label={t("Годы")} className="mb-8 flex flex-wrap gap-1.5">
        {years.map((y) => (
          <a
            key={y.year}
            href={`#y${y.year}`}
            className="rounded-md border border-border px-2 py-1 font-mono text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            {y.year}
          </a>
        ))}
      </nav>
      <TourList years={years} />
    </>
  );
}
