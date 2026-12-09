import { describe, expect, it } from "vitest";
import { pickLang, sourceLabel, tagLabel } from "./i18n-data";

describe("перевод данных каталога", () => {
  it("теги", () => {
    expect(tagLabel("дп", "en")).toBe("dp");
    expect(tagLabel("снм", "en")).toBe("dsu");
    expect(tagLabel("дп", "ru")).toBe("дп");
    expect(tagLabel("2-sat", "en")).toBe("2-sat");
  });

  it("источники", () => {
    expect(sourceLabel("Всеросс 2024, заключительный этап, день 1", "en")).toBe("ROI 2024, Final Stage, Day 1");
    expect(sourceLabel("Всеросс 2019, региональный этап, день 2", "en")).toBe("ROI 2019, Regional Stage, Day 2");
    expect(sourceLabel("POI 2024/2025, II этап", "en")).toBe("POI 2024/2025, Stage II");
    expect(sourceLabel("POI 2014, III этап", "en")).toBe("POI 2014, Stage III");
    expect(sourceLabel("JOI, весенний сбор 2018, день 1", "en")).toBe("JOI, Spring Camp 2018, Day 1");
    expect(sourceLabel("JOI 2024/2025, финал", "en")).toBe("JOI 2024/2025, Final");
    expect(sourceLabel("USACO 2024, декабрь, Platinum", "en")).toBe("USACO 2024, December, Platinum");
    expect(sourceLabel("USACO 2025, US Open, Platinum", "en")).toBe("USACO 2025, US Open, Platinum");
    expect(sourceLabel("NOI 2012, день 1", "ru")).toBe("NOI 2012, день 1");
  });

  it("текст из базы", () => {
    expect(pickLang("en", "Деревья", "Trees")).toBe("Trees");
    expect(pickLang("en", "Codeforces", "")).toBe("Codeforces");
    expect(pickLang("ru", "Деревья", "Trees")).toBe("Деревья");
  });
});
