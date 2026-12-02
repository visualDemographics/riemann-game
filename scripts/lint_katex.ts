import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';

interface ExtractedExpr {
  file: string;
  tex: string;
  display: boolean;
}

function collectFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))) {
      results.push(full);
    }
  }
  return results;
}

function unescapeJsString(raw: string): string {
  return raw.replace(/\\([\\'"nt])/g, (_, ch: string) => {
    switch (ch) {
      case '\\':
        return '\\';
      case "'":
        return "'";
      case '"':
        return '"';
      case 'n':
        return '\n';
      case 't':
        return '\t';
      default:
        return ch;
    }
  });
}

function extractLatexFromFile(filePath: string): ExtractedExpr[] {
  const src = fs.readFileSync(filePath, 'utf8');
  const out: ExtractedExpr[] = [];
  const rel = path.relative(process.cwd(), filePath);

  // 1. Extract tex: '...' or tex: "..."
  const texPropRegex = /\btex:\s*(['"])((?:\\.|(?!\1).)*)\1/g;
  let m: RegExpExecArray | null;
  while ((m = texPropRegex.exec(src)) !== null) {
    out.push({ file: rel, tex: unescapeJsString(m[2]), display: true });
  }

  // 2. Extract equations: [ '...' , "..." ]
  const eqArrayRegex = /\bequations:\s*\[([\s\S]*?)\]/g;
  while ((m = eqArrayRegex.exec(src)) !== null) {
    const inner = m[1];
    const strRegex = /(['"])((?:\\.|(?!\1).)*)\1/g;
    let sm: RegExpExecArray | null;
    while ((sm = strRegex.exec(inner)) !== null) {
      out.push({ file: rel, tex: unescapeJsString(sm[2]), display: true });
    }
  }

  // 3. Extract inline $...$ and display $$...$$ inside string literals
  const stringLitRegex = /(['"`])((?:\\.|(?!\1)[\s\S])*)\1/g;
  while ((m = stringLitRegex.exec(src)) !== null) {
    const content = unescapeJsString(m[2]);
    // Skip pure tex values already covered, or scan for $...$
    const mathRegex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
    let mm: RegExpExecArray | null;
    while ((mm = mathRegex.exec(content)) !== null) {
      const expr = (mm[1] ?? mm[2]).trim();
      if (expr.length > 0) {
        out.push({ file: rel, tex: expr, display: Boolean(mm[1]) });
      }
    }
  }

  return out;
}

const contentDir = path.resolve('src/content');
const levelsDir = path.resolve('docs/levels');
const files = collectFiles(contentDir);
const levelFiles = fs.existsSync(levelsDir)
  ? fs
      .readdirSync(levelsDir)
      .filter((f) => /^level_\d{3}_.+\.md$/.test(f))
      .map((f) => path.join(levelsDir, f))
  : [];

if (files.length === 0 && levelFiles.length === 0) {
  console.log('lint:katex — no curriculum content or level files yet. PASS.');
  process.exit(0);
}

function extractLatexFromMarkdown(filePath: string): ExtractedExpr[] {
  const src = fs.readFileSync(filePath, 'utf8');
  const rel = path.relative(process.cwd(), filePath);
  const out: ExtractedExpr[] = [];
  const mathRegex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let mm: RegExpExecArray | null;
  while ((mm = mathRegex.exec(src)) !== null) {
    const expr = (mm[1] ?? mm[2]).trim();
    if (expr.length > 0) {
      out.push({ file: rel, tex: expr, display: Boolean(mm[1]) });
    }
  }
  return out;
}

const allExprs = [
  ...files.flatMap(extractLatexFromFile),
  ...levelFiles.flatMap(extractLatexFromMarkdown),
];
const errors: string[] = [];

for (const item of allExprs) {
  // Check canonical notation drift: zeta should take s, not z
  if (/\\zeta\s*\(\s*z\s*\)/.test(item.tex)) {
    errors.push(`${item.file}: notation drift "\\zeta(z)" (expected canonical s): ${item.tex}`);
  }
  try {
    katex.renderToString(item.tex, {
      displayMode: item.display,
      throwOnError: true,
      strict: 'error',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    errors.push(`${item.file}: KaTeX error "${msg}" in "${item.tex}"`);
  }
}

if (errors.length > 0) {
  console.error(`lint:katex — FAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `lint:katex — Validated ${allExprs.length} LaTeX expression(s) across ${files.length + levelFiles.length} file(s). PASS.`,
);
