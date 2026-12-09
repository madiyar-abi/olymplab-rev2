import { ArrowUpRight } from "lucide-react";
import type { Difficulty, Problem } from "@/lib/data";
import { difficultyLabel } from "@/lib/data";
import { SolvedMark } from "./progress/solved-mark";
import { DiscussLink } from "./discuss/discuss-link";

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-medium tracking-tight">{title}</h1>
      {description && <p className="mt-1 text-fg-muted">{description}</p>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-border bg-surface ${className}`}>{children}</div>
  );
}

export function ExternalLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`group inline-flex items-center gap-1 ${className}`}
    >
      {children}
      <ArrowUpRight className="size-3.5 shrink-0 text-fg-subtle transition-[color,transform] duration-200 group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-fg" />
    </a>
  );
}

const diffDot: Record<Difficulty, string> = {
  easy: "bg-emerald-500",
  medium: "bg-amber-500",
  hard: "bg-rose-500",
};

export function DifficultyBadge({ value }: { value: Difficulty }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-fg-muted">
      <span className={`size-1.5 rounded-full ${diffDot[value]}`} />
      {difficultyLabel[value]}
    </span>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded border border-border px-1.5 py-px font-mono text-[11px] text-fg-muted">
      {children}
    </span>
  );
}

export function ProblemCard({ problem: p }: { problem: Problem }) {
  return (
    <Card className="flex flex-col gap-3 p-4 transition-colors duration-200 hover:border-border-strong">
      <div className="flex items-start justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2.5">
          <SolvedMark url={p.url} title={p.title} />
          <ExternalLink href={p.url} className="font-medium">
            {p.title}
          </ExternalLink>
        </span>
        <span className="shrink-0 text-xs text-fg-subtle">{p.platform.name}</span>
      </div>
      {p.source && <p className="-mt-1.5 text-xs text-fg-subtle">{p.source}</p>}
      <div className="mt-auto flex items-end gap-2">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <DifficultyBadge value={p.difficulty} />
          {p.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
        <DiscussLink id={p.id} title={p.title} />
      </div>
    </Card>
  );
}
