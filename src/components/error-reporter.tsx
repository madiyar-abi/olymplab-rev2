"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/report-error";

// Необработанные ошибки и отклонённые промисы в браузере. Ошибки чужих скриптов (расширений) пропускаем.
export function ErrorReporter() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      if (e.filename && !e.filename.startsWith(location.origin)) return;
      reportError(e.error ?? e.message, "window");
    };
    const onRejection = (e: PromiseRejectionEvent) => reportError(e.reason, "promise");
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
