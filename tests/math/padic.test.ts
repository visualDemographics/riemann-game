import { describe, expect, it } from 'vitest';
import {
  adelicProductBreakdown,
  makeRational,
  padicDistance,
  padicNorm,
  padicValuation,
} from '../../src/math/padic.ts';

describe('padic.ts (BigInt exact rationals)', () => {
  it('computes exact valuations and satisfies the ultrametric triangle inequality', () => {
    const r = makeRational(12, 5);
    expect(padicValuation(r, 2)).toBe(2);
    expect(padicValuation(r, 3)).toBe(1);
    expect(padicValuation(r, 5)).toBe(-1);
    expect(padicValuation(r, 7)).toBe(0);

    expect(padicNorm(r, 2)).toBe(0.25);
    expect(padicNorm(r, 5)).toBe(5);

    const x = makeRational(1, 3);
    const y = makeRational(10, 3);
    const z = makeRational(19, 3);
    // |x - z|_3 <= max(|x - y|_3, |y - z|_3)
    expect(padicDistance(x, z, 3)).toBeLessThanOrEqual(
      Math.max(padicDistance(x, y, 3), padicDistance(y, z, 3)),
    );
  });

  it('verifies exact adelic product formula prod_{p <= infty} |x|_p = 1/1', () => {
    const samples = [
      makeRational(12, 5),
      makeRational(-360, 77),
      makeRational(1, 1),
      makeRational(2n ** 60n * 3n ** 12n, 5n ** 25n * 7n ** 4n),
    ];

    for (const s of samples) {
      const breakdown = adelicProductBreakdown(s);
      expect(breakdown.exactProduct).toEqual({ num: 1n, den: 1n });
    }
  });
});
