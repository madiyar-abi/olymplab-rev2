import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="page-enter grid h-full place-items-center px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <Link href="/" className="group">
          <Logo />
        </Link>
        <p className="font-mono text-6xl font-bold tracking-tight text-fg-subtle">404</p>
        <p className="text-fg-muted">Такой страницы нет. Возможно, ссылка устарела.</p>
        <Link
          href="/"
          className="h-9 rounded-md border border-border px-4 leading-9 transition-colors hover:bg-surface-hover"
        >
          На главную
        </Link>
      </div>
    </main>
  );
}
