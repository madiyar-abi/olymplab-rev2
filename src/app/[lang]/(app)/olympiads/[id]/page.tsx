import type { Metadata } from "next";
import { Link } from "@/components/i18n";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ARCHIVE_PLATFORMS, getArchive, getPlatforms } from "@/lib/db";
import { groupArchive } from "@/lib/archive";
import { plural } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { TourList } from "@/components/archive/tour-list";

async function load(id: string) {
  const [platforms, rows] = await Promise.all([getPlatforms(), getArchive(id)]);
  const platform = platforms.find((p) => p.id === id);
  if (!platform || rows.length === 0) return null;
  return { platform, rows, years: groupArchive(rows) };
}

export function generateStaticParams() {
  return ARCHIVE_PLATFORMS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/olympiads/[id]">): Promise<Metadata> {
  const data = await load((await params).id);
  if (!data) return {};
  const { platform, rows, years } = data;
  return {
    title: `Архив ${platform.name}`,
    alternates: { canonical: `/olympiads/${platform.id}` },
    description: `${plural(rows.length, ["задача", "задачи", "задач"])} ${platform.name} за ${years.at(-1)!.year}–${years[0].year} по турам, с виртуальным туром на время.`,
  };
}

export default async function ArchivePage({ params }: PageProps<"/[lang]/olympiads/[id]">) {
  const data = await load((await params).id);
  if (!data) notFound();
  const { platform, rows, years } = data;
  const tours = years.reduce((n, y) => n + y.tours.length, 0);

  return (
    <>
      <Link href="/olympiads" className="mb-6 inline-flex items-center gap-1 text-fg-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Олимпиады
      </Link>
      <PageHeader
        title={`Архив ${platform.name}`}
        description={`${plural(tours, ["тур", "тура", "туров"])} и ${plural(rows.length, ["задача", "задачи", "задач"])}. Условия и проверка решений на ${rows.some((r) => r.url.startsWith("https://oj.uz/")) ? "QOJ и oj.uz" : "QOJ"}, решённые отмечайте кружком. Виртуальный тур запускает задачи тура с таймером на его настоящую длительность.`}
      />
      <nav aria-label="Годы" className="mb-8 flex flex-wrap gap-1.5">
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
