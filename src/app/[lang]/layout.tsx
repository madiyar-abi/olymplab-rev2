import type { Metadata } from "next";
import { Inter, Geist_Mono, JetBrains_Mono } from "next/font/google";
import { preconnect } from "react-dom";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ErrorReporter } from "@/components/error-reporter";
import { LangProvider } from "@/components/i18n";
import { getLang, getT } from "@/lib/i18n-server";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Только для знака «{}» в логотипе.
const brandMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: "800",
});

export async function generateStaticParams() {
  return [{ lang: "ru" }, { lang: "en" }];
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    metadataBase: new URL("https://www.olymplab.dev"),
    title: { default: t("olymplab — задачи и олимпиады по программированию"), template: "%s — olymplab" },
    description: t("Задачи с Codeforces, AtCoder и CSES в одном каталоге, темы по порядку, прогресс по никам и календарь раундов."),
    openGraph: { siteName: "olymplab", locale: t.lang === "en" ? "en_US" : "ru_RU", type: "website" },
    // Английская версия ещё переводится — пока не индексируем.
    ...(t.lang === "en" && { robots: { index: false } }),
  };
}

// Тема ставится до первой отрисовки, чтобы не было вспышки.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t);for(var i=0;i<localStorage.length;i++)if(/^sb-.+-auth-token$/.test(localStorage.key(i)))document.documentElement.setAttribute("data-auth","")}catch(e){}})()`;

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLang();
  // Комментарии, счётчики и прогресс идут в Supabase прямо из браузера.
  preconnect(process.env.NEXT_PUBLIC_SUPABASE_URL!);
  return (
    <html
      lang={lang}
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} ${brandMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="h-full font-sans text-sm">
        <LangProvider lang={lang}>{children}</LangProvider>
        {/* Посещения и скорость без cookie; скрипты отдаёт только Vercel, поэтому локально и в CI их нет. */}
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
        {/* Ошибки браузера — в логи. */}
        <ErrorReporter />
      </body>
    </html>
  );
}
