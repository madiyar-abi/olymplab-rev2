import { parseInline, type Block } from "@/lib/markdown";

function Inline({ text }: { text: string }) {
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
    ) : n.t === "link" ? (
      <a key={i} href={n.href} target="_blank" rel="noreferrer" className="text-fg underline underline-offset-2 hover:text-accent">
        {n.v}
      </a>
    ) : (
      n.v
    ),
  );
}

// Текст лекции. Заголовок h1 рисует страница, поэтому здесь он пропускается.
export function Markdown({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-[15px] leading-[1.7] text-fg-muted">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h1":
            return null;
          case "h2":
            return (
              <h2 key={i} className="mb-3 mt-10 text-lg font-semibold tracking-tight text-fg first:mt-0">
                <Inline text={b.text} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="mb-2 mt-6 font-semibold text-fg">
                <Inline text={b.text} />
              </h3>
            );
          case "p":
            return (
              <p key={i} className="my-3">
                <Inline text={b.text} />
              </p>
            );
          case "ul":
          case "ol": {
            const List = b.type;
            return (
              <List key={i} className={`my-3 flex flex-col gap-1.5 pl-5 ${b.type === "ul" ? "list-disc" : "list-decimal"} marker:text-fg-subtle`}>
                {b.items.map((it, j) => (
                  <li key={j} className="pl-1">
                    <Inline text={it} />
                  </li>
                ))}
              </List>
            );
          }
          case "code":
            return (
              <pre key={i} className="my-4 overflow-x-auto rounded-lg border border-border bg-bg-alt p-4 font-mono text-[13px] leading-relaxed text-fg">
                <code>{b.text}</code>
              </pre>
            );
        }
      })}
    </div>
  );
}
