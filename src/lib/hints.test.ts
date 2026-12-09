import { describe, expect, it } from "vitest";
import { getHint, hintIds } from "./hints";

describe("hints", () => {
  it("ключи — id задач каталога, тексты короткие", () => {
    expect(hintIds.length).toBeGreaterThan(100);
    for (const id of hintIds) {
      expect(id).toMatch(/^(cf|cses|atcoder)-[\w-]+$/);
      const h = getHint(id)!;
      expect(h.length).toBeGreaterThan(10);
      expect(h.length).toBeLessThanOrEqual(280);
    }
  });

  it("нет подсказки — undefined", () => {
    expect(getHint("cses-1633")).toContain("dp[s]");
    expect(getHint("nope")).toBeUndefined();
  });
});
