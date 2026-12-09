import { getT } from "@/lib/i18n-server";
// Скелет на время загрузки страницы.
export default async function Loading() {
  const t = await getT();
  return (
    <div className="animate-pulse" aria-busy="true" aria-label={t("Загрузка")}>
      <div className="mb-2 h-7 w-48 rounded bg-surface-hover" />
      <div className="mb-8 h-4 w-80 max-w-full rounded bg-surface-hover" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-28 rounded-lg border border-border bg-surface" />
        ))}
      </div>
    </div>
  );
}
