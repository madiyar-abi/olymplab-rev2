"use client";

import { useState } from "react";
import { parseCommentBody, type Inline } from "@/lib/comment-format";
import { useT } from "@/components/i18n";

function Spoiler({ children }: { children: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={open ? undefined : t("Показать спойлер")}
      className={`rounded px-1 transition-[filter,background-color] ${
        open ? "cursor-text bg-surface-hover" : "cursor-pointer select-none bg-surface-hover blur-[5px] hover:blur-[4px]"
      }`}
    >
      {children}
    </button>
  );
}

function InlineParts({ parts }: { parts: Inline[] }) {
  return parts.map((p, i) =>
    p.type === "code" ? (
      <code key={i} className="rounded bg-surface-hover px-1 py-px font-mono text-[0.9em]">
        {p.value}
      </code>
    ) : p.type === "spoiler" ? (
      <Spoiler key={i}>{p.value}</Spoiler>
    ) : (
      <span key={i}>{p.value}</span>
    ),
  );
}

// Текст комментария с разметкой; всё рендерится как текст, HTML из комментария не исполняется.
export function CommentBody({ body, className = "" }: { body: string; className?: string }) {
  return (
    <div className={`flex flex-col gap-2 break-words ${className}`}>
      {parseCommentBody(body).map((b, i) =>
        b.type === "code" ? (
          <pre key={i} className="overflow-x-auto rounded-md border border-border bg-bg-alt px-3 py-2 font-mono text-[13px] leading-relaxed">
            <code>{b.value}</code>
          </pre>
        ) : (
          <p key={i} className="whitespace-pre-wrap">
            <InlineParts parts={b.parts} />
          </p>
        ),
      )}
    </div>
  );
}
