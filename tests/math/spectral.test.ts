import { describe, expect, it } from 'vitest';
import { c } from '../../src/math/complex.ts';
import { ZETA_ZEROS } from '../../src/math/explicitFormula.ts';
import {
  analyze2x2Matrix,
  empiricalPairCorrelation,
  guePairCorrelation,
  gueWignerSurmise,
  hermitian2x2FromParams,
  nearestNeighborSpacings,
  poissonSpacing,
  unfoldZetaZeros,
} from '../../src/math/spectral.ts';

describe('spectral.ts', () => {
  it('analyzes 2x2 Hermitian matrices and codimension-3 eigenvalue gap', () => {
    const h = hermitian2x2FromParams(3, 1, 2, -1);
    const analysis = analyze2x2Matrix(h.matrix);

    expect(analysis.isHermitian).toBe(true);
    expect(Math.abs(analysis.eigenvalues[0].im)).toBeLessThan(1e-13);
    expect(Math.abs(analysis.eigenvalues[1].im)).toBeLessThan(1e-13);
    expect(analysis.gap).toBeCloseTo(h.gap, 13);
    expect(h.gap).toBeCloseTo(Math.hypot(2, 4, -2), 13);

    const nonHermitian = analyze2x2Matrix({
      a: c(1, 0),
      b: c(1, 0),
      c: c(-1, 0),
      d: c(1, 0),
    });
    expect(nonHermitian.isHermitian).toBe(false);
    expect(Math.abs(nonHermitian.eigenvalues[0].im)).toBeCloseTo(1, 13);
  });

  it('unfolds 200 zeta zeros and detects GUE level repulsion near u = 0', () => {
    const unfolded = unfoldZetaZeros(Array.from(ZETA_ZEROS));
    const spacings = nearestNeighborSpacings(unfolded);
    const mean = spacings.reduce((acc, v) => acc + v, 0) / spacings.length;
    expect(mean).toBeCloseTo(1, 12);

    expect(guePairCorrelation(0)).toBe(0);
    expect(guePairCorrelation(1)).toBeCloseTo(1, 14);
    expect(gueWignerSurmise(0)).toBe(0);
    expect(poissonSpacing(0)).toBe(1);

    const hist = empiricalPairCorrelation(unfolded, 10, 2.5);
    expect(hist.densities[0]).toBeLessThan(0.35);
    expect(hist.densities[hist.densities.length - 1]).toBeGreaterThan(0.5);
  });
});
