import hints from "../../content/hints.json";

// Короткие подсказки (одна ключевая идея) к задачам тем: id задачи → текст.
const map: Record<string, string> = hints;

export const hintIds = Object.keys(map);

export function getHint(id: string): string | undefined {
  return map[id];
}
