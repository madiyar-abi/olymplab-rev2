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

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 border-r border-border bg-bg-alt md:block">
      <nav className="flex flex-col gap-0.5 p-3">
        {nav.map(({ href, label, icon: Icon, soon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 transition-colors ${
                active
                  ? "bg-surface-hover text-fg"
                  : "text-fg-muted hover:bg-surface-hover hover:text-fg"
              }`}
            >
              <Icon className="size-4" strokeWidth={1.75} />
              <span>{label}</span>
              {soon && (
                <span className="ml-auto rounded border border-border px-1.5 py-px font-mono text-[10px] uppercase tracking-wide text-fg-subtle">
                  скоро
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
