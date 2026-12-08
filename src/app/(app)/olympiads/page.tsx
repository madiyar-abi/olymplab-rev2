import type { Metadata } from "next";
import { formatDuration } from "@/lib/data";
import { getOlympiads, getUpcomingContests } from "@/lib/db";
import { Card, ExternalLink, PageHeader } from "@/components/ui";
import { LocalTime } from "@/components/local-time";

export const metadata: Metadata = { title: "Олимпиады", description: "Ближайшие раунды Codeforces и главные олимпиады по информатике." };

export default async function OlympiadsPage() {
  const [olympiads, contests] = await Promise.all([getOlympiads(), getUpcomingContests()]);

  return (
    <>
      <PageHeader title="Олимпиады" description="Ближайшие раунды и главные олимпиады со ссылками на официальные сайты." />

      <section className="mb-10">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="font-medium">Ближайшие раунды</h2>
          <ExternalLink href="https://atcoder.jp/contests/" className="text-fg-muted hover:text-fg">
            Календарь AtCoder
          </ExternalLink>
        </div>
        {contests.length === 0 ? (
          <Card className="p-6 text-fg-muted">Не удалось получить расписание Codeforces. Загляните позже.</Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-border bg-bg-alt text-xs text-fg-muted">
                <tr>
                  <th className="px-4 py-2.5 font-normal">Раунд</th>
                  <th className="px-4 py-2.5 font-normal">Начало</th>
                  <th className="hidden px-4 py-2.5 font-normal sm:table-cell">Длительность</th>
                </tr>
              </thead>
              <tbody className="stagger divide-y divide-border">
                {contests.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-surface-hover">
                    <td className="px-4 py-3">
                      <ExternalLink href={c.url}>{c.name}</ExternalLink>
                      <div className="mt-0.5 text-xs text-fg-subtle">{c.platform}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-fg-muted">
                      <LocalTime iso={c.start} />
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-fg-muted sm:table-cell">{formatDuration(c.durationMin)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-medium">Олимпиады</h2>
        <Card className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-border bg-bg-alt text-xs text-fg-muted">
              <tr>
                <th className="px-4 py-2.5 font-normal">Олимпиада</th>
                <th className="px-4 py-2.5 font-normal">Уровень</th>
                <th className="px-4 py-2.5 font-normal">Когда</th>
              </tr>
            </thead>
            <tbody className="stagger divide-y divide-border">
              {olympiads.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-surface-hover">
                  <td className="px-4 py-3">
                    <ExternalLink href={o.url} className="font-medium">
                      {o.name}
                    </ExternalLink>
                    <div className="mt-0.5 text-xs text-fg-muted">{o.note}</div>
                  </td>
                  <td className="px-4 py-3 text-fg-muted">{o.level}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-fg-muted">{o.periodNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <p className="mt-3 text-xs text-fg-subtle">Точные даты публикуют организаторы. Проверяйте на официальных сайтах.</p>
      </section>
    </>
  );
}
