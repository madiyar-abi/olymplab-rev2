import Link from "next/link";
import { MessageSquare } from "lucide-react";

// Иконка-ссылка на страницу задачи с обсуждением.
export function DiscussLink({ id, title }: { id: string; title: string }) {
  return (
    <Link
      href={`/problems/${id}`}
      aria-label={`Обсуждение: ${title}`}
      title="Страница задачи и обсуждение"
      className="grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-surface-hover hover:text-fg"
    >
      <MessageSquare className="size-3.5" />
    </Link>
  );
}
