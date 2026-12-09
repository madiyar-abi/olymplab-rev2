import { ImageResponse } from "next/og";
import { isLang, langs, makeT } from "@/lib/i18n";
import { getPath, getPaths } from "@/lib/db";
import { ogFonts, OgBrand, ogSize } from "@/lib/og";

export const alt = "Тема olymplab";
export const size = ogSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  // Картинки — обработчики маршрута: язык из корневого макета сюда не доходит, перечисляем сами.
  const paths = await getPaths();
  return langs.flatMap((lang) => paths.map((p) => ({ lang, slug: p.slug })));
}

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const l = isLang(lang) ? lang : "ru";
  const t = makeT(l);
  const path = await getPath(slug, l);
  const first = path?.problems.slice(0, 4) ?? [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
          background: "#121212",
          color: "#ededed",
          fontFamily: "Inter, InterCyr",
        }}
      >
        <OgBrand />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span style={{ fontSize: 28, color: "#a8a8a8" }}>
            {path ? t("Тема. {0} уровень, {1}", t(path.level), t.plural(path.problemCount, ["задача", "задачи", "задач"])) : t("Тема")}
          </span>
          <span style={{ fontSize: 68, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.05, maxWidth: 1000 }}>
            {path?.title ?? "olymplab"}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            padding: "20px 24px",
            borderRadius: 12,
            border: "1px solid #2e2e2e",
            background: "#1a1a1a",
            fontSize: 24,
            minHeight: 60,
          }}
        >
          {first.map((p, i) => (
            <span key={p.id} style={{ display: "flex", gap: 16 }}>
              <span style={{ color: "#c4b5fd", width: 24 }}>{i + 1}</span>
              <span>{p.title.length > 60 ? p.title.slice(0, 57) + "..." : p.title}</span>
            </span>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
