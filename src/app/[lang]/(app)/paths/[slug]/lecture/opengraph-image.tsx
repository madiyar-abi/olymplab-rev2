import { ImageResponse } from "next/og";
import { isLang, langs, makeT } from "@/lib/i18n";
import { getPath, getPaths } from "@/lib/db";
import { getLecture } from "@/lib/lectures";
import { ogFonts, OgBrand, ogSize } from "@/lib/og";

export const alt = "Лекция olymplab";
export const size = ogSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  // Картинки — обработчики маршрута: язык из корневого макета сюда не доходит, перечисляем сами.
  const paths = await getPaths();
  return langs.flatMap((lang) => paths.map((p) => ({ lang, slug: p.slug })));
}

// Первые строки первого блока кода — только ASCII, кириллицы в моноширинном шрифте нет.
function snippet(blocks: NonNullable<Awaited<ReturnType<typeof getLecture>>>["blocks"]) {
  const code = blocks.find((b) => b.type === "code");
  if (!code || code.type !== "code") return [];
  return code.text
    .split("\n")
    .filter((l) => l.trim() && /^[\x20-\x7e]*$/.test(l))
    .slice(0, 5);
}

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const l = isLang(lang) ? lang : "ru";
  const t = makeT(l);
  const [path, lecture] = await Promise.all([getPath(slug, l), getLecture(slug, l)]);
  const lines = lecture ? snippet(lecture.blocks) : [];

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
            {[lecture ? t("Лекция, {0} мин чтения", lecture.minutes) : t("Лекция"), path && t("{0} уровень", t(path.level))].filter(Boolean).join(". ")}
          </span>
          <span style={{ fontSize: 68, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.05, maxWidth: 1000 }}>
            {path?.title ?? "olymplab"}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "20px 24px",
            borderRadius: 12,
            border: "1px solid #2e2e2e",
            background: "#1a1a1a",
            fontFamily: "JetBrains Mono",
            fontSize: 22,
            color: "#c4b5fd",
            minHeight: 60,
          }}
        >
          {lines.map((l, i) => (
            <span key={i} style={{ whiteSpace: "pre" }}>
              {l.length > 72 ? l.slice(0, 69) + "..." : l}
            </span>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
