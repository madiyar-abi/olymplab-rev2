// Подсветка C++ для лекций: хватает комментариев, строк, чисел, ключевых слов и типов.

export type Token = { k: "plain" | "kw" | "type" | "num" | "str" | "com" | "pre"; v: string };

const KW = new Set(
  "if else for while do return break continue switch case default auto const constexpr static struct class using namespace template typename true false nullptr new delete sizeof operator public private this void".split(" "),
);
const TYPES = new Set(
  "int long short char bool double float unsigned signed size_t string vector pair map set unordered_map unordered_set queue priority_queue deque stack array tuple greater less".split(" "),
);

const RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(^[ \t]*#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d[\d']*(?:\.\d+)?(?:e[+-]?\d+)?[a-zA-Z]*)|([A-Za-z_]\w*)/gm;

export function highlightCpp(code: string): Token[] {
  const out: Token[] = [];
  let last = 0;
  const push = (k: Token["k"], v: string) => {
    if (k === "plain" && out.at(-1)?.k === "plain") out[out.length - 1].v += v;
    else out.push({ k, v });
  };
  for (const m of code.matchAll(RE)) {
    if (m.index > last) push("plain", code.slice(last, m.index));
    const [s, com, pre, str, num, word] = m;
    if (com) push("com", s);
    else if (pre) push("pre", s);
    else if (str) push("str", s);
    else if (num) push("num", s);
    else if (word) push(KW.has(word) ? "kw" : TYPES.has(word) ? "type" : "plain", s);
    last = m.index + s.length;
  }
  if (last < code.length) push("plain", code.slice(last));
  return out;
}
