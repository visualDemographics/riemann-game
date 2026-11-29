import { describe, expect, it } from 'vitest';
import {
  PRIMES,
  VON_MANGOLDT,
  ZETA_ZEROS,
  evaluatePsiGrid,
  exactPsi,
  explicitPsi,
  riemannVonMangoldtN,
  singleZeroWave,
} from '../../src/math/explicitFormula.ts';

describe('explicitFormula.ts', () => {
  it('loads 200 zeros and primes up to 10000', () => {
    expect(ZETA_ZEROS.length).toBe(200);
    expect(PRIMES.length).toBe(1229);
    expect(PRIMES[0]).toBe(2);
    expect(PRIMES[PRIMES.length - 1]).toBe(9973);
    expect(VON_MANGOLDT[0].n).toBe(2);
  });

  it('computes exact Chebyshev psi(x) jumps at prime powers', () => {
    expect(exactPsi(1.5)).toBe(0);
    expect(exactPsi(2)).toBeCloseTo(Math.log(2), 14);
    expect(exactPsi(4)).toBeCloseTo(2 * Math.log(2) + Math.log(3), 14);
    expect(exactPsi(5)).toBeCloseTo(2 * Math.log(2) + Math.log(3) + Math.log(5), 14);
    expect(exactPsi(6)).toBeCloseTo(exactPsi(5), 14);
  });

  it('reconstructs psi(x) with 200 zeros and demonstrates sabotage blowup', () => {
    const x = 19.5;
    const exact = exactPsi(x);
    const approx200 = explicitPsi(x, 200);
    expect(Math.abs(approx200 - exact)).toBeLessThan(0.5);

    // Single zero wave consistency
    const w = singleZeroWave(x, 0.5, ZETA_ZEROS[0]);
    const diff1 = explicitPsi(x, 1) - explicitPsi(x, 0);
    expect(diff1).toBeCloseTo(w, 12);

    // Sabotaging sigma_0 = 0.85 amplifies first zero wave by x^0.35
    const normalOsc = Math.abs(singleZeroWave(50, 0.5, ZETA_ZEROS[0]));
    const sabotagedOsc = Math.abs(singleZeroWave(50, 0.85, ZETA_ZEROS[0]));
    expect(sabotagedOsc).toBeGreaterThan(normalOsc * 3);
  });

  it('evaluates psi(x) over 400 samples x 100 zeros in < 4 ms', () => {
    const xs = new Float64Array(400);
    for (let i = 0; i < 400; i++) {
      xs[i] = 2 + (48 * i) / 399;
    }

    // Warm up JIT once
    evaluatePsiGrid(xs, 100);

    const t0 = performance.now();
    const grid = evaluatePsiGrid(xs, 100);
    const elapsedMs = performance.now() - t0;

    expect(grid.length).toBe(400);
    console.log(`[Benchmark] evaluatePsiGrid(400 samples x 100 zeros): ${elapsedMs.toFixed(3)} ms`);
    expect(elapsedMs).toBeLessThan(4);
  });

  it('evaluates Riemann-von Mangoldt N(T) cleanly', () => {
    expect(riemannVonMangoldtN(0)).toBe(0);
    const n100 = riemannVonMangoldtN(100);
    expect(n100).toBeGreaterThan(28);
    expect(n100).toBeLessThan(31);
  });
});
