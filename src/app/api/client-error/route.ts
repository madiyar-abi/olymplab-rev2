// POST /api/client-error — отчёт об ошибке в браузере (src/lib/report-error.ts). Пишем в лог и всё.
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");

export async function POST(req: Request) {
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse((await req.text()).slice(0, 8000));
  } catch {}
  console.error(
    "[client-error]",
    JSON.stringify({ where: clip(data.where, 40), message: clip(data.message, 500), url: clip(data.url, 200), ua: clip(data.ua, 200), stack: clip(data.stack, 2000) }),
  );
  return new Response(null, { status: 204 });
}
