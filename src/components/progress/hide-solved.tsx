"use client";

// «Скрыть решённые» в каталоге. Решённые известны только браузеру, поэтому прячем их
// на текущей странице и пишем, сколько скрыто; нумерация страниц от этого не меняется.
import { localStore } from "@/lib/local-store";
import { useProgress } from "./provider";
import { useT } from "@/components/i18n";

const store = localStore("olymplab:hide-solved");

function useHideSolved() {
  const { hasAny } = useProgress();
  return hasAny && store.useValue() === "1";
}

export function HideSolvedToggle({ urls }: { urls: string[] }) {
  const t = useT();
  const { hasAny, isSolved } = useProgress();
  const on = useHideSolved();
  if (!hasAny) return null;
  const hidden = on ? urls.filter(isSolved).length : 0;
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs text-fg-muted">
      {hidden > 0 && <span className="text-fg-subtle">{t("скрыто на странице:")} {hidden}</span>}
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => store.set(e.target.checked ? "1" : null)}
        className="size-3.5 accent-[var(--accent)]"
      />
      {t("Скрыть решённые")}
    </label>
  );
}

export function UnlessHidden({ url, children }: { url: string; children: React.ReactNode }) {
  const { isSolved } = useProgress();
  const on = useHideSolved();
  return on && isSolved(url) ? null : children;
}
