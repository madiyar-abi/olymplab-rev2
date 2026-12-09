"use client";

import { useEffect, useRef } from "react";
import { ChevronRight, Lightbulb } from "lucide-react";
import { useT } from "@/components/i18n";

// Подсказка свёрнута, чтобы не подсмотреть случайно; по ссылке …#hint (значок в списке темы) открыта сразу.
export function Hint({ text }: { text: string }) {
  const t = useT();
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (window.location.hash === "#hint" && ref.current) {
      ref.current.open = true;
      ref.current.scrollIntoView({ block: "center" });
    }
  }, []);

  return (
    <details ref={ref} id="hint" className="group mt-6 rounded-lg border border-border bg-bg-alt open:bg-transparent">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 text-fg [&::-webkit-details-marker]:hidden">
        <Lightbulb className="size-4 shrink-0 text-fg-subtle" />
        <span className="flex-1">{t("Подсказка")}</span>
        <span className="text-xs text-fg-subtle group-open:hidden">{t("одна идея, без решения")}</span>
        <ChevronRight className="size-3.5 shrink-0 text-fg-subtle transition-transform group-open:rotate-90" />
      </summary>
      <p className="px-4 pb-4 pl-11 text-fg-muted">{text}</p>
    </details>
  );
}
