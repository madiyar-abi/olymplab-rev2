import { describe, expect, it } from "vitest";
import { mergeProgress } from "./progress-merge";

describe("mergeProgress", () => {
  it("local handles win when set, cloud fills the gaps; marks are united", () => {
    expect(
      mergeProgress({ cf: "local_cf", at: "", manual: ["a", "b"] }, { cf: "cloud_cf", at: "cloud_at", manual: ["b", "c"] }),
    ).toEqual({ cf: "local_cf", at: "cloud_at", manual: ["a", "b", "c"] });
  });

  it("no cloud row — local as is", () => {
    expect(mergeProgress({ cf: "x", at: "", manual: ["a"] }, null)).toEqual({ cf: "x", at: "", manual: ["a"] });
  });
});
