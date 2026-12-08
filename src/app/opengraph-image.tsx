import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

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

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#121212",
          color: "#ededed",
          fontFamily: "Inter, InterCyr",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <span
            style={{
              fontFamily: "JetBrains Mono",
              fontSize: 112,
              backgroundImage: "linear-gradient(135deg, #7c86ff, #c084fc)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {"{}"}
          </span>
          <span style={{ fontSize: 104, fontWeight: 700, letterSpacing: -4 }}>olymplab</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span style={{ fontSize: 52, fontWeight: 700, letterSpacing: -1.5, lineHeight: 1.15 }}>
            Задачи и олимпиады по программированию в одном месте
          </span>
          <span style={{ fontSize: 30, color: "#a1a1a1" }}>
            Codeforces · AtCoder · CSES — темы по порядку, прогресс по никам, календарь раундов
          </span>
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
