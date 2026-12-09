import { NextResponse, type NextRequest } from "next/server";

// Русский — без префикса (/problems), английский — /en/problems.
// Внутри приложения оба живут в app/[lang], поэтому адреса без префикса переписываются в /ru/...
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();
  if (pathname === "/ru" || pathname.startsWith("/ru/")) {
    // Картинки для соцсетей Next.js сам ссылает на /ru/...; остальное — на адрес без префикса.
    if (pathname.endsWith("/opengraph-image") || pathname.includes("/opengraph-image-")) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const url = req.nextUrl.clone();
  url.pathname = `/ru${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Всё, кроме API, служебных путей Next/Vercel и файлов с расширением (sitemap.xml, calendar.ics, icon.svg…).
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
