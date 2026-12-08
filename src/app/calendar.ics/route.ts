import { getUpcomingContests } from "@/lib/db";
import { toIcs } from "@/lib/ics";

// Подписка на ближайшие раунды: календарь сам перечитывает файл раз в несколько часов.
export async function GET() {
  const contests = await getUpcomingContests();
  return new Response(toIcs(contests, new Date()), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="olymplab.ics"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
