"use client";

import { Check } from "lucide-react";
import { useProgress } from "./provider";
import { showUndo } from "./undo-toast";

// Кружок у задачи: зелёная галочка, если решена (по нику или вручную). Клик — ручная отметка с плашкой «Отменить».
export function SolvedMark({ url, title = "" }: { url: string; title?: string }) {
  const { isSolved, isManual, toggleManual } = useProgress();
  const solved = isSolved(url);
  const synced = solved && !isManual(url);

  return (
    <button
      type="button"
      onClick={() => {
        if (synced) return;
        toggleManual(url);
        showUndo(url, title, !solved);
      }}
      aria-pressed={solved}
      aria-label={synced ? "Решено (по нику)" : solved ? "Снять отметку" : "Отметить решённой"}
      title={synced ? "Решено — подтянуто по нику" : solved ? "Отмечено вручную. Нажмите, чтобы снять" : "Отметить решённой"}
      className={`grid size-[18px] shrink-0 place-items-center rounded-full border transition-all duration-200 ${
        solved
          ? "scale-100 border-emerald-500 bg-emerald-500 text-white"
          : "border-border-strong text-transparent hover:border-emerald-500/70 hover:text-emerald-500/70"
      } ${synced ? "cursor-default" : "active:scale-90"}`}
    >
      <Check className="size-3" strokeWidth={3} />
    </button>
  );
}
