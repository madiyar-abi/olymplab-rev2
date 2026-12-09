"use client";

import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { mergeProgressData, parseProgressFile, toProgressFile, type ProgressSnapshot } from "@/lib/progress-file";
import { parseJson } from "@/lib/local-store";
import type { HistoryItem } from "@/lib/practice";
import { localToday } from "@/lib/activity";
import { historyStore } from "@/components/practice/history-store";
import { bookmarksStore, parseBookmarks } from "./bookmarks";
import { lecturesStore, parseLectures } from "./lecture-read";
import * as store from "./store";
import { useT } from "@/components/i18n";

function snapshot(): ProgressSnapshot {
  return {
    ...store.getHandles(),
    manual: store.getManual(),
    bookmarks: parseBookmarks(bookmarksStore.get()),
    lecturesRead: parseLectures(lecturesStore.get()),
    practiceHistory: parseJson<HistoryItem[]>(historyStore.get(), []),
  };
}

// Скачать прогресс файлом и загрузить его в другом браузере (без входа в аккаунт).
export function ProgressFile() {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  function download() {
    const url = URL.createObjectURL(new Blob([toProgressFile(snapshot())], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `olymplab-progress-${localToday()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function upload(file: File) {
    try {
      const incoming = parseProgressFile(await file.text());
      const before = snapshot();
      const merged = mergeProgressData(before, incoming);
      store.setHandles({ cf: merged.cf, at: merged.at });
      store.setManual(merged.manual);
      bookmarksStore.set(JSON.stringify(merged.bookmarks));
      lecturesStore.set(JSON.stringify(merged.lecturesRead));
      historyStore.set(JSON.stringify(merged.practiceHistory));
      const added = merged.manual.length - before.manual.length + merged.bookmarks.length - before.bookmarks.length;
      setStatus({ ok: true, text: added ? t("Загружено, новых отметок: {0}", added) : t("Загружено, новых отметок нет") });
    } catch (e) {
      setStatus({ ok: false, text: e instanceof Error ? t(e.message) : t("Не удалось прочитать файл") });
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-muted">
      <span>{t("Файл прогресса:")}</span>
      <button type="button" onClick={download} className="inline-flex items-center gap-1 hover:text-fg">
        <Download className="size-3" /> {t("Скачать")}
      </button>
      <button type="button" onClick={() => input.current?.click()} className="inline-flex items-center gap-1 hover:text-fg">
        <Upload className="size-3" /> {t("Загрузить")}
      </button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
      {status && (
        <span role="status" className={`basis-full ${status.ok ? "text-fg-muted" : "text-rose-500"}`}>
          {status.text}
        </span>
      )}
    </div>
  );
}
