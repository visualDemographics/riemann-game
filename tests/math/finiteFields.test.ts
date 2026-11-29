import { describe, expect, it } from 'vitest';
import fixtures from '../../src/data/generated/verification_fixtures.json';
import { abs, c } from '../../src/math/complex.ts';
import {
  analyzeEllipticCurve,
  conformalMapStoT,
  countEllipticCurveFq,
  countEllipticCurveFq2,
  isSmoothWeierstrass,
} from '../../src/math/finiteFields.ts';

describe('finiteFields.ts parity and Weil bounds', () => {
  it('matches all 12 ellipticFixtures with exact integer equality and Weil root norms', () => {
    expect(fixtures.ellipticFixtures.length).toBe(12);

    for (const f of fixtures.ellipticFixtures) {
      expect(isSmoothWeierstrass(f.q, f.a, f.b)).toBe(true);
      expect(countEllipticCurveFq(f.q, f.a, f.b)).toBe(f.countFq);
      expect(countEllipticCurveFq2(f.q, f.a, f.b)).toBe(f.countFq2);

      const analysis = analyzeEllipticCurve(f.q, f.a, f.b);
      expect(analysis.traceAq).toBe(f.traceAq);
      expect(analysis.passesHasse).toBe(true);
      expect(Math.abs(analysis.traceAq)).toBeLessThanOrEqual(2 * Math.sqrt(f.q));

      // Weil identity: #E(F_{q^2}) = q^2 + 1 - (a_q^2 - 2q)
      expect(analysis.countFq2).toBe(f.q * f.q + 1 - (f.traceAq * f.traceAq - 2 * f.q));

      // Both Frobenius roots lie strictly on |alpha_i| = sqrt(q)
      const sqrtQ = Math.sqrt(f.q);
      expect(abs(analysis.frobeniusRoots[0])).toBeCloseTo(sqrtQ, 12);
      expect(abs(analysis.frobeniusRoots[1])).toBeCloseTo(sqrtQ, 12);

      // Reciprocal zeta zeros lie on |T_i| = 1 / sqrt(q)
      expect(abs(analysis.zetaZerosInT[0])).toBeCloseTo(1 / sqrtQ, 12);
    }
  });

  it('maps critical line Re(s) = 1/2 to circle |T| = q^(-1/2) under T = q^(-s)', () => {
    for (const q of [5, 7, 11, 13]) {
      const t = conformalMapStoT(c(0.5, 4.2), q);
      expect(abs(t)).toBeCloseTo(1 / Math.sqrt(q), 13);
    }
  });

  it('exhaustively verifies Hasse bound and Weil circle |alpha| = sqrt(q) for all smooth curves over F_5, F_7, F_11, F_13', () => {
    let smoothCount = 0;
    for (const q of [5, 7, 11, 13]) {
      const sqrtQ = Math.sqrt(q);
      for (let a = 0; a < q; a++) {
        for (let b = 0; b < q; b++) {
          if (!isSmoothWeierstrass(q, a, b)) continue;
          smoothCount++;
          const res = analyzeEllipticCurve(q, a, b);
          expect(res.passesHasse).toBe(true);
          expect(Math.abs(res.traceAq)).toBeLessThanOrEqual(2 * sqrtQ + 1e-12);
          expect(abs(res.frobeniusRoots[0])).toBeCloseTo(sqrtQ, 11);
          expect(abs(res.frobeniusRoots[1])).toBeCloseTo(sqrtQ, 11);
          expect(abs(res.zetaZerosInT[0])).toBeCloseTo(1 / sqrtQ, 11);
        }
      }
    }
    expect(smoothCount).toBeGreaterThan(200);
  });
});
