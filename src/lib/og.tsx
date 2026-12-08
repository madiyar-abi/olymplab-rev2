import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Общее для картинок соцсетей: шрифты и логотип.
export const ogSize = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

export async function ogFonts() {
  const [boldLatin, boldCyr, regLatin, regCyr, mono] = await Promise.all([
    font("Inter-Bold-latin.ttf"),
    font("Inter-Bold-cyrillic.ttf"),
    font("Inter-Regular-latin.ttf"),
    font("Inter-Regular-cyrillic.ttf"),
    font("JetBrainsMono-ExtraBold-latin.ttf"),
  ]);
  return [
    { name: "Inter", data: boldLatin, weight: 700 as const, style: "normal" as const },
    { name: "InterCyr", data: boldCyr, weight: 700 as const, style: "normal" as const },
    { name: "Inter", data: regLatin, weight: 400 as const, style: "normal" as const },
    { name: "InterCyr", data: regCyr, weight: 400 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: mono, weight: 800 as const, style: "normal" as const },
  ];
}

export function OgBrand() {
  return (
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
  );
}
