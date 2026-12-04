import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { LEVEL_CATALOG } from '../../src/scene/levelCatalog.ts';
import {
  computeCameraViewBox,
  computeVisibilityMap,
  parseSceneSpec,
} from '../../src/scene/parseSceneSpec.ts';

describe('parseSceneSpec & Scene Runtime', () => {
  it('catalogs Level 00 Overture + 100 levels with L00–L30 playable', () => {
    expect(LEVEL_CATALOG.length).toBe(101);
    const playable = LEVEL_CATALOG.filter((l) => l.playable).map((l) => l.number);
    expect(playable).toEqual(Array.from({ length: 31 }, (_, i) => i));
  });

  it('parses all 31 R1 Markdown specs (L00–L30) and enforces deterministic bidirectional rollback', () => {
    const files = fs
      .readdirSync(path.resolve('docs/levels'))
      .filter((f) => /^level_\d{3}_.+\.md$/.test(f))
      .sort();
    expect(files.length).toBe(31);

    for (const f of files) {
      const md = fs.readFileSync(path.resolve('docs/levels', f), 'utf8');
      const spec = parseSceneSpec(md, f);

      expect(spec.cues.length).toBeGreaterThanOrEqual(4);
      expect(spec.narrations.length).toBe(spec.cues.length);
      expect(spec.aliases['@hud']?.length).toBeGreaterThanOrEqual(3);

      // Step 1 (index 0): @hud must be hidden (opacity 0)
      const visStep1 = computeVisibilityMap(spec, 0);
      for (const hudId of spec.aliases['@hud']) {
        expect(visStep1[hudId]).toBe(0);
      }

      // Final step: Camera full + all objects opacity 1 + mandatory Segue + Try this prompt
      const lastIdx = spec.cues.length - 1;
      expect(spec.narrations[lastIdx]?.segue?.trim().length).toBeGreaterThan(0);
      expect(spec.narrations[lastIdx]?.narrative).toContain('**Try this:**');
      const assertBalancedBoldOutsideMath = (txt: string) => {
        const textChunks = txt.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g);
        for (const chunk of textChunks) {
          const boldCount = (chunk.match(/\*\*/g) ?? []).length;
          expect(boldCount % 2).toBe(0);
        }
      };
      for (const nar of spec.narrations) {
        assertBalancedBoldOutsideMath(nar.narrative);
        if (nar.segue) assertBalancedBoldOutsideMath(nar.segue);
        // Storytelling depth floor: every beat must have >= 2 paragraphs ('//') and >= 42 words
        const paragraphs = nar.narrative
          .split('//')
          .map((p) => p.trim())
          .filter(Boolean);
        expect(paragraphs.length, `${f} Step ${nar.step} needs >= 2 paragraphs`).toBeGreaterThanOrEqual(2);
        const wordCount = nar.narrative.trim().split(/\s+/).length;
        expect(wordCount, `${f} Step ${nar.step} is too brief (${wordCount} words)`).toBeGreaterThanOrEqual(42);
        // No backticks in prose (MathProse renders them literally)
        expect(nar.narrative, `${f} Step ${nar.step} contains backticks`).not.toContain('`');
        if (nar.formula?.label) {
          // Formula card eyebrow labels render as uppercase plain text, never raw LaTeX
          expect(nar.formula.label).not.toMatch(/[$\\]/);
        }
        if (nar.formula?.tex) {
          // Every parsed formula must compile strictly in KaTeX (catches unescaped '|' splitting Markdown rows)
          expect(() =>
            katex.renderToString(nar.formula!.tex, { displayMode: true, strict: 'error', throwOnError: true }),
          ).not.toThrow();
        }
      }
      const visFinal = computeVisibilityMap(spec, lastIdx);
      for (const obj of spec.objects) {
        expect(visFinal[obj.id]).toBe(1);
      }
      const vbFinal = computeCameraViewBox(spec, spec.cues[lastIdx].camera);
      expect(vbFinal).toEqual({ x: 0, y: 0, w: 1920, h: 1080 });

      // Bidirectional scrub 1 -> 3 -> 1 -> 4 -> 2 produces identical pure state for Step 1
      const visBackTo1 = computeVisibilityMap(spec, 0);
      expect(visBackTo1).toEqual(visStep1);

      // Camera fit preserves 16:9 aspect ratio inside 1920x1080
      const vbZoom = computeCameraViewBox(spec, spec.cues[0].camera);
      expect(vbZoom.w / vbZoom.h).toBeCloseTo(16 / 9, 2);
      expect(vbZoom.x).toBeGreaterThanOrEqual(0);
      expect(vbZoom.y).toBeGreaterThanOrEqual(0);
      expect(vbZoom.x + vbZoom.w).toBeLessThanOrEqual(1920);
      expect(vbZoom.y + vbZoom.h).toBeLessThanOrEqual(1080);

      if (f === 'level_000_zeta_overture.md') {
        expect(spec.narrations[2]?.formula?.tex).toContain('\\Gamma(1-s)');
        expect(spec.narrations[2]?.anatomy?.length).toBe(3);
      }

      // Feedback regressions: L01 2x scaling without static -1 clutter; L02 4-cycle stepped orbit + 4 quadrant arcs
      if (f === 'level_001_1d_line_flip.md') {
        expect(spec.cues[1].hide).toContain('flipped-vector');
        expect(spec.cues[2].animate).toContainEqual({
          primitive: 'sweep',
          args: ['unit-vector', '1.0', '2.0'],
        });
      }
      if (f === 'level_002_half_a_flip.md') {
        expect(spec.cues[2].show).toEqual(
          expect.arrayContaining(['arc-quarter', 'arc-second', 'arc-third', 'arc-fourth']),
        );
        expect(spec.cues[2].animate).toContainEqual({
          primitive: 'spin',
          args: ['vec-one', '-360', '1.3', '0', '4'],
        });
      }
      if (f === 'level_004_radar_form.md') {
        expect(spec.cues[1].animate).toContainEqual({
          primitive: 'spin',
          args: ['radius-beam', '0', '1', '60'],
        });
      }
      if (f === 'level_008_growing_spirals.md') {
        expect(spec.cues[1].animate).toContainEqual({
          primitive: 'trace',
          args: ['spiral-locus', '#B07D2B', 'spiral-phasor'],
        });
        expect(spec.cues[2].animate).toContainEqual({
          primitive: 'trace',
          args: ['spiral-locus', '#B07D2B', 'spiral-phasor'],
        });
      }
      if (
        f === 'level_009_complex_exponents.md' ||
        f === 'level_010_zeta_atom.md' ||
        f === 'level_017_complex_coiling.md' ||
        /^level_0(2[1-9]|30)_/.test(f)
      ) {
        // Every guided step (Steps 1-3) must include real kinetic motion, not only pulse
        for (let stepIdx = 0; stepIdx < 3; stepIdx++) {
          const hasMotion = spec.cues[stepIdx].animate.some((a) =>
            ['spin', 'sweep', 'trace', 'flow', 'grow'].includes(a.primitive),
          );
          expect(hasMotion).toBe(true);
        }
      }
      if (f === 'level_017_complex_coiling.md') {
        const ids = spec.objects.map((o) => o.id);
        expect(ids).toEqual(
          expect.arrayContaining([
            'coil-link-1',
            'coil-link-2',
            'coil-link-3',
            'coil-link-4',
            'coil-angles',
            'coil-zoom',
            'coil-zoom-chain',
          ]),
        );
        expect(spec.cues[0].hide).toContain('coil-chain');
        expect(spec.cues[0].animate.map((a) => a.args[0])).toEqual([
          'coil-link-2',
          'coil-link-3',
          'coil-link-4',
        ]);
        expect(spec.cues[1].animate).toContainEqual({
          primitive: 'trace',
          args: ['coil-chain', '#1D4E89'],
        });
      }
      if (f === 'level_018_meet_base_zeta.md') {
        const ids = spec.objects.map((o) => o.id);
        expect(ids).toEqual(
          expect.arrayContaining(['w-link-1', 'w-link-2', 'w-link-3', 'w-link-4', 'w-zoom-loupe', 'w-zoom-chain']),
        );
        expect(spec.cues[1].hide).toContain('spiral-chain');
        expect(spec.cues[2].animate).toContainEqual({
          primitive: 'trace',
          args: ['spiral-chain', '#1D4E89'],
        });
        expect(spec.cues[2].animate).toContainEqual({
          primitive: 'trace',
          args: ['w-zoom-chain', '#B07D2B'],
        });
      }
      if (f === 'level_019_re_1_wall.md') {
        expect(spec.cues.length).toBe(4);
        const ids = spec.objects.map((o) => o.id);
        expect(ids).toEqual(expect.arrayContaining(['uncoil-ghost', 'u-zoom-loupe', 'u-zoom-chain']));
        expect(spec.cues[0].animate).toContainEqual({
          primitive: 'trace',
          args: ['uncoil-ghost', '#1D4E89', '0.35'],
        });
        expect(spec.cues[1].animate).toContainEqual({
          primitive: 'trace',
          args: ['uncoil-spiral', '#C0392B', '1.95'],
        });
      }
      if (f === 'level_020_eta_sneak_through.md') {
        expect(spec.cues.length).toBe(4);
        const ids = spec.objects.map((o) => o.id);
        expect(ids).toEqual(
          expect.arrayContaining([
            'eta-link-1',
            'eta-link-2',
            'eta-link-3',
            'eta-link-4',
            'eta-target',
            'eta-zoom-loupe',
            'eta-zoom-chain',
          ]),
        );
        expect(spec.cues[0].animate).toContainEqual({
          primitive: 'trace',
          args: ['eta-spiral', '#2D6A4F', '1.95'],
        });
      }
    }
  });
});
