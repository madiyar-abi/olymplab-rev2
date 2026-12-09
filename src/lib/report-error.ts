// Ошибки из браузера уходят в /api/client-error и попадают в логи Vercel с меткой [client-error].
// Не больше 5 отчётов за загрузку страницы, чтобы зациклившаяся ошибка не забила логи.
let sent = 0;

export function reportError(error: unknown, where: string) {
  if (typeof window === "undefined" || sent >= 5) return;
  sent++;
  const e = error instanceof Error ? error : new Error(String(error));
  const body = JSON.stringify({ where, message: e.message, stack: e.stack ?? "", url: location.pathname, ua: navigator.userAgent });
  try {
    if (!navigator.sendBeacon?.("/api/client-error", new Blob([body], { type: "application/json" })))
      void fetch("/api/client-error", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
  } catch {}
}
