import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

// Сбор русских строк интерфейса для проверки словаря (используется только в тестах).
const CYR = /[А-Яа-яЁё]/;
const UI_DIRS = ["src/app/[lang]", "src/components"];
// Подписи из lib, которые переводятся при показе.
const LIB_FILES = ["src/lib/data.ts", "src/lib/ranks.ts", "src/lib/blog-format.ts", "src/lib/solved-server.ts", "src/lib/solved.ts", "src/lib/progress-file.ts", "src/app/api/solved/route.ts"];
const COMPARE = ["includes", "startsWith", "endsWith", "replace", "split", "match", "indexOf", "test", "error", "log", "warn"];

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    return /\.tsx?$/.test(e.name) && !e.name.endsWith(".test.ts") && !e.name.includes("opengraph-image") ? [p] : [];
  });
}

export function uiFiles(root: string) {
  return [...UI_DIRS.flatMap((d) => walk(path.join(root, d))), ...LIB_FILES.map((f) => path.join(root, f))];
}

export function collectKeys(file: string) {
  const src = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const keys: string[] = [];
  const templates: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && node.expression.getText().endsWith("plural")) {
      const forms = node.arguments[1];
      if (forms && ts.isArrayLiteralExpression(forms)) {
        keys.push(forms.elements.map((e) => (e as ts.StringLiteral).text).join("|"));
        node.arguments.slice(0, 1).forEach(visit);
        return;
      }
    }
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && CYR.test(node.text)) {
      const p = node.parent;
      const compared =
        (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)) ||
        (ts.isCallExpression(p) && ts.isPropertyAccessExpression(p.expression) && COMPARE.includes(p.expression.name.text)) ||
        ts.isNewExpression(p) || ts.isLiteralTypeNode(p);
      if (!compared) keys.push(node.text);
    }
    if (ts.isTemplateExpression(node) && CYR.test(node.getText())) templates.push(node.getText());
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return { keys, templates };
}
