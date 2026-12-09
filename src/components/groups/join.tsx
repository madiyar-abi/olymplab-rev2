"use client";

import { use, useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { useRouter } from "@/components/i18n";
import { Loader2 } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/user-menu";
import { Card } from "@/components/ui";

type Found = { id: number; name: string; owner: string; joined: boolean };

// Вступление по ссылке-приглашению. До вступления видно только название группы и тренера.
export function JoinGroup({ params }: { params: Promise<{ code: string }> }) {
  const t = useT();
  const { code } = use(params);
  const { viewer, ready, canSignIn } = useAuth();
  const router = useRouter();
  const [found, setFound] = useState<{ for: string; group: Found | null } | null>(null);
  const [state, setState] = useState<"idle" | "joining" | "error">("idle");

  useEffect(() => {
    if (!viewer) return;
    supabaseBrowser()
      .rpc("group_by_code", { code })
      .then(({ data }) => setFound({ for: code, group: data?.[0] ?? null }));
  }, [viewer, code]);

  async function join() {
    setState("joining");
    const { data, error } = await supabaseBrowser().rpc("join_group", { code });
    if (error) return setState("error");
    router.push(`/groups/${data}`);
  }

  if (!ready) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (!viewer)
    return (
      <Card className="flex max-w-lg flex-col items-start gap-3 p-6">
        <p>{t("Вас пригласили в группу на olymplab. Войдите, чтобы вступить.")}</p>
        {canSignIn && <SignInButton />}
      </Card>
    );
  if (!found || found.for !== code) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (!found.group)
    return (
      <p className="text-fg-muted">
        {t("Приглашение не найдено. Возможно, тренер сменил ссылку: попросите новую.")}{" "}
        <Link href="/groups" className="text-fg underline underline-offset-2">
          {t("Мои группы")}
        </Link>
      </p>
    );

  const g = found.group;
  return (
    <Card className="flex max-w-lg flex-col items-start gap-3 p-6">
      <h2 className="text-lg font-medium">{g.name}</h2>
      <p className="text-fg-muted">{t("Тренер:")} {g.owner}</p>
      {g.joined ? (
        <Link href={`/groups/${g.id}`} className="text-fg underline underline-offset-2">
          {t("Вы уже в группе, открыть")}
        </Link>
      ) : (
        <>
          <p className="text-fg-muted">
            {t("Тренер увидит ваши ники Codeforces и AtCoder и задачи, решённые по ним или отмеченные вручную (из вашего аккаунта). Выйти из группы можно в любой момент.")}
          </p>
          <button
            type="button"
            onClick={join}
            disabled={state === "joining"}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-4 font-medium text-accent-fg transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {state === "joining" && <Loader2 className="size-4 animate-spin" />}
            {t("Вступить в группу")}
          </button>
          {state === "error" && <p className="text-rose-500">{t("Не удалось вступить. Попробуйте ещё раз.")}</p>}
        </>
      )}
    </Card>
  );
}
