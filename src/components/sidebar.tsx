"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, ListChecks, Route, Trophy, Globe, MessagesSquare } from "lucide-react";

const nav = [
  { href: "/", label: "Обзор", icon: LayoutGrid },
  { href: "/paths", label: "Темы", icon: Route },
  { href: "/problems", label: "Задачи", icon: ListChecks },
  { href: "/olympiads", label: "Олимпиады", icon: Trophy },
  { href: "/platforms", label: "Платформы", icon: Globe },
  { href: "/discuss", label: "Обсуждения", icon: MessagesSquare, soon: true },
];

// Свёрнутая полоска с иконками; при наведении (или фокусе с клавиатуры)
// раскрывается поверх контента, ничего не сдвигая.
export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="relative hidden w-14 shrink-0 md:block">
      <aside className="group/side absolute inset-y-0 left-0 z-30 w-14 overflow-hidden border-r border-border bg-bg-alt transition-[width,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:w-56 hover:shadow-2xl hover:shadow-black/30 focus-within:w-56">
        <nav className="flex flex-col gap-0.5 p-2">
          {nav.map(({ href, label, icon: Icon, soon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                title={label}
                className={`relative flex h-9 items-center gap-3 rounded-md px-[11px] transition-colors ${
                  active
                    ? "bg-surface-hover text-fg"
                    : "text-fg-muted hover:bg-surface-hover hover:text-fg"
                }`}
              >
                {active && (
                  <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" aria-hidden />
                )}
                <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                <span className="whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/side:opacity-100 group-hover/side:delay-75 group-focus-within/side:opacity-100">
                  {label}
                </span>
                {soon && (
                  <span className="ml-auto whitespace-nowrap rounded border border-border px-1.5 py-px font-mono text-[10px] uppercase tracking-wide text-fg-subtle opacity-0 transition-opacity duration-150 group-hover/side:opacity-100 group-hover/side:delay-75 group-focus-within/side:opacity-100">
                    скоро
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>
    </div>
  );
}
