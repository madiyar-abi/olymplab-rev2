// Шаблон пересоздаётся при каждом переходе, поэтому анимация появления срабатывает заново.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
