"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useT } from "@/components/i18n";

export type ReportTarget = { comment_id: number } | { post_id: number };

const reasons = [
  ["spam", "Спам или реклама"],
  ["abuse", "Оскорбления"],
  ["offtopic", "Не по теме"],
  ["other", "Другое"],
] as const;

// Жалоба модератору. Видят её только админы, автору ничего не приходит.
export function ReportForm({ target, onClose }: { target: ReportTarget; onClose: () => void }) {
  const t = useT();
  const [reason, setReason] = useState<(typeof reasons)[number][0]>("spam");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await supabaseBrowser()
      .from("reports")
      .insert({ ...target, reason, note: note.trim() });
    if (!error || error.code === "23505") return setState("sent"); // уже жаловались — тоже «отправлено»
    setMessage(error.message.includes("banned") ? t("Ваш аккаунт заблокирован модератором.") : t("Не удалось отправить. Попробуйте ещё раз."));
    setState("error");
  }

  if (state === "sent")
    return (
      <p className="mt-2 text-xs text-fg-muted">
        {t("Жалоба отправлена модератору.")}{" "}
        <button type="button" onClick={onClose} className="text-fg underline underline-offset-2">
          {t("Закрыть")}
        </button>
      </p>
    );

  return (
    <form onSubmit={send} className="mt-2 flex flex-col gap-2 rounded-md border border-border p-3 text-xs">
      <fieldset className="flex flex-wrap gap-x-4 gap-y-1.5">
        <legend className="mb-1.5 text-fg">{t("Что не так?")}</legend>
        {reasons.map(([id, label]) => (
          <label key={id} className="inline-flex items-center gap-1.5 text-fg-muted">
            <input type="radio" name="reason" checked={reason === id} onChange={() => setReason(id)} className="accent-accent" />
            {t(label)}
          </label>
        ))}
      </fieldset>
      <input
        value={note}
        onChange={(e) => setNote(e.target.value.slice(0, 300))}
        placeholder={t("Пояснение, если нужно")}
        aria-label={t("Пояснение к жалобе")}
        className="rounded-md border border-border bg-bg px-2.5 py-1.5 text-sm text-fg placeholder:text-fg-subtle focus-visible:border-border-strong focus-visible:outline-none"
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={state === "sending"}
          className="h-7 rounded-md bg-accent px-3 font-medium text-accent-fg transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {t("Отправить жалобу")}
        </button>
        <button type="button" onClick={onClose} className="text-fg-muted hover:text-fg">
          {t("Отмена")}
        </button>
        {state === "error" && <span className="text-rose-500">{message}</span>}
      </div>
    </form>
  );
}
