// Подбор задач под уровень: диапазон от текущего рейтинга вверх и нерешённые оттуда.

// Каталог заканчивается около 2500, поэтому выше 2400 диапазон не поднимается.
export function levelRange(rating?: number): [number, number] {
  const from = Math.min(2400, Math.max(800, Math.floor((rating ?? 0) / 100) * 100));
  return [from, from + 300];
}

// Детерминированное перемешивание (mulberry32), чтобы подборка не прыгала в течение дня.
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickForLevel<T extends { url: string }>(
  candidates: T[],
  isSolved: (url: string) => boolean,
  seed: number,
  n = 6,
): T[] {
  const pool = candidates.filter((c) => !isSolved(c.url));
  const rand = rng(seed);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
