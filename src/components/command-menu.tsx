"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useT } from "@/components/i18n";
import { BookOpen, CornerDownLeft, ListChecks, Loader2, Route, Search } from "lucide-react";
import { headingId } from "@/lib/markdown";
import { navItems } from "./nav";

type Item =
  | { kind: "page"; label: string; href: string; icon: (typeof navItems)[number]["icon"] }
  | { kind: "path"; label: string; href: string }
  | { kind: "lecture"; label: string; href: string; hint?: string }
  | { kind: "problem"; label: string; href: string; external: string; hint: string };

type Results = {
  problems: { id: string; title: string; url: string; platform: string }[];
  paths: { slug: string; title: string }[];
  lectures: { slug: string; title: string; section?: string }[];
};


// Палитра ⌘K: разделы сайта, темы, лекции и задачи каталога.
export function CommandMenu() {
  const tr = useT();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Results>({ problems: [], paths: [], lectures: [] });
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);

  function open() {
    setQ("");
    setResults({ problems: [], paths: [], lectures: [] });
    setActive(0);
    dialog.current?.showModal();
    inputRef.current?.focus();
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Поиск с задержкой 200 мс; предыдущий запрос отменяется.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&lang=${tr.lang}`, { signal: ctrl.signal });
        setResults(await res.json());
        setActive(0);
      } catch {
        /* отменён или нет сети — оставляем прежние результаты */
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, tr.lang]);

  const items = useMemo<Item[]>(() => {
    const term = q.trim().toLowerCase();
    const short = term.length < 2;
    const pageItems: Item[] = navItems
      .map((p) => ({ ...p, label: tr(p.label) }))
      .filter((p) => !term || p.label.toLowerCase().includes(term))
      .map((p) => ({ kind: "page", label: p.label, href: p.href, icon: p.icon }));
    if (short) return pageItems;
    return [
      ...pageItems,
      ...results.paths.map((p): Item => ({ kind: "path", label: p.title, href: `/paths/${p.slug}` })),
      ...results.lectures.map(
        (l): Item => ({
          kind: "lecture",
          label: l.section ?? l.title,
          href: `/paths/${l.slug}/lecture${l.section ? `#${headingId(l.section)}` : ""}`,
          hint: l.section ? l.title : undefined,
        }),
      ),
      ...results.problems.map(
        (p): Item => ({ kind: "problem", label: p.title, href: `/problems/${p.id}`, external: p.url, hint: p.platform }),
      ),
    ];
  }, [q, results, tr]);

  // Enter — страница на сайте; ⌘/Ctrl+Enter у задачи — сразу на площадку.
  function choose(item: Item, external = false) {
    dialog.current?.close();
    if (item.kind === "problem" && external) window.open(item.external, "_blank", "noreferrer");
    else router.push(item.href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && items[active]) {
      e.preventDefault();
      choose(items[active], e.metaKey || e.ctrlKey);
    }
  }

  const term = q.trim();
  const heading = { page: tr("Разделы"), path: tr("Темы"), lecture: tr("Лекции"), problem: tr("Задачи") } as const;

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="flex h-8 items-center gap-2 rounded-full border border-border px-2 text-fg-subtle transition-colors hover:border-border-strong hover:text-fg sm:w-56 sm:px-3"
      >
        <Search className="size-3.5" />
        <span className="sr-only sm:not-sr-only">{tr("Поиск...")}</span>
        <kbd className="ml-auto hidden font-mono text-[11px] sm:inline">⌘K</kbd>
      </button>

      <dialog
        ref={dialog}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="mx-auto mt-[12vh] w-[min(560px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm open:animate-[enter_0.18s_ease-out] motion-reduce:open:animate-none"
      >
        <div className="flex items-center gap-2 border-b border-border px-4">
          {loading ? (
            <Loader2 className="size-4 animate-spin text-fg-subtle" />
          ) : (
            <Search className="size-4 text-fg-subtle" />
          )}
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={tr("Задача, тема, лекция или раздел…")}
            aria-label={tr("Поиск по сайту")}
            role="combobox"
            aria-expanded="true"
            aria-controls="command-list"
            aria-activedescendant={items[active] ? `cmd-${active}` : undefined}
            className="h-12 flex-1 bg-transparent outline-none placeholder:text-fg-subtle"
          />
          <kbd className="rounded border border-border px-1.5 font-mono text-[10px] text-fg-subtle">Esc</kbd>
        </div>

        <ul id="command-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {items.map((item, i) => {
            const showHeading = item.kind !== items[i - 1]?.kind;
            const Icon = item.kind === "page" ? item.icon : item.kind === "path" ? Route : item.kind === "lecture" ? BookOpen : ListChecks;
            return (
              <li key={`${item.kind}-${item.href}`} role="presentation">
                {showHeading && <p className="px-2 pb-1 pt-2 text-[11px] font-medium text-fg-subtle">{heading[item.kind]}</p>}
                <button
                  id={`cmd-${i}`}
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={(e) => choose(item, e.metaKey || e.ctrlKey)}
                  className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors ${
                    i === active ? "bg-surface-hover text-fg" : "text-fg-muted"
                  }`}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {(item.kind === "problem" || item.kind === "lecture") && item.hint && (
                    <span className="max-w-[40%] truncate text-xs text-fg-subtle">{item.hint}</span>
                  )}
                  {i === active && <CornerDownLeft className="size-3.5 text-fg-subtle" />}
                </button>
              </li>
            );
          })}
          {term.length >= 2 && !loading && items.length === 0 && (
            <li className="px-2 py-6 text-center text-fg-muted">{tr("Ничего не нашлось")}</li>
          )}
        </ul>
        {items.some((i) => i.kind === "problem") && (
          <p className="border-t border-border px-4 py-2 text-[11px] text-fg-subtle">
            <kbd className="font-mono">↵</kbd> {tr("страница задачи ·")} <kbd className="font-mono">⌘↵</kbd> {tr("сразу на площадку")}
          </p>
        )}
      </dialog>
    </>
  );
}
