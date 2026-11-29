import {
  type Complex,
  ONE,
  ZERO,
  abs,
  add,
  c,
  cexp,
  cln,
  conj,
  cpowRealBase,
  csin,
  div,
  fromPolar,
  mul,
  scale,
  sub,
} from './complex.ts';
import { gamma, lnGamma, lnGammaReal } from './gamma.ts';

const LN_2 = Math.LN2;
const LN_4 = 2 * Math.LN2;
const LN_PI = Math.log(Math.PI);

const borweinCache = new Map<number, Float64Array>();

/**
 * Precompute normalized Borwein weights w[k] = tail[k] / d_n in (0, 1]
 * using log-space scaling and backward suffix summation to eliminate
 * Float64 overflow and subtractive cancellation.
 */
function getBorweinWeights(n: number): Float64Array {
  const cached = borweinCache.get(n);
  if (cached) return cached;

  const logTerms = new Float64Array(n + 1);
  let maxLog = -Infinity;
  const lnN = Math.log(n);

  for (let i = 0; i <= n; i++) {
    const lt =
      lnN +
      lnGammaReal(n + i) +
      i * LN_4 -
      lnGammaReal(n - i + 1) -
      lnGammaReal(2 * i + 1);
    logTerms[i] = lt;
    if (lt > maxLog) maxLog = lt;
  }

  const scaled = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) {
    scaled[i] = Math.exp(logTerms[i] - maxLog);
  }

  // Backward suffix sums: tail[k] = sum_{j=k+1..n} scaled[j]
  const tail = new Float64Array(n);
  let suffix = 0;
  for (let k = n - 1; k >= 0; k--) {
    suffix += scaled[k + 1];
    tail[k] = suffix;
  }
  const dn = scaled[0] + tail[0];

  const weights = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    weights[k] = tail[k] / dn;
  }

  borweinCache.set(n, weights);
  return weights;
}

function chooseBorweinN(t: number): number {
  const raw = Math.ceil(0.95 * Math.abs(t) + 18);
  return Math.max(24, Math.ceil(raw / 8) * 8);
}

/**
 * Dirichlet eta function eta(s) = sum_{n=1}^infty (-1)^(n-1) n^(-s)
 * via adaptive log-space normalized Borwein acceleration.
 */
export function eta(s: Complex): Complex {
  const n = chooseBorweinN(s.im);
  const weights = getBorweinWeights(n);

  let sumRe = 0;
  let sumIm = 0;

  for (let k = 0; k < n; k++) {
    const sign = (k & 1) === 0 ? 1 : -1;
    const w = sign * weights[k];
    const lnK = Math.log(k + 1);
    const mag = w * Math.exp(-s.re * lnK);
    const ang = -s.im * lnK;
    sumRe += mag * Math.cos(ang);
    sumIm += mag * Math.sin(ang);
  }

  return { re: sumRe, im: sumIm };
}

/**
 * Log-space ln(sin(pi * s / 2)) for Im(s) > 0 to avoid Float64 overflow.
 */
function lnSinHalfPi(s: Complex): Complex {
  // sin(pi*s/2) = (e^(i*pi*s/2) - e^(-i*pi*s/2)) / (2i)
  // For Im(s) > 0: -ln(2) + i*pi/2 - i*pi*s/2 + ln(1 - e^(i*pi*s))
  const iPiS = c(-Math.PI * s.im, Math.PI * s.re);
  const correction = cln(sub(ONE, cexp(iPiS)));
  const main = c(
    -LN_2 + 0.5 * Math.PI * s.im,
    0.5 * Math.PI - 0.5 * Math.PI * s.re,
  );
  return add(main, correction);
}

/**
 * Functional-equation factor chi(s) = 2^s * pi^(s-1) * sin(pi*s/2) * Gamma(1 - s)
 * computed in log-space for |Im(s)| > 25 so ±(pi/2)*t cancel analytically.
 */
export function chi(s: Complex): Complex {
  if (s.im < 0) {
    return conj(chi(conj(s)));
  }
  if (s.im <= 25) {
    const twoS = cpowRealBase(2, s);
    const piSm1 = cpowRealBase(Math.PI, sub(s, ONE));
    const sinTerm = csin(scale(s, Math.PI / 2));
    const gamTerm = gamma(sub(ONE, s));
    return mul(mul(twoS, piSm1), mul(sinTerm, gamTerm));
  }

  const logChi = add(
    add(scale(s, LN_2), scale(sub(s, ONE), LN_PI)),
    add(lnSinHalfPi(s), lnGamma(sub(ONE, s))),
  );
  return cexp(logChi);
}

function zetaViaEta(s: Complex): Complex {
  const denom = sub(ONE, cpowRealBase(2, sub(ONE, s)));
  return div(eta(s), denom);
}

/**
 * Riemann zeta function zeta(s) across the entire complex plane.
 * Uses Borwein-accelerated eta(s) on Re(s) >= 0.5 (away from fake poles of 1 - 2^(1-s))
 * and the log-space functional equation zeta(s) = chi(s) * zeta(1 - s) elsewhere.
 */
export function zeta(s: Complex): Complex {
  if (abs(s) < 1e-14) {
    return { re: -0.5, im: 0 };
  }
  if (abs(sub(s, ONE)) < 1e-14) {
    return { re: Infinity, im: NaN };
  }
  if (s.im === 0 && s.re < 0 && Number.isInteger(s.re) && Math.abs(s.re) % 2 === 0) {
    return ZERO;
  }

  const denom = sub(ONE, cpowRealBase(2, sub(ONE, s)));
  if (s.re < 0.5 || abs(denom) < 1e-5) {
    return mul(chi(s), zetaViaEta(sub(ONE, s)));
  }
  return div(eta(s), denom);
}

/**
 * Completed zeta function xi(s) = 1/2 * s * (s - 1) * pi^(-s/2) * Gamma(s/2) * zeta(s).
 * Satisfies xi(s) = xi(1 - s) and evaluates cleanly at removable singularities s = 0, 1.
 */
export function xi(s: Complex): Complex {
  if (abs(sub(s, ONE)) < 1e-12 || abs(s) < 1e-12) {
    return { re: 0.5, im: 0 };
  }
  if (s.re < 0.5) {
    return xi(sub(ONE, s));
  }
  const halfS = scale(s, 0.5);
  const prefactor = scale(mul(s, sub(s, ONE)), 0.5);
  const archimedean = cexp(sub(lnGamma(halfS), scale(halfS, LN_PI)));
  return mul(mul(prefactor, archimedean), zeta(s));
}

/** Riemann-Siegel theta(t) = Im(lnGamma(1/4 + i*t/2)) - (t/2)*ln(pi). */
export function riemannSiegelTheta(t: number): number {
  return lnGamma(c(0.25, t * 0.5)).im - 0.5 * t * LN_PI;
}

/** Hardy Z-function Z(t) = Re(e^(i*theta(t)) * zeta(1/2 + i*t)), real-valued on critical line. */
export function hardyZ(t: number): number {
  const th = riemannSiegelTheta(t);
  return mul(fromPolar(1, th), zeta(c(0.5, t))).re;
}

/** Cumulative polygonal chain S_0=0, S_1, ..., S_maxN for sum n^(-s). */
export function dirichletPartialChain(s: Complex, maxN: number): Complex[] {
  const chain: Complex[] = [ZERO];
  let accRe = 0;
  let accIm = 0;
  for (let n = 1; n <= maxN; n++) {
    const lnn = Math.log(n);
    const mag = Math.exp(-s.re * lnn);
    const ang = -s.im * lnn;
    accRe += mag * Math.cos(ang);
    accIm += mag * Math.sin(ang);
    chain.push({ re: accRe, im: accIm });
  }
  return chain;
}

/** Cumulative polygonal chain E_0=0, E_1, ..., E_maxN for sum (-1)^(n-1) n^(-s). */
export function etaPartialChain(s: Complex, maxN: number): Complex[] {
  const chain: Complex[] = [ZERO];
  let accRe = 0;
  let accIm = 0;
  for (let n = 1; n <= maxN; n++) {
    const sign = (n & 1) === 1 ? 1 : -1;
    const lnn = Math.log(n);
    const mag = sign * Math.exp(-s.re * lnn);
    const ang = -s.im * lnn;
    accRe += mag * Math.cos(ang);
    accIm += mag * Math.sin(ang);
    chain.push({ re: accRe, im: accIm });
  }
  return chain;
}

/**
 * Dirichlet L-function for the non-principal mod-4 character chi_4:
 * L(s, chi_4) = sum_{k=0}^infty (-1)^k (2k+1)^(-s), accelerated via Borwein weights.
 */
export function dirichletLChi4(s: Complex): Complex {
  const n = chooseBorweinN(s.im);
  const weights = getBorweinWeights(n);

  let sumRe = 0;
  let sumIm = 0;
  for (let k = 0; k < n; k++) {
    const sign = (k & 1) === 0 ? 1 : -1;
    const w = sign * weights[k];
    const lnOdd = Math.log(2 * k + 1);
    const mag = w * Math.exp(-s.re * lnOdd);
    const ang = -s.im * lnOdd;
    sumRe += mag * Math.cos(ang);
    sumIm += mag * Math.sin(ang);
  }
  return { re: sumRe, im: sumIm };
}
