"use client";

import { useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { useRouter } from "@/components/i18n";
import { Loader2, Users } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/user-menu";
import { Card } from "@/components/ui";

type Group = { id: number; name: string; owner_id: string; group_members: { count: number }[]; owner: { username: string } | null };

// Мои группы: где я тренер и где ученик. Создать группу может любой вошедший.
export function GroupsList() {
  const t = useT();
  const { viewer, ready, canSignIn } = useAuth();
  const router = useRouter();
  const [groups, setGroups] = useState<{ for: string; list: Group[] } | null>(null);
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!viewer) return;
    supabaseBrowser()
      .from("groups")
      .select("id, name, owner_id, group_members(count), owner:profiles(username)")
      .order("created_at", { ascending: false })
      .then(({ data }) => setGroups({ for: viewer.id, list: (data ?? []) as unknown as Group[] }));
  }, [viewer]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setState("saving");
    const { data, error } = await supabaseBrowser().from("groups").insert({ name: name.trim() }).select("id").single();
    if (error) {
      setMessage(error.message.includes("too_many_groups") ? t("Не больше 20 групп.") : t("Не удалось создать группу. Попробуйте ещё раз."));
      return setState("error");
    }
    router.push(`/groups/${data.id}`);
  }

  if (!ready) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (!viewer)
    return (
      <Card className="flex flex-col items-center gap-3 p-10 text-center">
        <Users className="size-6 text-fg-subtle" strokeWidth={1.5} />
        <p className="max-w-md text-fg-muted">
          {t("Тренер создаёт группу и отправляет ученикам ссылку. Ученики вступают, тренер задаёт темы и задачи и видит, кто что решил.")}
        </p>
        {canSignIn && <SignInButton />}
      </Card>
    );

  const list = groups?.for === viewer.id ? groups.list : null;
  const own = list?.filter((g) => g.owner_id === viewer.id) ?? [];
  const joined = list?.filter((g) => g.owner_id !== viewer.id) ?? [];

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={create} className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-60 flex-1 flex-col gap-1.5 sm:max-w-sm">
          <span className="text-xs text-fg-subtle">{t("Новая группа")}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 80))}
            placeholder={t("10 класс, подготовка к области")}
            className="h-9 rounded-md border border-border bg-bg px-3 text-fg placeholder:text-fg-subtle focus-visible:border-border-strong focus-visible:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={!name.trim() || state === "saving"}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-4 font-medium text-accent-fg transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {state === "saving" && <Loader2 className="size-4 animate-spin" />}
          {t("Создать группу")}
        </button>
        {state === "error" && <p className="w-full text-rose-500">{message}</p>}
      </form>

      {!list ? (
        <Loader2 className="size-4 animate-spin text-fg-subtle" />
      ) : (
        <>
          <Section title={t("Я тренер")} empty={t("Вы пока не создали ни одной группы.")} groups={own} />
          <Section title={t("Я ученик")} empty={t("Чтобы вступить в группу, откройте ссылку-приглашение от тренера.")} groups={joined} />
        </>
      )}
    </div>
  );
}

function Section({ title, empty, groups }: { title: string; empty: string; groups: Group[] }) {
  const t = useT();
  return (
    <section>
      <h2 className="mb-3 font-medium">{title}</h2>
      {groups.length === 0 ? (
        <p className="text-fg-muted">{empty}</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {groups.map((g) => (
            <li key={g.id}>
              <Link
                href={`/groups/${g.id}`}
                className="flex items-baseline justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong hover:bg-surface-hover"
              >
                <span className="truncate font-medium">{g.name}</span>
                <span className="shrink-0 text-xs text-fg-subtle">
                  {t.plural(g.group_members[0]?.count ?? 0, ["ученик", "ученика", "учеников"])}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
