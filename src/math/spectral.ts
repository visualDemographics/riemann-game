import {
  type Complex,
  abs,
  add,
  conj,
  csqrt,
  mul,
  scale,
  sub,
} from './complex.ts';

export interface Matrix2x2Analysis {
  readonly trace: Complex;
  readonly det: Complex;
  readonly eigenvalues: readonly [Complex, Complex];
  readonly gap: number;
  readonly isHermitian: boolean;
}

/** Exact eigenvalue analysis of a 2x2 complex matrix [[a, b], [c, d]]. */
export function analyze2x2Matrix(m: {
  readonly a: Complex;
  readonly b: Complex;
  readonly c: Complex;
  readonly d: Complex;
}): Matrix2x2Analysis {
  const trace = add(m.a, m.d);
  const det = sub(mul(m.a, m.d), mul(m.b, m.c));
  const halfTrace = scale(trace, 0.5);
  // Discriminant (a - d)^2 + 4bc
  const diff = sub(m.a, m.d);
  const disc = add(mul(diff, diff), scale(mul(m.b, m.c), 4));
  const halfDiff = scale(csqrt(disc), 0.5);
  const lambda1 = add(halfTrace, halfDiff);
  const lambda2 = sub(halfTrace, halfDiff);

  const tol = 1e-12;
  const isHermitian =
    Math.abs(m.a.im) < tol &&
    Math.abs(m.d.im) < tol &&
    abs(sub(m.b, conj(m.c))) < tol;

  return {
    trace,
    det,
    eigenvalues: [lambda1, lambda2],
    gap: abs(sub(lambda1, lambda2)),
    isHermitian,
  };
}

/**
 * Parameterized 2x2 Hermitian matrix H = [[a, b + ic], [b - ic, d]]
 * with exact codimension-3 eigenvalue gap sqrt((a - d)^2 + 4b^2 + 4c^2).
 */
export function hermitian2x2FromParams(
  a: number,
  d: number,
  b: number,
  c: number,
): {
  readonly matrix: { a: Complex; b: Complex; c: Complex; d: Complex };
  readonly eigenvalues: readonly [number, number];
  readonly gap: number;
} {
  const halfTrace = 0.5 * (a + d);
  const gap = Math.hypot(a - d, 2 * b, 2 * c);
  const halfGap = 0.5 * gap;
  return {
    matrix: {
      a: { re: a, im: 0 },
      b: { re: b, im: c },
      c: { re: b, im: -c },
      d: { re: d, im: 0 },
    },
    eigenvalues: [halfTrace - halfGap, halfTrace + halfGap],
    gap,
  };
}

/**
 * Smooth unfolding of zeta zero ordinates gamma_k -> tilde{gamma}_k
 * using the Riemann-von Mangoldt asymptotic density N(T) ~ (T / 2pi) ln(T / 2pi e).
 */
export function unfoldZetaZeros(gammas: readonly number[]): number[] {
  const twoPi = 2 * Math.PI;
  const twoPiE = twoPi * Math.E;
  return gammas.map((g) => (g <= 0 ? 0 : (g / twoPi) * Math.log(g / twoPiE)));
}

/** Consecutive nearest-neighbor spacings normalized to unit mean. */
export function nearestNeighborSpacings(unfolded: readonly number[]): number[] {
  if (unfolded.length < 2) return [];
  const diffs: number[] = [];
  let sum = 0;
  for (let i = 1; i < unfolded.length; i++) {
    const d = unfolded[i] - unfolded[i - 1];
    diffs.push(d);
    sum += d;
  }
  const mean = sum / diffs.length;
  return mean > 0 ? diffs.map((d) => d / mean) : diffs;
}

/** Montgomery-Odlyzko GUE 2-point pair correlation: 1 - (sin(pi*u)/(pi*u))^2. */
export function guePairCorrelation(u: number): number {
  if (Math.abs(u) < 1e-8) return 0;
  const x = Math.PI * u;
  const sinc = Math.sin(x) / x;
  return 1 - sinc * sinc;
}

/** GUE Wigner surmise for nearest-neighbor spacing p(s) = (32/pi^2) s^2 e^(-4s^2/pi). */
export function gueWignerSurmise(s: number): number {
  if (s < 0) return 0;
  return (32 / (Math.PI * Math.PI)) * s * s * Math.exp((-4 / Math.PI) * s * s);
}

/** Poisson nearest-neighbor spacing p(s) = e^(-s). */
export function poissonSpacing(s: number): number {
  return s < 0 ? 0 : Math.exp(-s);
}

/** Empirical pair correlation histogram over unfolded levels on [0, uMax]. */
export function empiricalPairCorrelation(
  unfolded: readonly number[],
  bins: number,
  uMax: number,
): { centers: number[]; densities: number[] } {
  const counts = new Float64Array(bins);
  const binWidth = uMax / bins;
  const n = unfolded.length;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const diff = unfolded[j] - unfolded[i];
      if (diff >= uMax) break;
      const binIdx = Math.floor(diff / binWidth);
      if (binIdx >= 0 && binIdx < bins) {
        counts[binIdx] += 1;
      }
    }
  }

  const centers: number[] = [];
  const densities: number[] = [];
  // Normalize by average pair density: for N unfolded levels of unit mean density,
  // expected pairs in a bin of width binWidth is roughly (N - u) * binWidth.
  for (let b = 0; b < bins; b++) {
    const center = (b + 0.5) * binWidth;
    centers.push(center);
    const effectiveN = Math.max(1, n - center);
    densities.push(counts[b] / (effectiveN * binWidth));
  }

  return { centers, densities };
}
