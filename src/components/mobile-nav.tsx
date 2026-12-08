"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, navItems } from "./nav";

// Нижняя панель на телефоне вместо сайдбара. «Обсуждения» пока не показываем — раздел пустой.
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {navItems
          .filter((i) => i.href !== "/platforms" && i.href !== "/stats")
          .map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 py-2 text-[11px] transition-colors ${
                    active ? "text-fg" : "text-fg-subtle"
                  }`}
                >
                  <Icon className={`size-5 transition-transform ${active ? "scale-110" : ""}`} strokeWidth={1.75} />
                  {label}
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
