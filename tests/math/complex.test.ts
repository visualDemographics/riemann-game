import { describe, expect, it } from 'vitest';
import {
  I,
  ONE,
  ZERO,
  abs,
  add,
  arg,
  c,
  ccos,
  cexp,
  cln,
  conj,
  cpow,
  cpowRealBase,
  csin,
  csqrt,
  div,
  fromPolar,
  isFiniteComplex,
  mul,
  neg,
  scale,
  sub,
} from '../../src/math/complex.ts';

describe('complex.ts', () => {
  it('performs basic arithmetic and polar conversions', () => {
    const z1 = c(3, 4);
    const z2 = c(1, -2);

    expect(abs(z1)).toBeCloseTo(5, 14);
    expect(add(z1, z2)).toEqual({ re: 4, im: 2 });
    expect(sub(z1, z2)).toEqual({ re: 2, im: 6 });
    expect(mul(z1, z2)).toEqual({ re: 11, im: -2 });
    expect(neg(z1)).toEqual({ re: -3, im: -4 });
    expect(conj(z1)).toEqual({ re: 3, im: -4 });
    expect(scale(z1, 2)).toEqual({ re: 6, im: 8 });

    const p = fromPolar(2, Math.PI / 3);
    expect(abs(p)).toBeCloseTo(2, 14);
    expect(arg(p)).toBeCloseTo(Math.PI / 3, 14);
  });

  it('performs overflow-safe division and Euler identity', () => {
    const q = div(c(11, -2), c(1, -2));
    expect(q.re).toBeCloseTo(3, 13);
    expect(q.im).toBeCloseTo(4, 13);

    const euler = add(cexp(c(0, Math.PI)), ONE);
    expect(abs(euler)).toBeLessThan(1e-15);
  });

  it('computes log, power, trig, and sqrt accurately', () => {
    const l = cln(I);
    expect(l.re).toBeCloseTo(0, 14);
    expect(l.im).toBeCloseTo(Math.PI / 2, 14);

    // i^i = e^(-pi/2)
    const ii = cpow(I, I);
    expect(ii.re).toBeCloseTo(Math.exp(-Math.PI / 2), 13);
    expect(Math.abs(ii.im)).toBeLessThan(1e-14);

    const p2 = cpowRealBase(2, c(1, Math.PI / Math.LN2));
    expect(p2.re).toBeCloseTo(-2, 13);
    expect(Math.abs(p2.im)).toBeLessThan(1e-13);

    const s = csin(c(1, 2));
    const cs = ccos(c(1, 2));
    const pyth = add(mul(s, s), mul(cs, cs));
    expect(pyth.re).toBeCloseTo(1, 13);
    expect(Math.abs(pyth.im)).toBeLessThan(1e-13);

    const sq = csqrt(c(-4, 0));
    expect(sq.re).toBeCloseTo(0, 14);
    expect(sq.im).toBeCloseTo(2, 14);
    expect(isFiniteComplex(ZERO)).toBe(true);
  });
});
