import { describe, expect, it } from "vitest";
import { commentPreview, parseCommentBody } from "./comment-format";

describe("parseCommentBody", () => {
  it("plain text is one paragraph", () => {
    expect(parseCommentBody("привет")).toEqual([{ type: "text", parts: [{ type: "text", value: "привет" }] }]);
  });

  it("fenced code block keeps contents verbatim, language line dropped", () => {
    expect(parseCommentBody("смотри:\n```cpp\nint a = 1 < 2;\n```\nвсё")).toEqual([
      { type: "text", parts: [{ type: "text", value: "смотри:" }] },
      { type: "code", value: "int a = 1 < 2;" },
      { type: "text", parts: [{ type: "text", value: "всё" }] },
    ]);
  });

  it("unclosed fence is treated as code to the end", () => {
    expect(parseCommentBody("```\nx")).toEqual([{ type: "code", value: "x" }]);
  });

  it("inline code and spoilers", () => {
    expect(parseCommentBody("используй `dp[i]` и ||бинпоиск||!")).toEqual([
      {
        type: "text",
        parts: [
          { type: "text", value: "используй " },
          { type: "code", value: "dp[i]" },
          { type: "text", value: " и " },
          { type: "spoiler", value: "бинпоиск" },
          { type: "text", value: "!" },
        ],
      },
    ]);
  });

  it("html is just text", () => {
    expect(parseCommentBody("<script>alert(1)</script>")).toEqual([
      { type: "text", parts: [{ type: "text", value: "<script>alert(1)</script>" }] },
    ]);
  });
});

describe("commentPreview", () => {
  it("hides spoilers and code blocks, keeps inline code", () => {
    expect(commentPreview("подсказка: ||жадность||\n```\nint x;\n```\nи `sort`")).toBe("подсказка: ▒▒▒ [код] и sort");
  });
});
