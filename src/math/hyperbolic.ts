import {
  type Complex,
  I,
  ONE,
  abs,
  add,
  c,
  div,
  mul,
  sub,
} from './complex.ts';

/** Cayley transform from upper half-plane H (Im(z) > 0) to Poincare disk D (|w| < 1). */
export function uhpToDisk(z: Complex): Complex {
  return div(sub(z, I), add(z, I));
}

/** Inverse Cayley transform from Poincare disk D (|w| < 1) to upper half-plane H. */
export function diskToUhp(w: Complex): Complex {
  return mul(I, div(add(ONE, w), sub(ONE, w)));
}

/** Mobius action [[a, b], [c, d]] on z in C union {infinity}. */
export function mobius(
  m: readonly [number, number, number, number],
  z: Complex,
): Complex {
  const [a, b, cCoeff, d] = m;
  const num = add(c(a * z.re + b, a * z.im), c(0, 0));
  const den = c(cCoeff * z.re + d, cCoeff * z.im);
  return div(num, den);
}

/** Exact hyperbolic distance d_H(z1, z2) on the upper half-plane. */
export function hyperbolicDistanceUhp(z1: Complex, z2: Complex): number {
  const dx = z1.re - z2.re;
  const dy = z1.im - z2.im;
  const arg = 1 + (dx * dx + dy * dy) / (2 * z1.im * z2.im);
  return Math.acosh(Math.max(1, arg));
}

/** Exact hyperbolic distance d_D(w1, w2) on the Poincare disk. */
export function hyperbolicDistanceDisk(w1: Complex, w2: Complex): number {
  const diff2 = abs(sub(w1, w2)) ** 2;
  const denom = (1 - abs(w1) ** 2) * (1 - abs(w2) ** 2);
  return Math.acosh(Math.max(1, 1 + (2 * diff2) / denom));
}

/**
 * Reduce a point z in H into the standard modular fundamental domain
 * { z in H : |Re(z)| <= 0.5, |z| >= 1 } using T (z -> z + 1) and S (z -> -1/z).
 */
export function reduceToModularDomain(
  z: Complex,
  maxSteps = 64,
): { z: Complex; steps: number; transforms: string[] } {
  let cur = z;
  let steps = 0;
  const transforms: string[] = [];

  while (steps < maxSteps) {
    const shift = Math.round(cur.re);
    if (shift !== 0) {
      cur = c(cur.re - shift, cur.im);
      transforms.push(`T^${-shift}`);
      steps++;
    }
    const r2 = cur.re * cur.re + cur.im * cur.im;
    if (r2 < 1 - 1e-12) {
      // S: z -> -1/z = (-x + iy) / (x^2 + y^2)
      cur = c(-cur.re / r2, cur.im / r2);
      transforms.push('S');
      steps++;
    } else {
      break;
    }
  }

  return { z: cur, steps, transforms };
}

/**
 * Length and norm N(gamma_0) = e^ell of a primitive closed hyperbolic geodesic
 * corresponding to a hyperbolic matrix A in SL_2(Z) with |tr(A)| > 2.
 */
export function primitiveGeodesicLength(trace: number): {
  length: number;
  norm: number;
} {
  const absTr = Math.abs(trace);
  if (absTr <= 2) {
    throw new RangeError(`Hyperbolic element requires |trace| > 2, got ${trace}`);
  }
  const length = 2 * Math.acosh(absTr / 2);
  return { length, norm: Math.exp(length) };
}

/** Sample points along the semicircular geodesic in H with real endpoints x1 < x2. */
export function sampleGeodesicArcUhp(
  x1: number,
  x2: number,
  steps: number,
): Complex[] {
  const center = 0.5 * (x1 + x2);
  const radius = 0.5 * Math.abs(x2 - x1);
  const pts: Complex[] = [];
  for (let i = 1; i < steps; i++) {
    const theta = (Math.PI * i) / steps;
    pts.push(c(center + radius * Math.cos(theta), radius * Math.sin(theta)));
  }
  return pts;
}
