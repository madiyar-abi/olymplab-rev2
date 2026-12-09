"use client";

import { useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { Flag, LogOut, NotebookPen, ShieldCheck, UserRound, Users } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { Avatar } from "@/components/discuss/avatar";
import { useAuth } from "./auth-provider";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className={className}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9z" />
    </svg>
  );
}

const providerInfo = { github: { label: "GitHub", Icon: GithubIcon }, google: { label: "Google", Icon: GoogleIcon } };
const buttonClass =
  "inline-flex h-8 items-center gap-2 rounded-md border border-border px-2.5 text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg";

// Один провайдер — сразу кнопка; два — «Войти» раскрывается на месте в «GitHub» и «Google».
export function SignInButton({ className = "" }: { className?: string }) {
  const t = useT();
  const { signIn, providers } = useAuth();
  const [choosing, setChoosing] = useState(false);
  if (providers.length === 1 || choosing)
    return (
      <span className={`inline-flex gap-2 ${className}`}>
        {providers.map((p) => {
          const { label, Icon } = providerInfo[p];
          return (
            <button key={p} type="button" onClick={() => signIn(p)} className={buttonClass}>
              <Icon className="size-4" />
              {providers.length === 1 ? t("Войти") : label}
            </button>
          );
        })}
      </span>
    );
  return (
    <button type="button" onClick={() => setChoosing(true)} className={`${buttonClass} ${className}`}>
      {t("Войти")}
    </button>
  );
}

// В шапке: «Войти» (на телефоне войти можно из обсуждения) или аватар с меню.
export function UserMenu() {
  const t = useT();
  const { viewer, ready, canSignIn, signOut } = useAuth();
  if (!ready) return null;
  if (!viewer)
    return canSignIn ? (
      <span className="hidden sm:contents">
        <SignInButton />
      </span>
    ) : null;

  return (
    <>
      <button
        type="button"
        popoverTarget="user-menu"
        aria-label={t("Аккаунт {0}", viewer.username)}
        className="rounded-full transition-opacity hover:opacity-80"
      >
        <Avatar name={viewer.username} url={viewer.avatarUrl} />
      </button>
      <div
        id="user-menu"
        popover="auto"
        className="fixed inset-auto right-4 top-12 m-0 w-52 rounded-lg border border-border bg-surface p-1 text-fg shadow-xl"
      >
        <p className="truncate px-2.5 py-2 text-xs text-fg-muted">
          {t("Вы вошли как")} <span className="text-fg">{viewer.username}</span>
        </p>
        {[
          { href: `/u/${encodeURIComponent(viewer.username)}`, label: t("Мой профиль"), Icon: UserRound },
          { href: "/groups", label: t("Мои группы"), Icon: Users },
          { href: "/blog/new", label: t("Написать пост"), Icon: NotebookPen },
          { href: "/privacy", label: t("Персональные данные"), Icon: ShieldCheck },
        ].map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => document.getElementById("user-menu")?.hidePopover()}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
          >
            <Icon className="size-4" /> {label}
          </Link>
        ))}
        <ModerationLink viewerId={viewer.id} />
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
        >
          <LogOut className="size-4" /> {t("Выйти")}
        </button>
      </div>
    </>
  );
}

// Только админам: «Модерация» с числом жалоб.
function ModerationLink({ viewerId }: { viewerId: string }) {
  const t = useT();
  const [reports, setReports] = useState<number | null>(null);
  useEffect(() => {
    const sb = supabaseBrowser();
    sb.rpc("is_admin").then(async ({ data }) => {
      if (!data) return;
      const { count } = await sb.from("reports").select("id", { count: "exact", head: true });
      setReports(count ?? 0);
    });
  }, [viewerId]);
  if (reports === null) return null;
  return (
    <Link
      href="/admin"
      onClick={() => document.getElementById("user-menu")?.hidePopover()}
      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
    >
      <Flag className="size-4" /> {t("Модерация")}
      {reports > 0 && <span className="ml-auto rounded-full bg-accent px-1.5 font-mono text-[10px] text-accent-fg">{reports}</span>}
    </Link>
  );
}

