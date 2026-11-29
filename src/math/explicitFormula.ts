import zetaZerosData from '../data/generated/zeta_zeros.json';
import primesData from '../data/generated/primes.json';

export interface VonMangoldtEntry {
  readonly n: number;
  readonly p: number;
  readonly k: number;
  readonly weight: number;
}

export const ZETA_ZEROS: Float64Array = Float64Array.from(
  zetaZerosData.zeros.map((z) => z.gamma),
);

export const PRIMES: readonly number[] = primesData.primes;
export const VON_MANGOLDT: readonly VonMangoldtEntry[] = primesData.vonMangoldt;

// Precomputed constants for fast critical-line explicit formula evaluation
const ZERO_COUNT = ZETA_ZEROS.length;
const HALF_INV = new Float64Array(ZERO_COUNT);
const GAMMA_INV = new Float64Array(ZERO_COUNT);
for (let k = 0; k < ZERO_COUNT; k++) {
  const g = ZETA_ZEROS[k];
  const denom = 0.25 + g * g;
  HALF_INV[k] = 1.0 / denom; // 2 * 0.5 / (0.25 + g^2)
  GAMMA_INV[k] = (2.0 * g) / denom;
}

const LN_2PI = Math.log(2 * Math.PI);

/** Exact Chebyshev psi(x) = sum_{p^k <= x} ln(p) using precomputed von Mangoldt table. */
export function exactPsi(x: number): number {
  if (x < 2) return 0;
  let sum = 0;
  for (let i = 0; i < VON_MANGOLDT.length; i++) {
    const entry = VON_MANGOLDT[i];
    if (entry.n > x) break;
    sum += entry.weight;
  }
  return sum;
}

/**
 * Single conjugate-pair oscillatory wave contribution -(x^rho/rho + x^{bar{rho}}/bar{rho})
 * for rho = sigma0 + i*gamma.
 */
export function singleZeroWave(x: number, sigma0: number, gamma: number): number {
  if (x <= 0) return 0;
  const lnx = Math.log(x);
  const amp = (-2 * Math.pow(x, sigma0)) / (sigma0 * sigma0 + gamma * gamma);
  const angle = gamma * lnx;
  return amp * (sigma0 * Math.cos(angle) + gamma * Math.sin(angle));
}

/**
 * Explicit formula approximation for psi(x) using numZeros pairs of zeta zeros.
 * Optionally sabotages the first zero's real part to sigma0 != 0.5 to demonstrate
 * x^sigma0 prime error blowup.
 */
export function explicitPsi(
  x: number,
  numZeros: number,
  options?: {
    readonly sabotageSigma1?: number;
    readonly includeTrivial?: boolean;
  },
): number {
  if (x <= 1) return 0;
  const n = Math.max(0, Math.min(numZeros, ZERO_COUNT));
  const includeTrivial = options?.includeTrivial ?? true;
  const sabotageSigma1 = options?.sabotageSigma1;

  let val = x - LN_2PI;
  if (includeTrivial) {
    val -= 0.5 * Math.log(1 - 1 / (x * x));
  }

  const lnx = Math.log(x);
  const sqrtx = Math.sqrt(x);

  for (let k = 0; k < n; k++) {
    const g = ZETA_ZEROS[k];
    if (k === 0 && sabotageSigma1 !== undefined && sabotageSigma1 !== 0.5) {
      val += singleZeroWave(x, sabotageSigma1, g);
    } else {
      const ang = g * lnx;
      val -= sqrtx * (HALF_INV[k] * Math.cos(ang) + GAMMA_INV[k] * Math.sin(ang));
    }
  }

  return val;
}

/**
 * Hot-loop explicit formula evaluation over a sample grid xs.
 * Designed for 400 samples x 100 zeros in < 4 ms.
 */
export function evaluatePsiGrid(
  xs: Float64Array,
  numZeros: number,
  sabotageSigma1?: number,
): Float64Array {
  const m = xs.length;
  const out = new Float64Array(m);
  const n = Math.max(0, Math.min(numZeros, ZERO_COUNT));
  const hasSabotage = sabotageSigma1 !== undefined && sabotageSigma1 !== 0.5;
  const startIdx = hasSabotage && n > 0 ? 1 : 0;
  const g0 = ZERO_COUNT > 0 ? ZETA_ZEROS[0] : 0;

  for (let i = 0; i < m; i++) {
    const x = xs[i];
    if (x <= 1) {
      out[i] = 0;
      continue;
    }
    const lnx = Math.log(x);
    const sqrtx = Math.sqrt(x);
    let osc = 0;

    if (hasSabotage && n > 0) {
      osc -= singleZeroWave(x, sabotageSigma1!, g0);
    }

    for (let k = startIdx; k < n; k++) {
      const ang = ZETA_ZEROS[k] * lnx;
      osc += HALF_INV[k] * Math.cos(ang) + GAMMA_INV[k] * Math.sin(ang);
    }

    out[i] = x - LN_2PI - 0.5 * Math.log(1 - 1 / (x * x)) - sqrtx * osc;
  }

  return out;
}

/** Riemann-von Mangoldt zero-counting main term N(T) for T > 0. */
export function riemannVonMangoldtN(T: number): number {
  if (T <= 0) return 0;
  return (T / (2 * Math.PI)) * Math.log(T / (2 * Math.PI * Math.E)) + 0.875;
}
