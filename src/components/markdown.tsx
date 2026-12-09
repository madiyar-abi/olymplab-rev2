import { Link } from "@/components/i18n";
import { ChevronRight } from "lucide-react";
import { headingId, parseInline, type Block } from "@/lib/markdown";
import { highlightCpp, type Token } from "@/lib/highlight";

const tokenClass: Record<Token["k"], string> = {
  plain: "",
  kw: "text-[var(--syn-kw)]",
  type: "text-[var(--syn-type)]",
  num: "text-[var(--syn-num)]",
  str: "text-[var(--syn-str)]",
  com: "text-fg-subtle italic",
  pre: "text-[var(--syn-pre)]",
};

function Code({ lang, text }: { lang: string; text: string }) {
  if (lang !== "cpp") return text;
  return highlightCpp(text).map((t, i) =>
    t.k === "plain" ? (
      t.v
    ) : (
      <span key={i} className={tokenClass[t.k]}>
        {t.v}
      </span>
    ),
  );
}

// ugc — текст пользователя (посты блога): внешние ссылки с nofollow.
function Inline({ text, ugc = false }: { text: string; ugc?: boolean }) {
  return parseInline(text).map((n, i) =>
    n.t === "code" ? (
      <code
        key={i}
        // короткие фрагменты не разрываем, длинные переносятся с фоном на каждой строке
        className={`rounded bg-surface-hover px-1 py-0.5 font-mono text-[0.9em] [box-decoration-break:clone] ${n.v.length <= 30 ? "whitespace-nowrap" : ""}`}
      >
        {n.v}
      </code>
    ) : n.t === "bold" ? (
      <strong key={i} className="font-semibold text-fg">
        {n.v}
      </strong>
    ) : n.t === "link" && n.href.startsWith("/") ? (
      <Link key={i} href={n.href} className="text-fg underline underline-offset-2 hover:text-accent">
        {n.v}
      </Link>
    ) : n.t === "link" ? (
      <a
        key={i}
        href={n.href}
        target="_blank"
        rel={ugc ? "nofollow ugc noreferrer" : "noreferrer"}
        className="text-fg underline underline-offset-2 hover:text-accent"
      >
        {n.v}
      </a>
    ) : (
      n.v
    ),
  );
}

// Текст лекции. Заголовок h1 рисует страница, поэтому здесь он пропускается.
// В постах (ugc) заголовок страницы — название поста, а «# …» из текста показываем как h2.
export function Markdown({ blocks, ugc = false }: { blocks: Block[]; ugc?: boolean }) {
  const shown = ugc ? blocks.map((b): Block => (b.type === "h1" ? { ...b, type: "h2" } : b)) : blocks;
  return (
    <div className="text-[15px] leading-[1.7] text-fg-muted">
      {shown.map((b, i) => {
        switch (b.type) {
          case "h1":
            return null;
          case "h2":
            return (
              <h2
                key={i}
                id={headingId(b.text)}
                className="group mb-3 mt-10 scroll-mt-6 text-lg font-semibold tracking-tight text-fg first:mt-0"
              >
                <Inline ugc={ugc} text={b.text} />
                <a
                  href={`#${headingId(b.text)}`}
                  aria-label="Ссылка на раздел"
                  className="ml-2 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                >
                  #
                </a>
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="mb-2 mt-6 font-semibold text-fg">
                <Inline ugc={ugc} text={b.text} />
              </h3>
            );
          case "p":
            return (
              <p key={i} className="my-3">
                <Inline ugc={ugc} text={b.text} />
              </p>
            );
          case "ul":
          case "ol": {
            const List = b.type;
            return (
              <List
                key={i}
                className={`my-3 flex flex-col gap-1.5 pl-5 ${b.type === "ul" ? "list-disc" : "list-decimal"} marker:text-fg-subtle`}
              >
                {b.items.map((it, j) => (
                  <li key={j} className="pl-1">
                    <Inline ugc={ugc} text={it} />
                  </li>
                ))}
              </List>
            );
          }
          case "code":
            return (
              <pre
                key={i}
                tabIndex={0}
                aria-label="Код"
                className="my-4 overflow-x-auto rounded-lg border border-border bg-bg-alt p-4 font-mono text-[13px] leading-relaxed text-fg"
              >
                <code>
                  <Code lang={b.lang} text={b.text} />
                </code>
              </pre>
            );
          case "qa":
            return (
              <details key={i} className="group my-2 rounded-lg border border-border bg-bg-alt open:bg-transparent">
                <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-3 text-fg [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="mt-1 size-3.5 shrink-0 text-fg-subtle transition-transform group-open:rotate-90" />
                  <span>
                    <Inline ugc={ugc} text={b.q} />
                  </span>
                </summary>
                <p className="px-4 pb-3 pl-[42px]">
                  <Inline ugc={ugc} text={b.a} />
                </p>
              </details>
            );
        }
      })}
    </div>
  );
}

// Оглавление лекции по заголовкам h2.
export function Toc({ blocks, heading = true }: { blocks: Block[]; heading?: boolean }) {
  const items = blocks.flatMap((b) => (b.type === "h2" ? [b] : []));
  return (
    <nav aria-label="Содержание" className="text-[13px]">
      {heading && <p className="mb-2 font-medium text-fg">Содержание</p>}
      <ul className="flex flex-col gap-1.5 border-l border-border">
        {items.map((b) => (
          <li key={b.text}>
            <a
              href={`#${headingId(b.text)}`}
              className="-ml-px block border-l border-transparent pl-3 text-fg-muted transition-colors hover:border-fg-subtle hover:text-fg"
            >
              {b.text.replace(/[`*]/g, "")}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
