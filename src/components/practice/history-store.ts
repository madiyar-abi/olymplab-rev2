"use client";

import { localStore } from "@/lib/local-store";

// История тренировок отдельно от страницы: её синхронизирует CloudSync на любой странице.
export const historyStore = localStore("olymplab:practice-history");
// Идущая тренировка или виртуальный тур: её запускают и «Тренировка», и архив олимпиад.
export const sessionStore = localStore("olymplab:practice");
