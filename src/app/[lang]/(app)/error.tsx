"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/report-error";
import { useT } from "@/components/i18n";

// Ошибка внутри раздела: шапка и меню остаются, вместо страницы — сообщение и повтор.
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useT();
  useEffect(() => reportError(error, "page"), [error]);
  return (
    <div className="grid min-h-[50vh] place-items-center text-center">
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-lg font-medium">{t("Страница не загрузилась")}</h1>
        <p className="max-w-[44ch] text-fg-muted">
          {t("Не удалось получить данные. Обычно это временно: попробуйте ещё раз через несколько секунд.")}
        </p>
        <button
          type="button"
          onClick={retry}
          className="mt-2 h-9 rounded-md border border-border px-4 transition-colors hover:bg-surface-hover"
        >
          {t("Попробовать снова")}
        </button>
      </div>
    </div>
  );
}
