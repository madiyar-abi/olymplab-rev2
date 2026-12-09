"use client";

import { Link, useLocalPath, useT } from "@/components/i18n";
import { isActive, navItems } from "./nav";
import { UnreadBadge } from "./discuss/unread-badge";

// Свёрнутая полоска с иконками; при наведении (или фокусе с клавиатуры, но не после клика)
// раскрывается поверх контента, ничего не сдвигая.
export function Sidebar() {
  const pathname = useLocalPath();
  const t = useT();

  return (
    <div className="relative hidden w-14 shrink-0 md:block">
      <aside className="group/side absolute inset-y-0 left-0 z-30 w-14 overflow-hidden border-r border-border bg-bg-alt transition-[width,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:w-56 hover:shadow-2xl hover:shadow-black/30 has-[:focus-visible]:w-56">
        <nav className="flex flex-col gap-0.5 p-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                title={t(label)}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-9 items-center gap-3 rounded-md px-[11px] transition-colors ${
                  active
                    ? "bg-surface-hover text-fg"
                    : "text-fg-muted hover:bg-surface-hover hover:text-fg"
                }`}
              >
                {active && (
                  <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" aria-hidden />
                )}
                <span className="relative shrink-0">
                  <Icon className="size-4" strokeWidth={1.75} />
                  {href === "/discuss" && <UnreadBadge />}
                </span>
                <span className="whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/side:opacity-100 group-hover/side:delay-75 group-has-[:focus-visible]/side:opacity-100">
                  {t(label)}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </div>
  );
}
