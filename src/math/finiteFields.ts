import {
  type Complex,
  ZERO,
  abs,
  c,
  cpowRealBase,
  div,
  neg,
} from './complex.ts';

export interface EllipticCurveAnalysis {
  readonly q: number;
  readonly a: number;
  readonly b: number;
  readonly countFq: number;
  readonly countFq2: number;
  readonly traceAq: number;
  readonly hasseBound: number;
  readonly passesHasse: boolean;
  readonly localPoly: readonly [number, number, number]; // [1, -a_q, q]
  readonly frobeniusRoots: readonly [Complex, Complex];
  readonly zetaZerosInT: readonly [Complex, Complex];
}

export function mod(n: number, p: number): number {
  return ((n % p) + p) % p;
}

export function modPow(base: number, exp: number, p: number): number {
  let res = 1n;
  let b = BigInt(mod(base, p));
  let e = BigInt(exp);
  const bp = BigInt(p);
  while (e > 0n) {
    if ((e & 1n) === 1n) res = (res * b) % bp;
    b = (b * b) % bp;
    e >>= 1n;
  }
  return Number(res);
}

export function legendreSymbol(n: number, p: number): -1 | 0 | 1 {
  const m = mod(n, p);
  if (m === 0) return 0;
  const r = modPow(m, (p - 1) / 2, p);
  return r === 1 ? 1 : -1;
}

export function findQuadraticNonResidue(p: number): number {
  for (let x = 2; x < p; x++) {
    if (legendreSymbol(x, p) === -1) return x;
  }
  throw new RangeError(`No quadratic non-residue found for p=${p}`);
}

export function isSmoothWeierstrass(q: number, a: number, b: number): boolean {
  const disc = mod(4 * a * a * a + 27 * b * b, q);
  return disc !== 0;
}

/** Exact integer point count #E(F_q) including point at infinity. */
export function countEllipticCurveFq(q: number, a: number, b: number): number {
  let count = 1;
  for (let x = 0; x < q; x++) {
    const rhs = mod(x * x * x + a * x + b, q);
    count += 1 + legendreSymbol(rhs, q);
  }
  return count;
}

type Fq2 = readonly [bigint, bigint];

function fq2Add(x: Fq2, y: Fq2, q: bigint): Fq2 {
  return [(x[0] + y[0]) % q, (x[1] + y[1]) % q];
}

function fq2Mul(x: Fq2, y: Fq2, eta: bigint, q: bigint): Fq2 {
  return [
    (x[0] * y[0] + ((x[1] * y[1]) % q) * eta) % q,
    (x[0] * y[1] + x[1] * y[0]) % q,
  ];
}

function fq2Pow(base: Fq2, exp: bigint, eta: bigint, q: bigint): Fq2 {
  let res: Fq2 = [1n, 0n];
  let b = base;
  let e = exp;
  while (e > 0n) {
    if ((e & 1n) === 1n) res = fq2Mul(res, b, eta, q);
    b = fq2Mul(b, b, eta, q);
    e >>= 1n;
  }
  return res;
}

/** Exact integer point count #E(F_{q^2}) using BigInt arithmetic in F_q[u]/(u^2 - eta). */
export function countEllipticCurveFq2(q: number, a: number, b: number): number {
  const bq = BigInt(q);
  const ba = BigInt(mod(a, q));
  const bb = BigInt(mod(b, q));
  const eta = BigInt(findQuadraticNonResidue(q));
  const exp = (bq * bq - 1n) / 2n;

  let count = 1;
  for (let x0 = 0n; x0 < bq; x0++) {
    for (let x1 = 0n; x1 < bq; x1++) {
      const x: Fq2 = [x0, x1];
      const x2 = fq2Mul(x, x, eta, bq);
      const x3 = fq2Mul(x2, x, eta, bq);
      const ax: Fq2 = [(ba * x0) % bq, (ba * x1) % bq];
      const rhs = fq2Add(fq2Add(x3, ax, bq), [bb, 0n], bq);
      if (rhs[0] === 0n && rhs[1] === 0n) {
        count += 1;
      } else {
        const leg = fq2Pow(rhs, exp, eta, bq);
        if (leg[0] === 1n && leg[1] === 0n) {
          count += 2;
        }
      }
    }
  }
  return count;
}

/**
 * Full Frobenius / Weil conjecture analysis for smooth y^2 = x^3 + ax + b over F_q.
 * Computes exact #E(F_q), #E(F_{q^2}), trace a_q, Frobenius eigenvalues alpha_i
 * (satisfying |alpha_i| = sqrt(q)), and local zeta roots T_i = 1 / alpha_i.
 */
export function analyzeEllipticCurve(q: number, a: number, b: number): EllipticCurveAnalysis {
  if (!isSmoothWeierstrass(q, a, b)) {
    throw new RangeError(`Singular Weierstrass curve mod ${q}: a=${a}, b=${b}`);
  }
  const countFq = countEllipticCurveFq(q, a, b);
  const countFq2 = countEllipticCurveFq2(q, a, b);
  const traceAq = q + 1 - countFq;
  const hasseBound = 2 * Math.sqrt(q);
  const passesHasse = Math.abs(traceAq) <= hasseBound + 1e-12;

  // alpha^2 - a_q * alpha + q = 0 => disc = a_q^2 - 4q <= 0
  const disc = traceAq * traceAq - 4 * q;
  const halfA = traceAq * 0.5;
  const imagPart = Math.sqrt(Math.max(0, -disc)) * 0.5;
  const alpha1: Complex = disc <= 0 ? c(halfA, imagPart) : c(halfA + Math.sqrt(disc) * 0.5, 0);
  const alpha2: Complex = disc <= 0 ? c(halfA, -imagPart) : c(halfA - Math.sqrt(disc) * 0.5, 0);

  const t1 = abs(alpha1) > 0 ? div(c(1, 0), alpha1) : ZERO;
  const t2 = abs(alpha2) > 0 ? div(c(1, 0), alpha2) : ZERO;

  return {
    q,
    a,
    b,
    countFq,
    countFq2,
    traceAq,
    hasseBound,
    passesHasse,
    localPoly: [1, -traceAq, q],
    frobeniusRoots: [alpha1, alpha2],
    zetaZerosInT: [t1, t2],
  };
}

/** Conformal change of variables T = q^(-s) mapping Re(s) = 1/2 to |T| = q^(-1/2). */
export function conformalMapStoT(s: Complex, q: number): Complex {
  return cpowRealBase(q, neg(s));
}
