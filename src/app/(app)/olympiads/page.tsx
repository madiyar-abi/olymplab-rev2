import { formatDate } from "@/lib/data";
import { getOlympiads } from "@/lib/db";
import { Card, ExternalLink, PageHeader } from "@/components/ui";

export default async function OlympiadsPage() {
  const sorted = await getOlympiads();

  return (
    <>
      <PageHeader title="Олимпиады" description="Календарь олимпиад и раундов со ссылками на официальные сайты." />
      <Card className="overflow-hidden">
        <table className="w-full text-left">
          <thead className="border-b border-border bg-bg-alt text-xs text-fg-muted">
            <tr>
              <th className="px-4 py-2.5 font-normal">Олимпиада</th>
              <th className="px-4 py-2.5 font-normal">Уровень</th>
              <th className="px-4 py-2.5 font-normal">Дата</th>
            </tr>
          </thead>
          <tbody className="stagger divide-y divide-border">
            {sorted.map((o) => (
              <tr key={o.id} className="transition-colors hover:bg-surface-hover">
                <td className="px-4 py-3">
                  <ExternalLink href={o.url} className="font-medium">
                    {o.name}
                  </ExternalLink>
                  <div className="mt-0.5 text-xs text-fg-muted">{o.note}</div>
                </td>
                <td className="px-4 py-3 text-fg-muted">{o.level}</td>
                <td className="px-4 py-3 font-mono text-xs text-fg-muted">{formatDate(o.start)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
