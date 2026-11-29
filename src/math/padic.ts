/** Exact BigInt rational arithmetic for p-adic valuations and the adelic product formula. */
export interface BigRational {
  readonly num: bigint;
  readonly den: bigint;
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function makeRational(num: bigint | number, den: bigint | number = 1n): BigRational {
  let n = typeof num === 'bigint' ? num : BigInt(num);
  let d = typeof den === 'bigint' ? den : BigInt(den);
  if (d === 0n) {
    throw new RangeError('Denominator cannot be zero');
  }
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  if (n === 0n) {
    return { num: 0n, den: 1n };
  }
  const g = gcdBigInt(n, d);
  return { num: n / g, den: d / g };
}

export function mulRational(a: BigRational, b: BigRational): BigRational {
  return makeRational(a.num * b.num, a.den * b.den);
}

export function subRational(a: BigRational, b: BigRational): BigRational {
  return makeRational(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function absRational(r: BigRational): BigRational {
  return r.num < 0n ? { num: -r.num, den: r.den } : r;
}

export function rationalToNumber(r: BigRational): number {
  return Number(r.num) / Number(r.den);
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

function valuationBigInt(n: bigint, p: bigint): number {
  if (n === 0n) return Infinity;
  let x = n < 0n ? -n : n;
  let v = 0;
  while (x % p === 0n) {
    x /= p;
    v++;
  }
  return v;
}

/** p-adic valuation v_p(r) = v_p(num) - v_p(den). Returns Infinity for r = 0. */
export function padicValuation(r: BigRational, p: number): number {
  if (!isPrime(p)) {
    throw new RangeError(`Expected prime p, got ${p}`);
  }
  if (r.num === 0n) return Infinity;
  const bp = BigInt(p);
  return valuationBigInt(r.num, bp) - valuationBigInt(r.den, bp);
}

/** Exact p-adic norm |r|_p = p^(-v_p(r)) as a reduced BigRational. */
export function padicNormRational(r: BigRational, p: number): BigRational {
  const v = padicValuation(r, p);
  if (v === Infinity) return { num: 0n, den: 1n };
  const bp = BigInt(p);
  if (v >= 0) {
    return { num: 1n, den: bp ** BigInt(v) };
  }
  return { num: bp ** BigInt(-v), den: 1n };
}

export function padicNorm(r: BigRational, p: number): number {
  return rationalToNumber(padicNormRational(r, p));
}

export function padicDistance(a: BigRational, b: BigRational, p: number): number {
  return padicNorm(subRational(a, b), p);
}

function factorizePositive(n: bigint): number[] {
  const factors: number[] = [];
  let x = n;
  if (x % 2n === 0n) {
    factors.push(2);
    while (x % 2n === 0n) x /= 2n;
  }
  let d = 3n;
  while (d * d <= x) {
    if (x % d === 0n) {
      factors.push(Number(d));
      while (x % d === 0n) x /= d;
    }
    d += 2n;
  }
  if (x > 1n) {
    factors.push(Number(x));
  }
  return factors;
}

/** Sorted distinct prime factors dividing either numerator or denominator of r. */
export function primeFactorsOfRational(r: BigRational): number[] {
  if (r.num === 0n) return [];
  const absNum = r.num < 0n ? -r.num : r.num;
  const set = new Set<number>([
    ...factorizePositive(absNum),
    ...factorizePositive(r.den),
  ]);
  return [...set].sort((a, b) => a - b);
}

/**
 * Full adelic product breakdown for a nonzero rational r:
 * |r|_infty * prod_{p | num*den} |r|_p = 1 (exact BigRational).
 */
export function adelicProductBreakdown(r: BigRational): {
  archimedean: BigRational;
  nonArchimedean: Array<{ p: number; valuation: number; norm: BigRational }>;
  exactProduct: BigRational;
} {
  if (r.num === 0n) {
    throw new RangeError('Adelic product formula requires a nonzero rational');
  }
  const archimedean = absRational(r);
  const primes = primeFactorsOfRational(r);
  const nonArchimedean = primes.map((p) => ({
    p,
    valuation: padicValuation(r, p),
    norm: padicNormRational(r, p),
  }));

  let exactProduct = archimedean;
  for (const item of nonArchimedean) {
    exactProduct = mulRational(exactProduct, item.norm);
  }

  return { archimedean, nonArchimedean, exactProduct };
}
