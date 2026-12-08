"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, navItems } from "./nav";
import { UnreadBadge } from "./discuss/unread-badge";

// Нижняя панель на телефоне вместо сайдбара.
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {navItems
          .filter((i) => !["/platforms", "/stats", "/practice"].includes(i.href))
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
                  <span className="relative">
                    <Icon className={`size-5 transition-transform ${active ? "scale-110" : ""}`} strokeWidth={1.75} />
                    {href === "/discuss" && <UnreadBadge />}
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
