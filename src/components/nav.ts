import { BarChart3, LayoutGrid, ListChecks, Route, Trophy, Globe, MessagesSquare, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const navItems: NavItem[] = [
  { href: "/", label: "Обзор", icon: LayoutGrid },
  { href: "/paths", label: "Темы", icon: Route },
  { href: "/problems", label: "Задачи", icon: ListChecks },
  { href: "/olympiads", label: "Олимпиады", icon: Trophy },
  { href: "/platforms", label: "Платформы", icon: Globe },
  { href: "/discuss", label: "Обсуждения", icon: MessagesSquare },
  { href: "/stats", label: "Статистика", icon: BarChart3 },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
