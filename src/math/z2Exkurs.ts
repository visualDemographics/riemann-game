import { abs, c, mul, sub, type Complex } from './complex.ts';

/** Mode 1: Cartesian input slice at fixed x: (u, v, y) = (x^2 - y^2, 2xy, y) */
export function sliceCurveY(x: number, y: number): { u: number; v: number; y: number } {
  return { u: x * x - y * y, v: 2 * x * y, y };
}

/** Mode 1 sub-mode: Polar r-sweep at fixed radius r: (u, v, theta) */
export function polarSliceTheta(r: number, theta: number): { u: number; v: number; theta: number } {
  const r2 = r * r;
  return { u: r2 * Math.cos(2 * theta), v: r2 * Math.sin(2 * theta), theta };
}

/** Mode 2: 4D rigid rotation in output (u, v) space */
export function harmonicSlice(
  x: number,
  y: number,
  alpha: number,
): { h: number; c4: number; u: number; v: number } {
  const u = x * x - y * y;
  const v = 2 * x * y;
  const ca = Math.cos(alpha);
  const sa = Math.sin(alpha);
  return { h: u * ca + v * sa, c4: -u * sa + v * ca, u, v };
}

/** Mode 2 toggle: Input-output 4D rotation in (x, u) plane */
export function inputOutputTurn(
  x: number,
  y: number,
  alpha: number,
): { px: number; py: number; pz: number; v: number } {
  const u = x * x - y * y;
  const v = 2 * x * y;
  const ca = Math.cos(alpha);
  const sa = Math.sin(alpha);
  return { px: x * ca - u * sa, py: y, pz: x * sa + u * ca, v };
}

/** Mode 2: Exact zero-level lines h(x, y, alpha) = r^2 cos(2phi - alpha) = 0 */
export function zeroLevelLines(
  alpha: number,
  halfSpan: number,
): Array<[{ x: number; y: number }, { x: number; y: number }]> {
  const phi1 = alpha / 2 + Math.PI / 4;
  const phi2 = alpha / 2 + (3 * Math.PI) / 4;
  const makeSeg = (phi: number): [{ x: number; y: number }, { x: number; y: number }] => {
    const dx = Math.cos(phi);
    const dy = Math.sin(phi);
    const scale = halfSpan / Math.max(Math.abs(dx), Math.abs(dy), 1e-6);
    return [
      { x: -dx * scale, y: -dy * scale },
      { x: dx * scale, y: dy * scale },
    ];
  };
  return [makeSeg(phi1), makeSeg(phi2)];
}

/** Mode 3: Holomorphic homotopy F(z, tau) = (1 - tau) z + tau z^2 */
export function homotopyMap(z: Complex, tau: number): Complex {
  const z2 = mul(z, z);
  return {
    re: (1 - tau) * z.re + tau * z2.re,
    im: (1 - tau) * z.im + tau * z2.im,
  };
}

/** Mode 3: Moving critical fold point z_c = -(1 - tau)/(2 tau) where F'(z_c) = 0 */
export function criticalPoint(tau: number): { zc: Complex | null; wc: Complex | null } {
  if (tau < 0.02) return { zc: null, wc: null };
  const zc = c(-(1 - tau) / (2 * tau), 0);
  return { zc, wc: homotopyMap(zc, tau) };
}

/** Mode 3 sub-mode: Polar Fan Morph r^(1+tau) e^{i(1+tau)theta} */
export function polarFanMap(r: number, theta: number, tau: number): Complex {
  if (r < 1e-9) return c(0, 0);
  const p = 1 + tau;
  const rp = Math.pow(r, p);
  return { re: rp * Math.cos(p * theta), im: rp * Math.sin(p * theta) };
}

/** Mode 3: Numerical tangent angle (degrees) between mapped horizontal and vertical grid tangents */
export function numericalGridAngleDeg(x: number, y: number, tau: number, polarFan: boolean): number {
  const eps = 1e-4;
  const evalAt = (px: number, py: number): Complex => {
    if (!polarFan) return homotopyMap(c(px, py), tau);
    return polarFanMap(Math.hypot(px, py), Math.atan2(py, px), tau);
  };
  const dH = sub(evalAt(x + eps, y), evalAt(x - eps, y));
  const dV = sub(evalAt(x, y + eps), evalAt(x, y - eps));
  const lH = abs(dH);
  const lV = abs(dV);
  if (lH < 1e-10 || lV < 1e-10) return 180;
  const dot = (dH.re * dV.re + dH.im * dV.im) / (lH * lV);
  return (Math.acos(Math.max(-1, Math.min(1, dot))) * 180) / Math.PI;
}

/** Mode 4: Real saddle height u(x, y) = x^2 - y^2 */
export function saddleHeight(x: number, y: number): number {
  return x * x - y * y;
}

/** Mode 4: Sample branches of 2xy = vLevel inside [-bound, bound]^2 on saddle u = x^2 - y^2 */
export function levelSetBranches(
  vLevel: number,
  bound: number,
  samples = 72,
): Array<Array<{ x: number; y: number; u: number }>> {
  if (Math.abs(vLevel) < 0.04) {
    const branchY0: Array<{ x: number; y: number; u: number }> = [];
    const branchX0: Array<{ x: number; y: number; u: number }> = [];
    for (let i = 0; i <= samples; i++) {
      const s = -bound + (i / samples) * (2 * bound);
      branchY0.push({ x: s, y: 0, u: s * s });
      branchX0.push({ x: 0, y: s, u: -s * s });
    }
    return [branchY0, branchX0];
  }
  const cVal = vLevel / 2;
  const xMin = Math.abs(cVal) / bound;
  const pos: Array<{ x: number; y: number; u: number }> = [];
  const neg: Array<{ x: number; y: number; u: number }> = [];
  if (xMin >= bound) return [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const xp = xMin + (bound - xMin) * (t * t);
    const yp = cVal / xp;
    if (Math.abs(yp) <= bound) {
      pos.push({ x: xp, y: yp, u: xp * xp - yp * yp });
      neg.push({ x: -xp, y: -yp, u: xp * xp - yp * yp });
    }
  }
  return [pos, neg];
}

export type PolyaFnId = 'z2' | 'invZ' | 'whirlpool';

export function evalComplexFn(fnId: PolyaFnId, x: number, y: number): Complex {
  if (fnId === 'z2') return { re: x * x - y * y, im: 2 * x * y };
  const r2 = x * x + y * y;
  if (r2 < 1e-6) return { re: 0, im: 0 };
  if (fnId === 'invZ') return { re: x / r2, im: -y / r2 };
  return { re: -y / r2, im: -x / r2 };
}

export function polyaField(fnId: PolyaFnId, x: number, y: number): { vx: number; vy: number } {
  const f = evalComplexFn(fnId, x, y);
  return { vx: f.re, vy: -f.im };
}

export function numericalCurl(fnId: PolyaFnId, x: number, y: number): number {
  if (fnId !== 'z2' && Math.hypot(x, y) < 0.08) {
    return fnId === 'whirlpool' ? 12 : 0;
  }
  const h = 1e-3;
  const dVyDx = (polyaField(fnId, x + h, y).vy - polyaField(fnId, x - h, y).vy) / (2 * h);
  const dVxDy = (polyaField(fnId, x, y + h).vx - polyaField(fnId, x, y - h).vx) / (2 * h);
  return dVyDx - dVxDy;
}

export function numericalContourIntegral(
  fnId: PolyaFnId,
  cx: number,
  cy: number,
  radius: number,
  samples = 180,
): { circulation: number; flux: number } {
  let circulation = 0;
  let flux = 0;
  const dTheta = (2 * Math.PI) / samples;
  for (let i = 0; i < samples; i++) {
    const th = (i + 0.5) * dTheta;
    const x = cx + radius * Math.cos(th);
    const y = cy + radius * Math.sin(th);
    const v = polyaField(fnId, x, y);
    const tx = -radius * Math.sin(th) * dTheta;
    const ty = radius * Math.cos(th) * dTheta;
    const nx = radius * Math.cos(th) * dTheta;
    const ny = radius * Math.sin(th) * dTheta;
    circulation += v.vx * tx + v.vy * ty;
    flux += v.vx * nx + v.vy * ny;
  }
  return { circulation, flux };
}

/** Exact gradients of u = x^2 - y^2 and v = 2xy */
export function z2Gradients(x: number, y: number): {
  gradU: { x: number; y: number };
  gradV: { x: number; y: number };
} {
  return {
    gradU: { x: 2 * x, y: -2 * y },
    gradV: { x: 2 * y, y: 2 * x },
  };
}

/** Mode 2: Exact gradients of h = u cos(a) + v sin(a) and hidden 4th coord c = -u sin(a) + v cos(a) */
export function harmonicGradients(
  x: number,
  y: number,
  alpha: number,
): { gradH: { x: number; y: number }; gradC4: { x: number; y: number } } {
  const { gradU, gradV } = z2Gradients(x, y);
  const ca = Math.cos(alpha);
  const sa = Math.sin(alpha);
  return {
    gradH: { x: gradU.x * ca + gradV.x * sa, y: gradU.y * ca + gradV.y * sa },
    gradC4: { x: -gradU.x * sa + gradV.x * ca, y: -gradU.y * sa + gradV.y * ca },
  };
}

/** Archival Folio Prussian Blue (#1D4E89) -> Parchment (#EFECE3) -> Vermilion (#C0392B) */
export function folioCoolWarmColor(val: number, maxAbs: number): [number, number, number] {
  const t = Math.max(-1, Math.min(1, val / Math.max(1e-6, maxAbs)));
  if (t < 0) {
    const k = -t;
    return [
      0.93 * (1 - k) + 0.11 * k,
      0.92 * (1 - k) + 0.31 * k,
      0.88 * (1 - k) + 0.54 * k,
    ];
  }
  const k = t;
  return [
    0.93 * (1 - k) + 0.75 * k,
    0.92 * (1 - k) + 0.22 * k,
    0.88 * (1 - k) + 0.17 * k,
  ];
}

/** Archival Folio Prussian Blue (#1D4E89) -> Burnished Brass (#B07D2B) -> Vermilion (#C0392B) */
export function folioSliceColor(t01: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, t01));
  if (t < 0.5) {
    const k = t * 2;
    return [
      0.11 * (1 - k) + 0.69 * k,
      0.31 * (1 - k) + 0.49 * k,
      0.54 * (1 - k) + 0.17 * k,
    ];
  }
  const k = (t - 0.5) * 2;
  return [
    0.69 * (1 - k) + 0.75 * k,
    0.49 * (1 - k) + 0.22 * k,
    0.17 * (1 - k) + 0.17 * k,
  ];
}
