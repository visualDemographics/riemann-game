/** Immutable complex number in Cartesian form z = re + i * im. */
export interface Complex {
  readonly re: number;
  readonly im: number;
}

export const ZERO: Complex = { re: 0, im: 0 };
export const ONE: Complex = { re: 1, im: 0 };
export const I: Complex = { re: 0, im: 1 };

export function c(re: number, im = 0): Complex {
  return { re, im };
}

export function fromPolar(r: number, theta: number): Complex {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) };
}

export function add(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function sub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im };
}

export function mul(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

/** Overflow-safe Smith's complex division a / b. */
export function div(a: Complex, b: Complex): Complex {
  if (Math.abs(b.re) >= Math.abs(b.im)) {
    const r = b.im / b.re;
    const denom = b.re + b.im * r;
    return {
      re: (a.re + a.im * r) / denom,
      im: (a.im - a.re * r) / denom,
    };
  }
  const r = b.re / b.im;
  const denom = b.re * r + b.im;
  return {
    re: (a.re * r + a.im) / denom,
    im: (a.im * r - a.re) / denom,
  };
}

export function neg(z: Complex): Complex {
  return { re: -z.re, im: -z.im };
}

export function conj(z: Complex): Complex {
  return { re: z.re, im: -z.im };
}

export function scale(z: Complex, k: number): Complex {
  return { re: z.re * k, im: z.im * k };
}

export function abs(z: Complex): number {
  return Math.hypot(z.re, z.im);
}

export function abs2(z: Complex): number {
  return z.re * z.re + z.im * z.im;
}

export function arg(z: Complex): number {
  return Math.atan2(z.im, z.re);
}

export function cexp(z: Complex): Complex {
  const e = Math.exp(z.re);
  return { re: e * Math.cos(z.im), im: e * Math.sin(z.im) };
}

export function cln(z: Complex): Complex {
  return { re: Math.log(Math.hypot(z.re, z.im)), im: Math.atan2(z.im, z.re) };
}

export function cpow(base: Complex, exp: Complex): Complex {
  if (base.re === 0 && base.im === 0) {
    if (exp.re > 0) return ZERO;
    if (exp.re === 0 && exp.im === 0) return ONE;
    return { re: Infinity, im: NaN };
  }
  return cexp(mul(exp, cln(base)));
}

/** Fast exact base^exp for positive real base > 0. */
export function cpowRealBase(base: number, exp: Complex): Complex {
  const lnb = Math.log(base);
  const mag = Math.exp(exp.re * lnb);
  const angle = exp.im * lnb;
  return { re: mag * Math.cos(angle), im: mag * Math.sin(angle) };
}

export function csin(z: Complex): Complex {
  return {
    re: Math.sin(z.re) * Math.cosh(z.im),
    im: Math.cos(z.re) * Math.sinh(z.im),
  };
}

export function ccos(z: Complex): Complex {
  return {
    re: Math.cos(z.re) * Math.cosh(z.im),
    im: -Math.sin(z.re) * Math.sinh(z.im),
  };
}

export function csqrt(z: Complex): Complex {
  const r = Math.hypot(z.re, z.im);
  if (r === 0) return ZERO;
  if (z.re >= 0) {
    const u = Math.sqrt(0.5 * (r + z.re));
    return { re: u, im: z.im / (2 * u) };
  }
  const v = Math.sqrt(0.5 * (r - z.re));
  const signedV = z.im >= 0 ? v : -v;
  return { re: z.im / (2 * signedV), im: signedV };
}

export function isFiniteComplex(z: Complex): boolean {
  return Number.isFinite(z.re) && Number.isFinite(z.im);
}
