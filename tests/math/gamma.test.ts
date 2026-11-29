import { describe, expect, it } from 'vitest';
import fixtures from '../../src/data/generated/verification_fixtures.json';
import { abs, c, sub } from '../../src/math/complex.ts';
import { gamma, gammaReal, lnGamma } from '../../src/math/gamma.ts';

describe('gamma.ts parity against mpmath (dps=30)', () => {
  it('matches all 30 gammaFixtures within 1e-11 relative error', () => {
    expect(fixtures.gammaFixtures.length).toBe(30);

    for (const f of fixtures.gammaFixtures) {
      const z = c(f.re_in, f.im_in);
      const lnG = lnGamma(z);
      const exactLn = c(f.lnRe, f.lnIm);
      const lnErr = abs(sub(lnG, exactLn));
      // Im(loggamma) can differ by 2*pi*k on branch cuts, so compare exp(lnG) or mod 2*pi
      const g = gamma(z);
      const exactG = c(f.re, f.im);
      const exactMag = abs(exactG);

      if (exactMag > 1e-250) {
        const relErr = abs(sub(g, exactG)) / exactMag;
        expect(relErr, `gamma mismatch at ${f.label}`).toBeLessThan(1e-11);
      } else {
        // High-|t| check in log-space
        expect(Math.abs(lnG.re - exactLn.re), `lnGamma.re mismatch at ${f.label}`).toBeLessThan(1e-11);
        expect(lnErr).toBeLessThan(1e-11);
      }
    }
  });

  it('handles half-integers, poles, and real-axis helper', () => {
    expect(gammaReal(0.5)).toBeCloseTo(Math.sqrt(Math.PI), 13);
    expect(gammaReal(1.5)).toBeCloseTo(0.5 * Math.sqrt(Math.PI), 13);
    expect(gammaReal(-0.5)).toBeCloseTo(-2 * Math.sqrt(Math.PI), 12);
    expect(gammaReal(5)).toBeCloseTo(24, 11);

    expect(gamma(c(0, 0)).re).toBe(Infinity);
    expect(gamma(c(-3, 0)).re).toBe(Infinity);
  });
});
