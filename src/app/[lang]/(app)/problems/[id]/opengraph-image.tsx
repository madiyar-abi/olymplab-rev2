import { ImageResponse } from "next/og";
import { isLang, makeT } from "@/lib/i18n";
import { getProblem } from "@/lib/db";
import { difficultyLabel } from "@/lib/data";
import { sourceLabel, tagLabel } from "@/lib/i18n-data";
import { ogFonts, OgBrand, ogSize } from "@/lib/og";

export const alt = "Задача на olymplab";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  const l = isLang(lang) ? lang : "ru";
  const t = makeT(l);
  const p = await getProblem(id, l);
  const meta = p
    ? [p.source ? sourceLabel(p.source, l) : p.platform.name, p.rating ? t("рейтинг {0}", p.rating) : t(difficultyLabel[p.difficulty]).toLowerCase()].join(", ")
    : t("Задача");
  const topic = p?.paths[0];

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
          <span style={{ fontSize: 28, color: "#a8a8a8" }}>{meta}</span>
          <span style={{ fontSize: 68, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.05, maxWidth: 1000 }}>
            {p ? (p.title.length > 50 ? p.title.slice(0, 47) + "..." : p.title) : "olymplab"}
          </span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 24, minHeight: 48 }}>
          {topic && (
            <span style={{ padding: "8px 16px", borderRadius: 999, background: "#2a2540", color: "#c4b5fd" }}>
              {t("Тема «{0}»", topic.title)}
            </span>
          )}
          {p?.tags.slice(0, 4).map((tag) => (
            <span key={tag} style={{ padding: "8px 16px", borderRadius: 999, border: "1px solid #2e2e2e", color: "#a8a8a8" }}>
              {tagLabel(tag, l)}
            </span>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
