import {
  type Complex,
  ONE,
  add,
  c,
  cexp,
  cln,
  conj,
  csin,
  div,
  mul,
  scale,
  sub,
} from './complex.ts';

// Godfrey's g = 7, 9-term Lanczos coefficients
const LANCZOS_G = 7;
const LANCZOS_P = [
  0.99999999999980993,
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7,
] as const;

const HALF_LN_2PI = 0.5 * Math.log(2 * Math.PI);
const LN_PI = Math.log(Math.PI);

/**
 * Compute ln(sin(pi * z)) in log-space without overflow for |Im(z)| > 25.
 * Uses conjugate symmetry for Im(z) < 0.
 */
export function lnSinPi(z: Complex): Complex {
  if (z.im < 0) {
    return conj(lnSinPi(conj(z)));
  }
  if (z.im <= 25) {
    return cln(csin(scale(z, Math.PI)));
  }
  // sin(pi*z) = (e^(i*pi*z) - e^(-i*pi*z)) / (2i)
  // For Im(z) > 0, e^(-i*pi*z) dominates:
  // ln(sin(pi*z)) = -ln(2) + i*pi/2 - i*pi*z + ln(1 - e^(2*i*pi*z))
  const twoIPiZ = c(-2 * Math.PI * z.im, 2 * Math.PI * z.re);
  const correction = cln(sub(ONE, cexp(twoIPiZ)));
  const main = c(
    -Math.LN2 + Math.PI * z.im,
    Math.PI / 2 - Math.PI * z.re,
  );
  return add(main, correction);
}

/**
 * Primary log-Gamma primitive via complex Lanczos (g = 7, 9 terms) + log-space Euler reflection.
 * Prevents Float64 underflow/overflow at high |Im(z)|.
 */
export function lnGamma(z: Complex): Complex {
  if (z.re < 0.5) {
    // Reflection: lnGamma(z) = ln(pi) - ln(sin(pi*z)) - lnGamma(1 - z)
    return sub(sub(c(LN_PI), lnSinPi(z)), lnGamma(sub(ONE, z)));
  }

  const zm1 = sub(z, ONE);
  let x = c(LANCZOS_P[0], 0);
  for (let i = 1; i < LANCZOS_P.length; i++) {
    x = add(x, div(c(LANCZOS_P[i], 0), add(zm1, c(i, 0))));
  }

  const t = add(zm1, c(LANCZOS_G + 0.5, 0));
  const exponent = add(zm1, c(0.5, 0));
  return add(
    sub(add(c(HALF_LN_2PI), mul(exponent, cln(t))), t),
    cln(x),
  );
}

/**
 * Complex Gamma function Gamma(z).
 * Returns { re: Infinity, im: NaN } at non-positive integer poles.
 */
export function gamma(z: Complex): Complex {
  if (z.im === 0 && z.re <= 0 && Number.isInteger(z.re)) {
    return { re: Infinity, im: NaN };
  }
  if (z.re < 0.5 && Math.abs(z.im) <= 25) {
    // Direct reflection preserves exact real sign on negative real axis
    const sinPiZ = csin(scale(z, Math.PI));
    const g1mz = cexp(lnGamma(sub(ONE, z)));
    return div(c(Math.PI, 0), mul(sinPiZ, g1mz));
  }
  return cexp(lnGamma(z));
}

/** Fast real-axis ln(Gamma(x)) for x >= 0.5 (used for Borwein weights). */
export function lnGammaReal(x: number): number {
  if (x < 0.5) {
    return LN_PI - Math.log(Math.abs(Math.sin(Math.PI * x))) - lnGammaReal(1 - x);
  }
  const xm1 = x - 1;
  let acc = LANCZOS_P[0];
  for (let i = 1; i < LANCZOS_P.length; i++) {
    acc += LANCZOS_P[i] / (xm1 + i);
  }
  const t = xm1 + LANCZOS_G + 0.5;
  return HALF_LN_2PI + (xm1 + 0.5) * Math.log(t) - t + Math.log(acc);
}

/** Fast real-axis Gamma(x) for Act II curve inspector. */
export function gammaReal(x: number): number {
  if (x <= 0 && Number.isInteger(x)) return Infinity;
  if (x < 0.5) {
    return Math.PI / (Math.sin(Math.PI * x) * Math.exp(lnGammaReal(1 - x)));
  }
  return Math.exp(lnGammaReal(x));
}
