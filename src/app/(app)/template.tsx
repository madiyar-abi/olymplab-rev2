import { PageEnter } from "@/components/page-enter";

// Шаблон пересоздаётся при каждом переходе, поэтому анимация появления срабатывает заново.
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageEnter>{children}</PageEnter>;
}
