"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/report-error";

// Последний рубеж: сломался сам корневой layout. Стили приложения сюда не доходят — всё inline.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => reportError(error, "root"), [error]);
  return (
    <html lang="ru">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#121212",
          color: "#ededed",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <title>Ошибка · olymplab</title>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 500 }}>Сайт не загрузился</h1>
          <p style={{ color: "#a8a8a8" }}>Попробуйте ещё раз через несколько секунд.</p>
          <button
            type="button"
            onClick={retry}
            style={{ marginTop: 8, height: 36, padding: "0 16px", borderRadius: 6, border: "1px solid #333", background: "transparent", color: "inherit", cursor: "pointer" }}
          >
            Попробовать снова
          </button>
        </div>
      </body>
    </html>
  );
}
