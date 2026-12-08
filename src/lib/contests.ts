// Ближайшие раунды с площадок. Чистые функции разбора, сеть — в db.ts.

export type Contest = {
  id: string;
  name: string;
  platform: "Codeforces";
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

export function parseCodeforcesContests(json: unknown): Contest[] {
  const data = json as { status?: string; result?: CfContest[] } | null;
  if (data?.status !== "OK" || !Array.isArray(data.result)) return [];
  return data.result
    .filter((c) => c.phase === "BEFORE" && typeof c.startTimeSeconds === "number")
    .sort((a, b) => a.startTimeSeconds! - b.startTimeSeconds!)
    .map((c) => ({
      id: `cf-${c.id}`,
      name: c.name,
      platform: "Codeforces" as const,
      start: new Date(c.startTimeSeconds! * 1000).toISOString(),
      durationMin: Math.round(c.durationSeconds / 60),
      url: `https://codeforces.com/contests/${c.id}`,
    }));
}
