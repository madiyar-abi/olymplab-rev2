import { ImageResponse } from "next/og";
import { isLang, langs, makeT } from "@/lib/i18n";
import { getRatingHistogram } from "@/lib/db";
import { rankColor } from "@/lib/ranks";
import { ogFonts, OgBrand, ogSize } from "@/lib/og";

export const alt = "olymplab — задачи и олимпиады по программированию";
export const size = ogSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang;
  const t = makeT(isLang(lang) ? lang : "ru");
  const buckets = await getRatingHistogram();
  const max = Math.max(...buckets.map((b) => b.count), 1);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px 0",
          background: "#121212",
          color: "#ededed",
          fontFamily: "Inter, InterCyr",
        }}
      >
        <OgBrand />
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 64, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.05, display: "flex", flexDirection: "column" }}>
            <span>{t("Олимпиадное программирование:")}</span>
            <span>{t("что решать дальше")}</span>
          </span>
          <span style={{ fontSize: 28, color: "#a8a8a8" }}>
            {t("Задачи Codeforces, AtCoder и CSES по рейтингу и темам")}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }}>
          {buckets.map((b) => (
            <div
              key={b.from}
              style={{
                flex: 1,
                height: `${Math.max((b.count / max) * 100, 3)}%`,
                background: rankColor(b.from === 700 ? 0 : b.from),
                borderRadius: "3px 3px 0 0",
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: await ogFonts(),
    },
  );
}
