import { describe, expect, it } from 'vitest';
import fixtures from '../../src/data/generated/verification_fixtures.json';
import zerosData from '../../src/data/generated/zeta_zeros.json';
import { abs, c, sub } from '../../src/math/complex.ts';
import {
  dirichletLChi4,
  dirichletPartialChain,
  etaPartialChain,
  hardyZ,
  xi,
  zeta,
} from '../../src/math/zeta.ts';

describe('zeta.ts parity against mpmath (dps=30)', () => {
  it('matches all 100 cross-plane zetaFixtures (< 1e-8 relative error on critical strip)', () => {
    expect(fixtures.zetaFixtures.length).toBe(100);

    for (const f of fixtures.zetaFixtures) {
      const s = c(f.sigma, f.t);
      const approx = zeta(s);
      const exact = c(f.re, f.im);
      const err = abs(sub(approx, exact));
      const exactMag = abs(exact);

      if (exactMag < 1e-6) {
        // At zeta zeros (critical-line or trivial zeros), verify absolute error
        expect(err, `abs error at zero ${f.label}`).toBeLessThan(1e-10);
      } else {
        const relErr = err / exactMag;
        expect(relErr, `rel error at ${f.label}`).toBeLessThan(1e-8);
      }
    }
  });

  it('matches all 20 xiFixtures and preserves xi(s) = xi(1 - s)', () => {
    expect(fixtures.xiFixtures.length).toBe(20);

    for (const f of fixtures.xiFixtures) {
      const s = c(f.sigma, f.t);
      const approx = xi(s);
      const exact = c(f.re, f.im);
      const err = abs(sub(approx, exact));
      const exactMag = abs(exact);

      if (exactMag < 1e-6) {
        expect(err).toBeLessThan(1e-10);
      } else {
        expect(err / exactMag).toBeLessThan(1e-8);
      }

      const reflected = xi(c(1 - f.sigma, -f.t));
      expect(abs(sub(approx, reflected))).toBeLessThan(1e-10 * Math.max(1, exactMag));
    }
  });

  it('evaluates Hardy Z(t) with sign changes across the first 5 zeros', () => {
    for (let k = 0; k < 5; k++) {
      const g = zerosData.zeros[k].gamma;
      const left = hardyZ(g - 0.05);
      const right = hardyZ(g + 0.05);
      expect(left * right, `missing sign change around zero #${k + 1}`).toBeLessThan(0);
    }
  });

  it('provides partial polygonal chains and accurate L(1, chi_4) = pi/4', () => {
    const zChain = dirichletPartialChain(c(0.5, 10), 10);
    const eChain = etaPartialChain(c(0.5, 10), 10);
    expect(zChain.length).toBe(11);
    expect(eChain.length).toBe(11);
    expect(zChain[0]).toEqual({ re: 0, im: 0 });
    expect(zChain[1]).toEqual({ re: 1, im: 0 });

    const l1 = dirichletLChi4(c(1, 0));
    expect(l1.re).toBeCloseTo(Math.PI / 4, 12);
    expect(Math.abs(l1.im)).toBeLessThan(1e-14);
  });
});
