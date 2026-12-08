// Счётчики комментариев: ссылки на странице просят свой id, запросы склеиваются в один.
import { supabaseBrowser } from "@/lib/supabase-browser";

const counts = new Map<string, number>();
const pending = new Set<string>();
const listeners = new Set<() => void>();
let scheduled = false;

async function flush() {
  scheduled = false;
  const ids = [...pending];
  pending.clear();
  const { data } = await supabaseBrowser().from("comment_counts").select("problem_id, n").in("problem_id", ids);
  ids.forEach((id) => counts.set(id, 0));
  data?.forEach((r) => r.problem_id && counts.set(r.problem_id, r.n ?? 0));
  listeners.forEach((l) => l());
}

export function requestCount(id: string) {
  if (counts.has(id) || pending.has(id)) return;
  pending.add(id);
  if (!scheduled) {
    scheduled = true;
    setTimeout(flush, 0);
  }
}

export function subscribeCounts(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export const getCount = (id: string) => counts.get(id) ?? 0;
