import Link from "next/link";
import { Search } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export function Topbar() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border bg-bg px-4">
      <Link href="/" className="flex items-center gap-2 font-medium">
        <span className="grid size-6 place-items-center rounded-md bg-accent font-mono text-xs font-bold text-accent-fg">
          O
        </span>
        OlympLab
      </Link>
      <span className="text-fg-subtle">/</span>
      <span className="rounded-full border border-border px-2 py-px font-mono text-[10px] uppercase tracking-wide text-fg-muted">
        beta
      </span>

      <div className="ml-auto flex items-center gap-2">
        {/* Поиск пока заглушка */}
        <button
          type="button"
          className="hidden h-8 w-56 items-center gap-2 rounded-full border border-border px-3 text-fg-subtle transition-colors hover:border-border-strong sm:flex"
        >
          <Search className="size-3.5" />
          <span>Поиск...</span>
          <kbd className="ml-auto font-mono text-[11px]">⌘K</kbd>
        </button>
        <ThemeToggle />
        <button
          type="button"
          className="h-8 rounded-md border border-border px-3 text-fg transition-colors hover:bg-surface-hover"
        >
          Войти
        </button>
      </div>
    </header>
  );
}
