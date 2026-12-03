import fs from 'node:fs';
import path from 'node:path';
import { parseSceneSpec } from '../src/scene/parseSceneSpec.ts';

const levelsDir = path.resolve('docs/levels');
if (!fs.existsSync(levelsDir)) {
  console.error('lint:scenes — docs/levels directory does not exist.');
  process.exit(1);
}

const worldArg = process.argv.slice(2).find((a) => a.startsWith('--world='));
const targetWorlds = worldArg
  ? new Set(
      worldArg
        .slice('--world='.length)
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n)),
    )
  : null;

const files = fs
  .readdirSync(levelsDir)
  .filter((f) => /^level_\d{3}_.+\.md$/.test(f))
  .filter((f) => {
    if (!targetWorlds) return true;
    const num = Number(f.slice(6, 9));
    const world = num === 0 ? 0 : Math.ceil(num / 10);
    return targetWorlds.has(world);
  })
  .sort();

if (files.length === 0) {
  console.error('lint:scenes — no level_*.md files found in docs/levels/.');
  process.exit(1);
}

const errors: string[] = [];

for (const file of files) {
  const fullPath = path.join(levelsDir, file);
  const md = fs.readFileSync(fullPath, 'utf8');
  const spec = parseSceneSpec(md, file);

  if (spec.objects.length === 0) {
    errors.push(`${file}: Table 1 (Addressable Object Inventory) is empty.`);
  }

  const hudIds = spec.aliases['@hud'] ?? [];
  if (hudIds.length === 0) {
    errors.push(`${file}: Table 2 must define @hud alias.`);
  }

  if (spec.cues.length < 3) {
    errors.push(`${file}: Table 3 must have at least 3 steps (Martini Glass arc).`);
  }

  if (spec.narrations.length !== spec.cues.length) {
    errors.push(
      `${file}: Table 4 narration count (${spec.narrations.length}) does not match Table 3 cue count (${spec.cues.length}).`,
    );
  }

  const objectIdSet = new Set(spec.objects.map((o) => o.id));

  for (const cue of spec.cues) {
    // Check referenced IDs exist
    for (const id of [...cue.show, ...cue.dim, ...cue.hide]) {
      if (id !== '*' && !objectIdSet.has(id)) {
        errors.push(`${file} step ${cue.step}: unknown Object ID "${id}".`);
      }
    }
    if (cue.camera.kind === 'fit') {
      for (const target of cue.camera.targets) {
        if (!objectIdSet.has(target)) {
          errors.push(`${file} step ${cue.step}: unknown fit() target "${target}".`);
        }
      }
      // Frustum hygiene: @hud must be hidden on every fit(...) step
      const hideSet = new Set(cue.hide);
      for (const hudId of hudIds) {
        if (!hideSet.has(hudId)) {
          errors.push(
            `${file} step ${cue.step}: fit(...) step must include "${hudId}" (@hud) in Hide.`,
          );
        }
      }
    }
  }

  // Martini Glass finale: last step must be Camera: full, Show: *, Dim: -, Hide: -, Animate: reset
  const lastCue = spec.cues[spec.cues.length - 1];
  if (lastCue) {
    if (lastCue.camera.kind !== 'full') {
      errors.push(`${file} final step ${lastCue.step}: Camera must be "full".`);
    }
    if (!lastCue.show.includes('*')) {
      errors.push(`${file} final step ${lastCue.step}: Show must be "*".`);
    }
    if (lastCue.dim.length > 0) {
      errors.push(`${file} final step ${lastCue.step}: Dim must be "-".`);
    }
    if (lastCue.hide.length > 0) {
      errors.push(`${file} final step ${lastCue.step}: Hide must be "-".`);
    }
    if (!lastCue.animate.some((a) => a.primitive === 'reset')) {
      errors.push(`${file} final step ${lastCue.step}: Animate must include "reset".`);
    }
  }

  // Narrative check: 1+ chips, non-empty narrative, non-empty formula tex if present, and mandatory final-step segue
  for (let i = 0; i < spec.narrations.length; i++) {
    const nar = spec.narrations[i];
    if (nar.chips.length === 0) {
      errors.push(`${file} step ${nar.step}: Narration must include at least 1 KaTeX chip.`);
    }
    if (!nar.narrative) {
      errors.push(`${file} step ${nar.step}: Narrative text cannot be empty.`);
    }
    if (nar.formula && !nar.formula.tex.trim()) {
      errors.push(`${file} step ${nar.step}: Formula tex cannot be empty.`);
    }
    if (i === spec.narrations.length - 1 && !nar.segue?.trim()) {
      errors.push(`${file} final step ${nar.step}: Segue cannot be empty on final step.`);
    }
  }
}

if (errors.length > 0) {
  console.error(`lint:scenes FAILED (${errors.length} error(s)):\n${errors.join('\n')}`);
  process.exit(1);
}

console.log(`lint:scenes — Validated ${files.length} Markdown scene spec(s). PASS.`);
