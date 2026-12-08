"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }

  // Иконка переключается через CSS, без состояния, поэтому нет рассинхрона при гидрации.
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Сменить тему"
      className="grid size-8 place-items-center rounded-full border border-border text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </button>
  );
}
