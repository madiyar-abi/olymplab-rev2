"use client";

import { useEffect, useState } from "react";

let hydrated = false;

// Появление страницы только при переходах внутри сайта: первый экран рисуется сразу,
// иначе анимация от прозрачности задерживает LCP.
export function PageEnter({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => hydrated);
  useEffect(() => {
    hydrated = true;
  }, []);
  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}
