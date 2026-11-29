import { describe, expect, it } from 'vitest';
import { abs, c, sub } from '../../src/math/complex.ts';
import {
  diskToUhp,
  hyperbolicDistanceDisk,
  hyperbolicDistanceUhp,
  mobius,
  primitiveGeodesicLength,
  reduceToModularDomain,
  sampleGeodesicArcUhp,
  uhpToDisk,
} from '../../src/math/hyperbolic.ts';

describe('hyperbolic.ts', () => {
  it('inverts Cayley transform H <-> D and preserves hyperbolic distance', () => {
    const z1 = c(0.3, 1.4);
    const z2 = c(-0.7, 2.1);

    const w1 = uhpToDisk(z1);
    const w2 = uhpToDisk(z2);
    expect(abs(w1)).toBeLessThan(1);
    expect(abs(w2)).toBeLessThan(1);

    expect(abs(sub(diskToUhp(w1), z1))).toBeLessThan(1e-13);
    expect(abs(sub(diskToUhp(w2), z2))).toBeLessThan(1e-13);

    const dUhp = hyperbolicDistanceUhp(z1, z2);
    const dDisk = hyperbolicDistanceDisk(w1, w2);
    expect(dUhp).toBeCloseTo(dDisk, 12);

    // SL_2(Z) Mobius action preserves hyperbolic distance
    const m = [2, 1, 1, 1] as const;
    const mz1 = mobius(m, z1);
    const mz2 = mobius(m, z2);
    expect(hyperbolicDistanceUhp(mz1, mz2)).toBeCloseTo(dUhp, 12);
  });

  it('reduces arbitrary UHP points into the modular fundamental domain', () => {
    const reduced = reduceToModularDomain(c(3.72, 0.18));
    expect(Math.abs(reduced.z.re)).toBeLessThanOrEqual(0.5 + 1e-12);
    expect(abs(reduced.z)).toBeGreaterThanOrEqual(1 - 1e-12);
  });

  it('computes primitive geodesic length and samples semicircular arcs', () => {
    // [[2, 1], [1, 1]] has trace 3
    const { length, norm } = primitiveGeodesicLength(3);
    expect(length).toBeCloseTo(2 * Math.acosh(1.5), 13);
    expect(norm).toBeCloseTo(Math.exp(length), 12);

    const arc = sampleGeodesicArcUhp(-1, 1, 8);
    expect(arc.length).toBe(7);
    for (const pt of arc) {
      expect(abs(pt)).toBeCloseTo(1, 13);
    }
  });
});
