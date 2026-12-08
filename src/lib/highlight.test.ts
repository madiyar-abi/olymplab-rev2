import { describe, expect, it } from "vitest";
import { highlightCpp } from "./highlight";

const kinds = (code: string) => highlightCpp(code).filter((t) => t.k !== "plain").map((t) => [t.k, t.v]);

describe("highlightCpp", () => {
  it("marks keywords, types, numbers, strings and comments", () => {
    expect(kinds('for (int i = 0; i < 10; i++) cout << "a\\"b"; // done')).toEqual([
      ["kw", "for"],
      ["type", "int"],
      ["num", "0"],
      ["num", "10"],
      ["str", '"a\\"b"'],
      ["com", "// done"],
    ]);
  });

  it("handles block comments, chars, preprocessor and numeric suffixes", () => {
    expect(kinds("#include <bits/stdc++.h>\n/* x\ny */ char c = 'a'; long long m = 1e9 + 7LL;")).toEqual([
      ["pre", "#include <bits/stdc++.h>"],
      ["com", "/* x\ny */"],
      ["type", "char"],
      ["str", "'a'"],
      ["type", "long"],
      ["type", "long"],
      ["num", "1e9"],
      ["num", "7LL"],
    ]);
  });

  it("keeps the source intact and does not split identifiers", () => {
    const code = "int fortune = 1'000'000; vector<long long> v;";
    expect(highlightCpp(code).map((t) => t.v).join("")).toBe(code);
    expect(kinds(code)).toEqual([
      ["type", "int"],
      ["num", "1'000'000"],
      ["type", "vector"],
      ["type", "long"],
      ["type", "long"],
    ]);
  });
});
