// Раунды с площадок: ближайшие (upcoming) и недавно прошедшие (recent). Чистые функции разбора, сеть — в db.ts.

export type Which = "upcoming" | "recent";

export type Contest = {
  id: string;
  name: string;
  platform: "Codeforces" | "AtCoder";
  start: string; // ISO
  durationMin: number;
  url: string;
};

type CfContest = {
  id: number;
  name: string;
  phase: string;
  durationSeconds: number;
  startTimeSeconds?: number;
};

// upcoming — по времени начала, ссылка на страницу регистрации; recent — новые сверху, ссылка на задачи.
export function parseCodeforcesContests(json: unknown, which: Which = "upcoming"): Contest[] {
  const data = json as { status?: string; result?: CfContest[] } | null;
  if (data?.status !== "OK" || !Array.isArray(data.result)) return [];
  const sign = which === "upcoming" ? 1 : -1;
  return data.result
    .filter((c) => c.phase === (which === "upcoming" ? "BEFORE" : "FINISHED") && typeof c.startTimeSeconds === "number")
    .sort((a, b) => sign * (a.startTimeSeconds! - b.startTimeSeconds!))
    .map((c) => ({
      id: `cf-${c.id}`,
      name: c.name,
      platform: "Codeforces" as const,
      start: new Date(c.startTimeSeconds! * 1000).toISOString(),
      durationMin: Math.round(c.durationSeconds / 60),
      url: which === "upcoming" ? `https://codeforces.com/contests/${c.id}` : `https://codeforces.com/contest/${c.id}`,
    }));
}

const entities: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|#39);/g, (m) => entities[m]);

// У AtCoder нет API расписания: разбираем таблицу «Upcoming Contests» или «Recent Contests» на atcoder.jp/contests.
export function parseAtcoderContests(html: string, which: Which = "upcoming"): Contest[] {
  const start = html.indexOf(`id="contest-table-${which}"`);
  if (start < 0) return [];
  const table = html.slice(start, html.indexOf("</tbody>", start));
  const rows = table.split("<tr>").slice(1);
  const out: Contest[] = [];
  for (const row of rows) {
    const time = row.match(/<time[^>]*>(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})([+-]\d{2})(\d{2})<\/time>/);
    const link = row.match(/<a href="\/contests\/([\w-]+)">([^<]+)<\/a>/);
    const dur = row.match(/<td[^>]*>\s*(\d+):(\d{2})\s*<\/td>/);
    if (!time || !link || !dur) continue;
    out.push({
      id: `atcoder-${link[1]}`,
      name: decode(link[2].trim()),
      platform: "AtCoder",
      start: new Date(`${time[1]}T${time[2]}${time[3]}:${time[4]}`).toISOString(),
      durationMin: Number(dur[1]) * 60 + Number(dur[2]),
      url: `https://atcoder.jp/contests/${link[1]}${which === "recent" ? "/tasks" : ""}`,
    });
  }
  return out;
}
