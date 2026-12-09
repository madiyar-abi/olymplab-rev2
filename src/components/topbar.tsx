import { LangSwitch, Link } from "@/components/i18n";
import { CommandMenu } from "./command-menu";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { ProgressButton } from "./progress/progress-button";
import { UserMenu } from "./auth/user-menu";

export function Topbar() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border bg-bg px-4">
      <Link href="/overview" className="group" aria-label="olymplab">
        <Logo />
      </Link>
      <span className="text-fg-subtle">/</span>
      <span className="rounded-full border border-border px-2 py-px font-mono text-[10px] uppercase tracking-wide text-fg-muted">
        beta
      </span>

      <div className="ml-auto flex items-center gap-2">
        <CommandMenu />
        <ProgressButton />
        <LangSwitch />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
