import { BarChart3, LayoutGrid, ListChecks, Route, Timer, Trophy, Globe, MessagesSquare, NotebookPen, Users, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const navItems: NavItem[] = [
  { href: "/overview", label: "Обзор", icon: LayoutGrid },
  { href: "/paths", label: "Темы", icon: Route },
  { href: "/problems", label: "Задачи", icon: ListChecks },
  { href: "/practice", label: "Тренировка", icon: Timer },
  { href: "/groups", label: "Группы", icon: Users },
  { href: "/olympiads", label: "Олимпиады", icon: Trophy },
  { href: "/platforms", label: "Платформы", icon: Globe },
  { href: "/discuss", label: "Обсуждения", icon: MessagesSquare },
  { href: "/blog", label: "Блоги", icon: NotebookPen },
  { href: "/stats", label: "Статистика", icon: BarChart3 },
];

export function isActive(pathname: string, href: string) {
  return pathname.startsWith(href);
}
