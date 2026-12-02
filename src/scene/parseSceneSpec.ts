import type {
  AnimateAction,
  AnimatePrimitive,
  CameraDirective,
  FormulaAnatomyItem,
  ParsedSceneSpec,
  SceneBBox,
  SceneObjectSpec,
  StepCue,
  StepFormula,
  StepNarration,
} from './types.ts';

const VALID_PRIMITIVES = new Set<AnimatePrimitive>([
  'pulse',
  'flow',
  'grow',
  'trace',
  'reset',
  'spin',
  'sweep',
  'morph',
  'fold',
]);

function stripBackticks(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('`') && trimmed.endsWith('`') && trimmed.length >= 2) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/** Splits a Markdown table row on unescaped `|` delimiters outside `$...$` math spans. */
function splitTableRow(line: string): string[] {
  const trimmed = line.trim();
  const body = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';
  let inMath = false;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '\\' && body[i + 1] === '|') {
      current += '|';
      i++;
    } else if (ch === '$') {
      inMath = !inMath;
      current += ch;
    } else if (ch === '|' && !inMath) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function isSeparatorRow(cells: readonly string[]): boolean {
  return cells.every((c) => /^:?-+:?$/.test(c.trim()));
}

function parseTableRows(sectionText: string): string[][] {
  const lines = sectionText.split(/\r?\n/);
  const rows: string[][] = [];
  let headerSeen = false;
  let sepSeen = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) continue;
    const cells = splitTableRow(trimmed);
    if (!headerSeen) {
      headerSeen = true;
      continue;
    }
    if (!sepSeen && isSeparatorRow(cells)) {
      sepSeen = true;
      continue;
    }
    if (sepSeen) {
      rows.push(cells);
    }
  }
  return rows;
}

function parseBBox(raw: string): SceneBBox {
  const clean = stripBackticks(raw);
  // Format 1: x, y, w, h
  const fourNums = clean.match(
    /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/,
  );
  if (fourNums) {
    return {
      x: Number(fourNums[1]),
      y: Number(fourNums[2]),
      w: Math.max(1, Number(fourNums[3])),
      h: Math.max(1, Number(fourNums[4])),
    };
  }
  // Format 2: x1, y1 -> x2, y2
  const arrowMatch = clean.match(
    /(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*->\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/,
  );
  if (arrowMatch) {
    const x1 = Number(arrowMatch[1]);
    const y1 = Number(arrowMatch[2]);
    const x2 = Number(arrowMatch[3]);
    const y2 = Number(arrowMatch[4]);
    const minX = Math.min(x1, x2);
    const minY = Math.min(y1, y2);
    return {
      x: minX,
      y: minY,
      w: Math.max(24, Math.abs(x2 - x1)),
      h: Math.max(24, Math.abs(y2 - y1)),
    };
  }
  return { x: 0, y: 0, w: 1920, h: 1080 };
}

function parseTokenList(raw: string): string[] {
  const clean = stripBackticks(raw);
  if (!clean || clean === '-' || clean === 'none') return [];
  return clean
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function expandAliases(
  tokens: readonly string[],
  aliases: Readonly<Record<string, readonly string[]>>,
): string[] {
  const out: string[] = [];
  const visited = new Set<string>();

  function visit(tok: string) {
    if (tok === '*') {
      out.push('*');
      return;
    }
    if (tok.startsWith('@')) {
      if (visited.has(tok)) return;
      visited.add(tok);
      const mapped = aliases[tok];
      if (mapped) {
        for (const m of mapped) visit(m);
      } else {
        out.push(tok);
      }
      return;
    }
    out.push(tok);
  }

  for (const t of tokens) visit(t);
  return Array.from(new Set(out));
}

function parseCamera(
  raw: string,
  aliases: Readonly<Record<string, readonly string[]>>,
): CameraDirective {
  const clean = stripBackticks(raw);
  if (clean === 'full') return { kind: 'full' };

  const fitMatch = clean.match(/^fit\((.*)\)$/);
  if (!fitMatch) return { kind: 'full' };

  const parts = fitMatch[1]
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  let pad = 76;
  const rawTargets: string[] = [];
  for (const part of parts) {
    const padMatch = part.match(/^pad\s*=\s*(\d+(?:\.\d+)?)$/);
    if (padMatch) {
      pad = Number(padMatch[1]);
    } else {
      rawTargets.push(part);
    }
  }
  return {
    kind: 'fit',
    targets: expandAliases(rawTargets, aliases),
    pad,
  };
}

function parseAnimate(raw: string): AnimateAction[] {
  const clean = stripBackticks(raw);
  if (!clean || clean === '-') return [];
  const segments = clean
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  const actions: AnimateAction[] = [];
  for (const seg of segments) {
    if (seg === 'reset') {
      actions.push({ primitive: 'reset', args: [] });
      continue;
    }
    const callMatch = seg.match(/^([a-z]+)\((.*)\)$/);
    if (!callMatch) continue;
    const primitive = callMatch[1] as AnimatePrimitive;
    if (!VALID_PRIMITIVES.has(primitive)) continue;
    const args = callMatch[2]
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);
    actions.push({ primitive, args });
  }
  return actions;
}

function stripMathDelimiters(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length >= 4) {
    return trimmed.slice(2, -2).trim();
  }
  if (trimmed.startsWith('$') && trimmed.endsWith('$') && trimmed.length >= 2) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseFormulaCell(raw: string): StepFormula | undefined {
  const clean = stripBackticks(raw);
  if (!clean || clean === '-') return undefined;
  const sepIdx = clean.indexOf('::');
  let label = 'KEY IDENTITY';
  let expr = clean;
  if (sepIdx !== -1) {
    const rawLabel = clean.slice(0, sepIdx).trim();
    if (rawLabel) label = rawLabel;
    expr = clean.slice(sepIdx + 2).trim();
  }
  const tex = stripMathDelimiters(expr);
  if (!tex) return undefined;
  return { label, tex };
}

export function parseSceneSpec(markdown: string, fileName = 'spec.md'): ParsedSceneSpec {
  const titleMatch = markdown.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : fileName;

  const sections = markdown.split(/^##\s+/m);
  const findSection = (prefix: string) =>
    sections.find((s) => s.trimStart().startsWith(prefix)) ?? '';

  // Table 1: Addressable Object Inventory
  const objRows = parseTableRows(findSection('1.'));
  const objects: SceneObjectSpec[] = objRows
    .filter((r) => r.length >= 4)
    .map((r) => ({
      id: stripBackticks(r[0]),
      kind: stripBackticks(r[1]),
      bbox: parseBBox(r[2]),
      description: r[3].trim(),
    }));

  // Table 2: Group Aliases
  const aliasRows = parseTableRows(findSection('2.'));
  const aliases: Record<string, readonly string[]> = {};
  for (const r of aliasRows) {
    if (r.length < 2) continue;
    const aliasName = stripBackticks(r[0]);
    aliases[aliasName] = parseTokenList(r[1]);
  }

  // Table 3: Step Cue Sheet
  const cueRows = parseTableRows(findSection('3.'));
  const cues: StepCue[] = cueRows
    .filter((r) => r.length >= 7)
    .map((r) => ({
      step: Number(stripBackticks(r[0])),
      label: stripBackticks(r[1]),
      camera: parseCamera(r[2], aliases),
      show: expandAliases(parseTokenList(r[3]), aliases),
      dim: expandAliases(parseTokenList(r[4]), aliases),
      hide: expandAliases(parseTokenList(r[5]), aliases),
      animate: parseAnimate(r[6]),
    }));

  // Table 5 (optional): Formula Anatomy (Step | Factor | Role)
  const anatomyRows = parseTableRows(findSection('5.'));
  const anatomyByStep = new Map<number, FormulaAnatomyItem[]>();
  for (const r of anatomyRows) {
    if (r.length < 3) continue;
    const stepNum = Number(stripBackticks(r[0]));
    const factor = stripBackticks(r[1]);
    const role = stripBackticks(r[2]);
    if (!Number.isFinite(stepNum) || !factor || !role) continue;
    const list = anatomyByStep.get(stepNum) ?? [];
    list.push({ factor, role });
    anatomyByStep.set(stepNum, list);
  }

  // Table 4: Step Narration (supports 4-column legacy or 6-column with Formula & Segue)
  const narRows = parseTableRows(findSection('4.'));
  const narrations: StepNarration[] = narRows
    .filter((r) => r.length >= 4)
    .map((r) => {
      const stepNum = Number(stripBackticks(r[0]));
      const chipRaw = stripBackticks(r[2]);
      const chips = chipRaw
        ? chipRaw
            .split('|')
            .map((c) => c.trim())
            .filter(Boolean)
        : [];
      const isSixCol = r.length >= 6;
      const formula = isSixCol ? parseFormulaCell(r[3]) : undefined;
      const narrative = stripBackticks(isSixCol ? r[4] : r[3]);
      const rawSegue = isSixCol ? stripBackticks(r[5]) : '';
      const segue = rawSegue && rawSegue !== '-' ? rawSegue : undefined;
      const anatomy = anatomyByStep.get(stepNum);
      return {
        step: stepNum,
        title: stripBackticks(r[1]),
        chips,
        narrative,
        ...(formula ? { formula } : {}),
        ...(segue ? { segue } : {}),
        ...(anatomy && anatomy.length > 0 ? { anatomy } : {}),
      };
    });

  return { title, objects, aliases, cues, narrations };
}

/**
 * Pure deterministic visibility map for a given step index (0-based).
 * Every object gets 1 (Show), 0.18 (Dim), or 0 (Hide).
 */
export function computeVisibilityMap(
  spec: ParsedSceneSpec,
  stepIndex: number,
): Record<string, 0 | 0.18 | 1> {
  const cue = spec.cues[stepIndex] ?? spec.cues[0];
  const map: Record<string, 0 | 0.18 | 1> = {};
  if (!cue) return map;

  const showAll = cue.show.includes('*');
  for (const obj of spec.objects) {
    map[obj.id] = showAll ? 1 : 0;
  }
  for (const id of cue.dim) {
    if (id in map) map[id] = 0.18;
  }
  for (const id of cue.hide) {
    if (id in map) map[id] = 0;
  }
  for (const id of cue.show) {
    if (id !== '*' && id in map) map[id] = 1;
  }
  return map;
}

/**
 * Computes a 16:9 SVG viewBox `{ x, y, w, h }` clamped inside `0 0 1920 1080`.
 */
export function computeCameraViewBox(
  spec: ParsedSceneSpec,
  camera: CameraDirective,
): { x: number; y: number; w: number; h: number } {
  if (camera.kind === 'full') {
    return { x: 0, y: 0, w: 1920, h: 1080 };
  }

  const matched = spec.objects.filter((o) => camera.targets.includes(o.id));
  if (matched.length === 0) {
    return { x: 0, y: 0, w: 1920, h: 1080 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const obj of matched) {
    minX = Math.min(minX, obj.bbox.x);
    minY = Math.min(minY, obj.bbox.y);
    maxX = Math.max(maxX, obj.bbox.x + obj.bbox.w);
    maxY = Math.max(maxY, obj.bbox.y + obj.bbox.h);
  }

  const pad = camera.pad;
  let boxW = maxX - minX + pad * 2;
  let boxH = maxY - minY + pad * 2;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  const targetAspect = 16 / 9;
  if (boxW / boxH > targetAspect) {
    boxH = boxW / targetAspect;
  } else {
    boxW = boxH * targetAspect;
  }

  boxW = Math.min(1920, Math.max(320, boxW));
  boxH = Math.min(1080, Math.max(180, boxH));

  let x = cx - boxW / 2;
  let y = cy - boxH / 2;
  x = Math.max(0, Math.min(1920 - boxW, x));
  y = Math.max(0, Math.min(1080 - boxH, y));

  return {
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
    w: Math.round(boxW * 100) / 100,
    h: Math.round(boxH * 100) / 100,
  };
}
