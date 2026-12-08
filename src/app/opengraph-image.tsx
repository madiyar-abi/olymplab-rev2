import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getRatingHistogram } from "@/lib/db";
import { rankColor } from "@/lib/ranks";

export const alt = "olymplab — задачи и олимпиады по программированию";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

// Шрифты читаются при сборке — картинка генерируется один раз и отдаётся статикой.
const [boldLatin, boldCyr, regLatin, regCyr, mono] = await Promise.all([
  font("Inter-Bold-latin.ttf"),
  font("Inter-Bold-cyrillic.ttf"),
  font("Inter-Regular-latin.ttf"),
  font("Inter-Regular-cyrillic.ttf"),
  font("JetBrainsMono-ExtraBold-latin.ttf"),
]);

export default async function Image() {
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
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span
            style={{
              fontFamily: "JetBrains Mono",
              fontSize: 48,
              backgroundImage: "linear-gradient(135deg, #7c86ff, #c084fc)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {"{}"}
          </span>
          <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1.5 }}>olymplab</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 64, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.05, display: "flex", flexDirection: "column" }}>
            <span>Олимпиадное программирование:</span>
            <span>что решать дальше</span>
          </span>
          <span style={{ fontSize: 28, color: "#a8a8a8" }}>
            Задачи Codeforces, AtCoder и CSES по рейтингу и темам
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
      fonts: [
        { name: "Inter", data: boldLatin, weight: 700, style: "normal" },
        { name: "InterCyr", data: boldCyr, weight: 700, style: "normal" },
        { name: "Inter", data: regLatin, weight: 400, style: "normal" },
        { name: "InterCyr", data: regCyr, weight: 400, style: "normal" },
        { name: "JetBrains Mono", data: mono, weight: 800, style: "normal" },
      ],
    },
  );
}
