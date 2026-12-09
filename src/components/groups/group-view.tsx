"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import { Link, SourceText, useT } from "@/components/i18n";
import { useRouter } from "@/components/i18n";
import { Check, Copy, Loader2, X } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { doneCount, solvedChecker, taskProgress, type GroupTask, type TaskInfo } from "@/lib/groups";
import { useAuth } from "@/components/auth/auth-provider";
import { useProgress } from "@/components/progress/provider";
import { SolvedMark } from "@/components/progress/solved-mark";
import { Avatar } from "@/components/discuss/avatar";
import { Card } from "@/components/ui";
import { pickLang } from "@/lib/i18n-data";

export type PathLite = { slug: string; title: string; urls: string[] };
type Group = { id: number; name: string; owner_id: string; invite_code: string; owner: { username: string } | null };
type Member = { user_id: string; profile: { username: string; avatar_url: string | null } | null };
type MemberSolved = { cf: string; at: string; isSolved: (url: string) => boolean };

const button = "rounded-md border border-border px-2.5 py-1 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg";

// Группа: тренер видит задания, ссылку-приглашение и таблицу прогресса учеников; ученик — задания и свой прогресс.
export function GroupView({ params, paths }: { params: Promise<{ id: string }>; paths: PathLite[] }) {
  const tr = useT();
  const id = Number(use(params).id);
  const { viewer, ready } = useAuth();
  const [group, setGroup] = useState<{ for: number; data: Group | null } | null>(null);
  const [tasks, setTasks] = useState<GroupTask[]>([]);
  const [problems, setProblems] = useState<Record<string, { title: string; url: string }>>({});

  const loadTasks = useCallback(async () => {
    const sb = supabaseBrowser();
    const { data } = await sb.from("group_tasks").select("id, kind, ref").eq("group_id", id).order("created_at");
    const list = (data ?? []) as GroupTask[];
    setTasks(list);
    const ids = list.filter((t) => t.kind === "problem").map((t) => t.ref);
    if (ids.length) {
      const { data: ps } = await sb.from("problems").select("id, title, title_en, url").in("id", ids);
      setProblems(Object.fromEntries((ps ?? []).map((p) => [p.id, { title: pickLang(tr.lang, p.title, p.title_en), url: p.url }])));
    }
  }, [id, tr.lang]);

  useEffect(() => {
    if (!viewer || !Number.isFinite(id)) return;
    supabaseBrowser()
      .from("groups")
      .select("id, name, owner_id, invite_code, owner:profiles(username)")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => setGroup({ for: id, data: data as unknown as Group | null }));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- загрузка заданий при открытии
    void loadTasks();
  }, [viewer, id, loadTasks]);

  const info = useMemo(() => {
    const m = new Map<string, TaskInfo>();
    for (const t of tasks) {
      if (t.kind === "path") {
        const p = paths.find((x) => x.slug === t.ref);
        if (p) m.set(`path:${t.ref}`, { title: p.title, urls: p.urls, href: `/paths/${p.slug}` });
      } else if (problems[t.ref]) m.set(`problem:${t.ref}`, { title: problems[t.ref].title, urls: [problems[t.ref].url], href: `/problems/${t.ref}` });
    }
    return m;
  }, [tasks, paths, problems]);

  if (!ready || (viewer && (!group || group.for !== id))) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (!viewer || !group?.data)
    return (
      <p className="text-fg-muted">
        {tr("Группа не найдена или вы в ней не состоите.")}{" "}
        <Link href="/groups" className="text-fg underline underline-offset-2">
          {tr("Мои группы")}
        </Link>
      </p>
    );

  const g = group.data;
  const coach = g.owner_id === viewer.id;
  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href="/groups" className="text-fg-muted hover:text-fg">
          {tr("Мои группы")}
        </Link>
        <h1 className="mt-2 text-2xl font-medium tracking-tight">{g.name}</h1>
        <p className="mt-1 text-fg-muted">{coach ? tr("Вы тренер этой группы.") : tr("Тренер: {0}", g.owner?.username ?? "?")}</p>
      </div>
      {coach ? (
        <Coach group={g} tasks={tasks} info={info} paths={paths} onTasksChanged={loadTasks} onGroupChanged={(patch) => setGroup({ for: id, data: { ...g, ...patch } })} />
      ) : (
        <Student group={g} tasks={tasks} info={info} />
      )}
    </div>
  );
}

function TaskTitle({ t, info }: { t: GroupTask; info: Map<string, TaskInfo> }) {
  const tr = useT();
  const i = info.get(`${t.kind}:${t.ref}`);
  if (!i) return <span className="text-fg-subtle">{t.ref}</span>;
  return (
    <Link href={i.href} className="hover:underline">
      {t.kind === "path" ? tr("Тема «{0}»", i.title) : i.title}
    </Link>
  );
}

function Student({ group, tasks, info }: { group: Group; tasks: GroupTask[]; info: Map<string, TaskInfo> }) {
  const tr = useT();
  const { isSolved } = useProgress();
  const router = useRouter();
  const { viewer } = useAuth();
  const [leaving, setLeaving] = useState(false);

  async function leave() {
    await supabaseBrowser().from("group_members").delete().eq("group_id", group.id).eq("user_id", viewer!.id);
    router.push("/groups");
  }

  return (
    <>
      <section>
        <h2 className="mb-3 font-medium">{tr("Задания")}</h2>
        {tasks.length === 0 ? (
          <p className="text-fg-muted">{tr("Тренер пока ничего не задал.")}</p>
        ) : (
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {tasks.map((t) => {
              const i = info.get(`${t.kind}:${t.ref}`);
              const p = taskProgress(i, isSolved);
              return (
                <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                  {t.kind === "problem" && i ? <SolvedMark url={i.urls[0]} title={i.title} /> : <span className="w-[18px]" />}
                  <span className="min-w-0 flex-1 truncate">
                    <TaskTitle t={t} info={info} />
                  </span>
                  {t.kind === "path" && (
                    <span className={`font-mono text-xs ${p.done ? "text-emerald-500" : "text-fg-muted"}`}>
                      {p.solved}/{p.total}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-2 text-xs text-fg-subtle">
          {tr("Тренер видит решённое по никам из «Моего прогресса» и ручные отметки, когда вы вошли в аккаунт.")}
        </p>
      </section>
      <div>
        {leaving ? (
          <span className="flex items-center gap-3">
            <button type="button" onClick={leave} className="text-rose-500 hover:underline">
              {tr("Выйти из группы")}
            </button>
            <button type="button" onClick={() => setLeaving(false)} className="text-fg-muted hover:text-fg">
              {tr("Отмена")}
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setLeaving(true)} className="text-fg-muted hover:text-fg">
            {tr("Выйти из группы")}
          </button>
        )}
      </div>
    </>
  );
}

function Coach({
  group,
  tasks,
  info,
  paths,
  onTasksChanged,
  onGroupChanged,
}: {
  group: Group;
  tasks: GroupTask[];
  info: Map<string, TaskInfo>;
  paths: PathLite[];
  onTasksChanged: () => void;
  onGroupChanged: (patch: Partial<Group>) => void;
}) {
  const tr = useT();
  const router = useRouter();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [solved, setSolved] = useState<Record<string, MemberSolved>>({});
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/groups/join/${group.invite_code}`;

  const loadMembers = useCallback(async () => {
    const sb = supabaseBrowser();
    const { data } = await sb.from("group_members").select("user_id, profile:profiles(username, avatar_url)").eq("group_id", group.id).order("joined_at");
    const list = (data ?? []) as unknown as Member[];
    setMembers(list);
    if (!list.length) return;
    const { data: progress } = await sb.from("user_progress").select("user_id, cf, at, manual").in("user_id", list.map((m) => m.user_id));
    // Решённые по никам — через /api/solved (кэшируется по нику), по четыре участника за раз.
    const rows = progress ?? [];
    for (let i = 0; i < rows.length; i += 4) {
      const batch = await Promise.all(
        rows.slice(i, i + 4).map(async (r) => {
          let keys: string[] = [];
          if (r.cf || r.at) {
            const res = await fetch(`/api/solved?${new URLSearchParams({ cf: r.cf, at: r.at })}`).catch(() => null);
            keys = res ? ((await res.json()) as { keys: string[] }).keys : [];
          }
          return [r.user_id, { cf: r.cf, at: r.at, isSolved: solvedChecker(keys, r.manual) }] as const;
        }),
      );
      setSolved((s) => ({ ...s, ...Object.fromEntries(batch) }));
    }
  }, [group.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- загрузка участников при открытии
    void loadMembers();
  }, [loadMembers]);

  const sb = supabaseBrowser();
  async function addTask(kind: "path" | "problem", ref: string) {
    await sb.from("group_tasks").insert({ group_id: group.id, kind, ref });
    onTasksChanged();
  }
  async function removeTask(taskId: number) {
    await sb.from("group_tasks").delete().eq("id", taskId);
    onTasksChanged();
  }
  async function newLink() {
    const code = crypto.randomUUID().replace(/-/g, "");
    const { error } = await sb.from("groups").update({ invite_code: code }).eq("id", group.id);
    if (!error) onGroupChanged({ invite_code: code });
  }
  async function removeMember(userId: string) {
    await sb.from("group_members").delete().eq("group_id", group.id).eq("user_id", userId);
    void loadMembers();
  }
  async function deleteGroup() {
    await sb.from("groups").delete().eq("id", group.id);
    router.push("/groups");
  }

  return (
    <>
      <section>
        <h2 className="mb-2 font-medium">{tr("Приглашение")}</h2>
        <p className="mb-3 text-fg-muted">{tr("Отправьте ссылку ученикам. Вступив, они разрешают вам видеть свои ники и решённые задачи.")}</p>
        <div className="flex flex-wrap items-center gap-2">
          <code className="min-w-0 max-w-full truncate rounded-md border border-border bg-bg px-2.5 py-1.5 font-mono text-xs">{link}</code>
          <button
            type="button"
            className={`${button} inline-flex items-center gap-1.5`}
            onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true))}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? tr("Скопировано") : tr("Скопировать")}
          </button>
          <button type="button" className={button} onClick={newLink} title={tr("Старая ссылка перестанет работать")}>
            {tr("Новая ссылка")}
          </button>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-medium">{tr("Задания")}</h2>
        {tasks.length > 0 && (
          <ul className="mb-3 divide-y divide-border rounded-lg border border-border bg-surface">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="min-w-0 truncate">
                  <TaskTitle t={t} info={info} />
                </span>
                <button type="button" onClick={() => removeTask(t.id)} aria-label={tr("Убрать задание")} className="text-fg-subtle hover:text-fg">
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <AddTask paths={paths} tasks={tasks} onAdd={addTask} />
      </section>

      <section>
        <h2 className="mb-3 font-medium">
          {tr("Ученики")} {members && members.length > 0 && <span className="text-fg-subtle">{members.length}</span>}
        </h2>
        {!members ? (
          <Loader2 className="size-4 animate-spin text-fg-subtle" />
        ) : members.length === 0 ? (
          <p className="text-fg-muted">{tr("Пока никто не вступил.")}</p>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-border bg-bg-alt text-xs text-fg-muted">
                <tr>
                  <th className="px-4 py-2.5 font-normal">{tr("Ученик")}</th>
                  {tasks.map((t) => (
                    <th key={t.id} className="max-w-32 truncate px-3 py-2.5 font-normal" title={info.get(`${t.kind}:${t.ref}`)?.title}>
                      {info.get(`${t.kind}:${t.ref}`)?.title ?? t.ref}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 font-normal">{tr("Выполнено")}</th>
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {members.map((m) => (
                  <MemberRow key={m.user_id} m={m} s={solved[m.user_id]} tasks={tasks} info={info} onRemove={() => removeMember(m.user_id)} />
                ))}
              </tbody>
            </table>
          </Card>
        )}
        <p className="mt-2 text-xs text-fg-subtle">
          {tr("Считается по никам Codeforces и AtCoder из «Моего прогресса» ученика и его ручным отметкам. Задачи CSES и олимпиад ученик отмечает сам.")}
        </p>
      </section>

      <div>
        {confirmDelete ? (
          <span className="flex items-center gap-3">
            <button type="button" onClick={deleteGroup} className="text-rose-500 hover:underline">
              {tr("Удалить группу навсегда")}
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className="text-fg-muted hover:text-fg">
              {tr("Отмена")}
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} className="text-fg-muted hover:text-fg">
            {tr("Удалить группу")}
          </button>
        )}
      </div>
    </>
  );
}

function MemberRow({ m, s, tasks, info, onRemove }: { m: Member; s?: MemberSolved; tasks: GroupTask[]; info: Map<string, TaskInfo>; onRemove: () => void }) {
  const tr = useT();
  const [confirm, setConfirm] = useState(false);
  const name = m.profile?.username ?? "?";
  const progress = tasks.map((t) => (s ? taskProgress(info.get(`${t.kind}:${t.ref}`), s.isSolved) : null));
  return (
    <tr>
      <td className="px-4 py-2.5">
        <Link href={`/u/${encodeURIComponent(name)}`} className="flex items-center gap-2 hover:underline">
          <Avatar name={name} url={m.profile?.avatar_url ?? null} size={22} />
          {name}
        </Link>
        {s && !s.cf && !s.at && <span className="text-xs text-fg-subtle">{tr("ники не указаны")}</span>}
      </td>
      {progress.map((p, i) => (
        <td key={tasks[i].id} className="px-3 py-2.5 font-mono text-xs">
          {!p ? (
            <span className="text-fg-subtle">…</span>
          ) : tasks[i].kind === "problem" ? (
            p.done ? <Check className="size-4 text-emerald-500" aria-label={tr("решено")} /> : <span className="text-fg-subtle">—</span>
          ) : (
            <span className={p.done ? "text-emerald-500" : "text-fg-muted"}>
              {p.solved}/{p.total}
            </span>
          )}
        </td>
      ))}
      <td className="px-3 py-2.5 font-mono text-xs">{progress.every(Boolean) ? `${doneCount(progress as NonNullable<(typeof progress)[number]>[])}/${tasks.length}` : "…"}</td>
      <td className="px-3 py-2.5 text-right text-xs">
        {confirm ? (
          <span className="flex justify-end gap-2">
            <button type="button" onClick={onRemove} className="text-rose-500 hover:underline">
              {tr("Исключить")}
            </button>
            <button type="button" onClick={() => setConfirm(false)} className="text-fg-muted hover:text-fg">
              {tr("Отмена")}
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirm(true)} aria-label={tr("Исключить {0}", name)} className="text-fg-subtle hover:text-fg">
            <X className="size-4" />
          </button>
        )}
      </td>
    </tr>
  );
}

// Добавить задание: тема из списка или задача поиском по названию.
function AddTask({ paths, tasks, onAdd }: { paths: PathLite[]; tasks: GroupTask[]; onAdd: (kind: "path" | "problem", ref: string) => void }) {
  const tr = useT();
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string; list: { id: string; title: string; title_en: string; source: string | null }[] }>({ q: "", list: [] });
  const has = (kind: string, ref: string) => tasks.some((t) => t.kind === kind && t.ref === ref);

  useEffect(() => {
    const term = q.trim().replace(/[%,()]/g, "");
    if (term.length < 2) return;
    const t = setTimeout(() => {
      supabaseBrowser()
        .from("problems")
        .select("id, title, title_en, source")
        .or(`title.ilike.%${term}%,title_en.ilike.%${term}%`)
        .limit(8)
        .then(({ data }) => setFound({ q: term, list: data ?? [] }));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const term = q.trim().replace(/[%,()]/g, "");
  const list = term.length >= 2 && found.q === term ? found.list : [];
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <select
        value=""
        onChange={(e) => e.target.value && onAdd("path", e.target.value)}
        aria-label={tr("Добавить тему")}
        className="h-9 rounded-md border border-border bg-bg px-2"
      >
        <option value="">{tr("Добавить тему…")}</option>
        {paths.map((p) => (
          <option key={p.slug} value={p.slug} disabled={has("path", p.slug)}>
            {p.title}
          </option>
        ))}
      </select>
      <div className="relative flex-1 sm:max-w-sm">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={tr("Добавить задачу: начните вводить название")}
          aria-label={tr("Добавить задачу")}
          className="h-9 w-full rounded-md border border-border bg-bg px-3 text-fg placeholder:text-fg-subtle focus-visible:border-border-strong focus-visible:outline-none"
        />
        {list.length > 0 && (
          <ul className="absolute inset-x-0 top-10 z-10 rounded-md border border-border bg-surface p-1 shadow-xl">
            {list.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={has("problem", p.id)}
                  onClick={() => {
                    onAdd("problem", p.id);
                    setQ("");
                  }}
                  className="flex w-full flex-col rounded px-2.5 py-1.5 text-left hover:bg-surface-hover disabled:opacity-50"
                >
                  <span className="truncate">{pickLang(tr.lang, p.title, p.title_en)}</span>
                  {p.source && <span className="text-xs text-fg-subtle"><SourceText source={p.source} /></span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
