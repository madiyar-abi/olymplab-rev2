import { formatDuration } from "@/lib/data";
import { Link } from "@/components/i18n";
import { ARCHIVE_PLATFORMS, getOlympiads, getPlatforms, getRecentContests, getUpcomingContests } from "@/lib/db";
import { CalendarPlus } from "lucide-react";
import { Card, ExternalLink, PageHeader } from "@/components/ui";
import { LocalTime } from "@/components/local-time";
import { ContestSolved } from "@/components/progress/contest-solved";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ path: "/olympiads", title: "Олимпиады", description: "Ближайшие раунды Codeforces и главные олимпиады по информатике." });

export default async function OlympiadsPage() {
  const t = await getT();
  const [olympiads, contests, recent, platforms] = await Promise.all([getOlympiads(t.lang), getUpcomingContests(), getRecentContests(), getPlatforms(t.lang)]);
  const archives = platforms.filter((p) => ARCHIVE_PLATFORMS.includes(p.id) && p.problemCount > 0);

  return (
    <>
      <PageHeader title={t("Олимпиады")} description={t("Ближайшие раунды, архив задач олимпиад и главные олимпиады со ссылками на официальные сайты.")} />

      <section className="mb-10">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="font-medium">
            {t("Ближайшие раунды")}
            <span className="ml-2 hidden text-xs font-normal text-fg-subtle sm:inline">{t("Codeforces и AtCoder, время местное")}</span>
          </h2>
          <span className="flex shrink-0 gap-2">
            <a
              href="webcal://www.olymplab.dev/calendar.ics"
              title={t("Календарь будет сам обновляться раз в несколько часов")}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
            >
              <CalendarPlus className="size-3.5" /> {t("Подписаться")}
            </a>
            <a
              href="/calendar.ics"
              download="olymplab.ics"
              className="inline-flex h-8 items-center rounded-md px-2 text-fg-muted transition-colors hover:text-fg"
            >
              .ics
            </a>
          </span>
        </div>
        {contests.length === 0 ? (
          <Card className="p-6 text-fg-muted">{t("Не удалось получить расписание с площадок. Загляните позже.")}</Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-border bg-bg-alt text-xs text-fg-muted">
                <tr>
                  <th className="px-4 py-2.5 font-normal">{t("Раунд")}</th>
                  <th className="px-4 py-2.5 font-normal">{t("Начало")}</th>
                  <th className="hidden px-4 py-2.5 font-normal sm:table-cell">{t("Длительность")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {contests.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-surface-hover">
                    <td className="px-4 py-3">
                      <ExternalLink href={c.url}>{c.name}</ExternalLink>
                      <div className="mt-0.5 text-xs text-fg-subtle">{c.platform}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-fg-muted">
                      <LocalTime iso={c.start} />
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-fg-muted sm:table-cell">{formatDuration(c.durationMin, t.lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </section>

      {recent.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 font-medium">
            {t("Недавние раунды")}
            <span className="ml-2 text-xs font-normal text-fg-subtle">{t("за две недели, ссылки ведут на задачи, чтобы дорешать")}</span>
          </h2>
          <ul className="divide-y divide-border border-y border-border">
            {recent.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0">
                  <ExternalLink href={c.url} className="min-w-0">
                    <span className="truncate">{c.name}</span>
                  </ExternalLink>
                  <span className="flex items-center gap-2 text-xs text-fg-subtle">
                    {c.platform} <ContestSolved id={c.id} />
                  </span>
                </span>
                <span className="shrink-0 font-mono text-xs text-fg-muted">
                  <LocalTime iso={c.start} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-10">
        <h2 className="mb-3 font-medium">
          {t("Архив задач")}
          <span className="ml-2 text-xs font-normal text-fg-subtle">{t("по годам и турам, с виртуальным туром на время")}</span>
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {archives.map((p) => (
            <li key={p.id}>
              <Link
                href={`/olympiads/${p.id}`}
                className="flex items-baseline justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong hover:bg-surface-hover"
              >
                <span className="font-medium">{p.name}</span>
                <span className="text-xs text-fg-subtle">{t.plural(p.problemCount, ["задача", "задачи", "задач"])}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 font-medium">{t("Олимпиады")}</h2>
        <Card className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-border bg-bg-alt text-xs text-fg-muted">
              <tr>
                <th className="px-4 py-2.5 font-normal">{t("Олимпиада")}</th>
                <th className="px-4 py-2.5 font-normal">{t("Уровень")}</th>
                <th className="px-4 py-2.5 font-normal">{t("Когда")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {olympiads.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-surface-hover">
                  <td className="px-4 py-3">
                    <ExternalLink href={o.url} className="font-medium">
                      {o.name}
                    </ExternalLink>
                    <div className="mt-0.5 text-xs text-fg-muted">{o.note}</div>
                  </td>
                  <td className="px-4 py-3 text-fg-muted">{t(o.level)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-fg-muted">{o.periodNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <p className="mt-3 text-xs text-fg-subtle">{t("Точные даты публикуют организаторы. Проверяйте на официальных сайтах.")}</p>
      </section>
    </>
  );
}
