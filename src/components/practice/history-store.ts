"use client";

import { localStore } from "@/lib/local-store";

// История тренировок отдельно от страницы: её синхронизирует CloudSync на любой странице.
export const historyStore = localStore("olymplab:practice-history");
