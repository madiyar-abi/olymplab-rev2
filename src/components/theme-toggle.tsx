"use client";

import { Moon, Sun } from "lucide-react";
import { useT } from "@/components/i18n";

export function ThemeToggle() {
  const t = useT();
  function apply() {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }

  function toggle() {
    // Плавное перетекание темы, где браузер умеет View Transitions.
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
  }

  // Иконка переключается через CSS, без состояния, поэтому нет рассинхрона при гидрации.
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("Сменить тему")}
      className="grid size-8 place-items-center rounded-full border border-border text-fg-muted transition-all hover:bg-surface-hover hover:text-fg active:scale-90"
    >
      <Sun className="hidden size-4 transition-transform duration-500 hover:rotate-90 dark:block" />
      <Moon className="size-4 transition-transform duration-500 hover:-rotate-12 dark:hidden" />
    </button>
  );
}
