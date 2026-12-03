import { useMemo } from 'react';
import { c, mul } from '../../math/complex.ts';
import { zeta } from '../../math/zeta.ts';
import { ObservatoryStage } from '../ObservatoryStage.tsx';
import type { EngineStageProps } from '../types.ts';

const HUD_TEXT: Record<number, { header: string; badge: string; footer: string }> = {
  21: {
    header: 'LEVEL 21 // GRIDS INTO FABRICS (w = z²)',
    badge: 'WORLD 3 · ENGINE E3 · CONFORMAL MAP',
    footer: 'Interactive Mode: Scrub warp r (0 → 1) and cell x₀ to weave the square grid into a conformal fabric.',
  },
  22: {
    header: 'LEVEL 22 // 360° SLOPES & CAUCHY–RIEMANN',
    badge: 'WORLD 3 · ENGINE E3 · STEADY FLOW',
    footer: 'Interactive Mode: Sweep approach direction θ and shear p (p = 1.00 locks all 360° slopes to one value).',
  },
  23: {
    header: 'LEVEL 23 // THE AMPLITWIST (SCALE & ROTATE)',
    badge: 'WORLD 3 · ENGINE E3 · LOCAL LINEARITY',
    footer: 'Interactive Mode: Move z₀ = Re(z₀) + i·Im(z₀) to inspect local scale |2z₀| and twist arg(2z₀) in the loupe.',
  },
  24: {
    header: 'LEVEL 24 // THE 90° PROTRACTOR',
    badge: 'WORLD 3 · ENGINE E3 · ANGLE PRESERVATION',
    footer: 'Interactive Mode: Scrub r and θ on w = z² — the mapped corner stays locked at 90.0°.',
  },
  25: {
    header: 'LEVEL 25 // WHERE ANGLES BREAK (f′(0) = 0)',
    badge: 'WORLD 3 · ENGINE E3 · BRANCH POINT',
    footer: 'Interactive Mode: Slide dist r → 0.00 to watch the 90° wedge snap open to 180° at the branch point.',
  },
  26: {
    header: 'LEVEL 26 // NO MOUNTAIN PEAKS (∇²u = 0)',
    badge: 'WORLD 3 · ENGINE E3 · HARMONIC AVERAGE',
    footer: 'Interactive Mode: Move ring center x₀ and radius r — the ring average always equals u(z₀) with zero peaks.',
  },
  27: {
    header: 'LEVEL 27 // BOWLS VS. SADDLES (MAX MODULUS)',
    badge: 'WORLD 3 · ENGINE E3 · BOUNDARY MAXIMUM',
    footer: 'Interactive Mode: Scrub shift k and direction θ — |z² + k| always achieves its maximum on the outer rim.',
  },
  28: {
    header: 'LEVEL 28 // VOLCANIC POLES & LIGHTHOUSE WINDING',
    badge: 'WORLD 3 · ENGINE E3 · ARGUMENT PRINCIPLE',
    footer: 'Interactive Mode: Walk θ around the pole 1/(z-1) and watch the lighthouse beacon wind -360°.',
  },
  29: {
    header: 'LEVEL 29 // THE CRYSTAL LOCK (IDENTITY THEOREM)',
    badge: 'WORLD 3 · ENGINE E3 · RIGID CONTINUATION',
    footer: 'Interactive Mode: Add seam tweak k > 0 to see why any non-analytic patch tears the overlap lens.',
  },
  30: {
    header: 'LEVEL 30 // TRUE CONTINUATION OF ζ(s)',
    badge: 'WORLD 3 · ENGINE E3 · SEAMLESS EXTENSION',
    footer: 'Interactive Mode: Drag σ_min leftward across Re(s) = 1 and inspect the seamless continuation in the loupe.',
  },
};

function pointsToPath(pts: Array<{ x: number; y: number }>, close = false): string {
  if (pts.length === 0) return '';
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  return close ? `${d} Z` : d;
}

export function ConformalGridEngine({
  levelNumber,
  spec,
  stepIndex,
  params,
  inspectorOpen,
}: EngineStageProps) {
  const hud = HUD_TEXT[levelNumber] ?? HUD_TEXT[21];

  // L21: Conformal morph w = (1-r)*z + r*z^2
  const l21Math = useMemo(() => {
    const warp = Math.max(0, Math.min(1, params.r));
    const cellX = Math.max(-1.0, Math.min(1.0, params.k));
    const cellY = 0.25;
    const cellS = 0.4;
    const zcx = 430;
    const zcy = 540;
    const zScale = 165;
    const wcx = 1390;
    const wcy = 540;
    const wScale = 110;

    const morph = (x: number, y: number) => {
      const z = c(x, y);
      const z2 = mul(z, z);
      return {
        re: (1 - warp) * z.re + warp * z2.re,
        im: (1 - warp) * z.im + warp * z2.im,
      };
    };

    const gridVals = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2];
    const hPaths: string[] = [];
    const vPaths: string[] = [];
    const samples = 44;

    for (const y0 of gridVals) {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= samples; i++) {
        const x = -1.2 + (i / samples) * 2.4;
        const w = morph(x, y0);
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      hPaths.push(pointsToPath(pts));
    }

    for (const x0 of gridVals) {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= samples; i++) {
        const y = -1.2 + (i / samples) * 2.4;
        const w = morph(x0, y);
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      vPaths.push(pointsToPath(pts));
    }

    const zCellRect = {
      x: zcx + cellX * zScale,
      y: zcy - (cellY + cellS) * zScale,
      w: cellS * zScale,
      h: cellS * zScale,
    };

    const wCellPts: Array<{ x: number; y: number }> = [];
    const seg = 16;
    for (let i = 0; i <= seg; i++) {
      const w = morph(cellX + (i / seg) * cellS, cellY);
      wCellPts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
    }
    for (let i = 0; i <= seg; i++) {
      const w = morph(cellX + cellS, cellY + (i / seg) * cellS);
      wCellPts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
    }
    for (let i = 0; i <= seg; i++) {
      const w = morph(cellX + cellS - (i / seg) * cellS, cellY + cellS);
      wCellPts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
    }
    for (let i = 0; i <= seg; i++) {
      const w = morph(cellX, cellY + cellS - (i / seg) * cellS);
      wCellPts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
    }

    return {
      warp,
      cellX,
      zGridLines: gridVals,
      zcx,
      zcy,
      zScale,
      wcx,
      wcy,
      hPaths,
      vPaths,
      zCellRect,
      wCellPath: pointsToPath(wCellPts, true),
    };
  }, [params.r, params.k]);

  // L22: 360° Slopes & Cauchy-Riemann
  const l22Math = useMemo(() => {
    const theta = (params.thetaDeg * Math.PI) / 180;
    const shear = params.p; // 1.00 => exact Cauchy-Riemann; != 1.00 => anisotropic shear
    const x0 = 0.9;
    const y0 = 0.85;
    // Directional derivative of f(x+iy) = 0.5*(x^2 - shear*y^2) + i*(x*y) along e^{i*phi}:
    // df/dz(phi) = (x0 + i*y0)*cos(phi) + (y0 - i*shear*x0)*(-i*sin(phi)) -> Wait:
    // Let u = 0.5*(x^2 - p*y^2), v = x*y.
    // u_x = x, u_y = -p*y, v_x = y, v_y = x.
    // Along direction e^{i*phi} = (cos phi, sin phi):
    // D_phi f / e^{i*phi} = ((u_x cos + u_y sin) + i(v_x cos + v_y sin)) * e^{-i*phi}
    const slopeAt = (phi: number) => {
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      const dfRe = x0 * cp - shear * y0 * sp;
      const dfIm = y0 * cp + x0 * sp;
      return {
        re: dfRe * cp + dfIm * sp,
        im: dfIm * cp - dfRe * sp,
      };
    };

    const locusPts: Array<{ x: number; y: number }> = [];
    const wcx = 1390;
    const wcy = 540;
    const wScale = 190;
    for (let i = 0; i <= 72; i++) {
      const phi = (i / 72) * Math.PI * 2;
      const d = slopeAt(phi);
      locusPts.push({ x: wcx + d.re * wScale, y: wcy - d.im * wScale });
    }
    const curSlope = slopeAt(theta);
    const isAnalytic = Math.abs(shear - 1.0) < 0.015;

    // Gradient vectors: grad(u) = (x0, -p*y0), grad(v) = (y0, x0)
    const gu = { x: x0, y: -shear * y0 };
    const gv = { x: y0, y: x0 };
    const guLen = Math.hypot(gu.x, gu.y) || 1;
    const gvLen = Math.hypot(gv.x, gv.y) || 1;
    const gradDot = gu.x * gv.x + gu.y * gv.y;
    const gradAngleDeg =
      (Math.acos(Math.max(-1, Math.min(1, gradDot / (guLen * gvLen)))) * 180) / Math.PI;
    const gradRatio = guLen / gvLen;
    const gScale = 120;
    const guEnd = { x: 430 + gu.x * gScale, y: 540 - gu.y * gScale };
    const gvEnd = { x: 430 + gv.x * gScale, y: 540 - gv.y * gScale };
    const rGradArc = 42;
    const guUnit = { x: gu.x / guLen, y: -gu.y / guLen };
    const gvUnit = { x: gv.x / gvLen, y: -gv.y / gvLen };
    const gradArcD = `M ${(430 + guUnit.x * rGradArc).toFixed(1)} ${(540 + guUnit.y * rGradArc).toFixed(1)} A ${rGradArc} ${rGradArc} 0 0 0 ${(430 + gvUnit.x * rGradArc).toFixed(1)} ${(540 + gvUnit.y * rGradArc).toFixed(1)}`;

    // Exact local contour lines of u(x,y) = 0.5*(x^2 - p*y^2) and v(x,y) = x*y around z0 = (x0, y0)
    const cScale = 230; // px per unit around z0 at (430, 540)
    const u0 = 0.5 * (x0 * x0 - shear * y0 * y0);
    const v0 = x0 * y0;
    const uContours: string[] = [];
    const vContours: string[] = [];
    const offsets = [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75];

    for (const du of offsets) {
      const targetU = u0 + du;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 36; i++) {
        const y = y0 - 1.2 + (i / 36) * 2.4;
        const rad = 2 * targetU + shear * y * y;
        if (rad <= 0.01) continue;
        const x = Math.sqrt(rad);
        pts.push({ x: 430 + (x - x0) * cScale, y: 540 - (y - y0) * cScale });
      }
      if (pts.length > 1) uContours.push(pointsToPath(pts));
    }

    for (const dv of offsets) {
      const targetV = v0 + dv;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 36; i++) {
        const x = Math.max(0.12, x0 - 1.0 + (i / 36) * 2.2);
        const y = targetV / x;
        pts.push({ x: 430 + (x - x0) * cScale, y: 540 - (y - y0) * cScale });
      }
      if (pts.length > 1) vContours.push(pointsToPath(pts));
    }

    return {
      theta,
      shear,
      isAnalytic,
      curSlope,
      probeEnd: { x: 430 + 165 * Math.cos(theta), y: 540 - 165 * Math.sin(theta) },
      locusPath: pointsToPath(locusPts, true),
      derivEnd: { x: wcx + curSlope.re * wScale, y: wcy - curSlope.im * wScale },
      wcx,
      wcy,
      guEnd,
      gvEnd,
      gradArcD,
      gradAngleDeg,
      gradRatio,
      uContours,
      vContours,
    };
  }, [params.thetaDeg, params.p]);

  // L23: The Amplitwist (local scale & rotation of infinitesimal square)
  const l23Math = useMemo(() => {
    const z0 = c(params.sigma, params.t);
    const deriv = c(2 * z0.re, 2 * z0.im);
    const scaleMag = Math.hypot(deriv.re, deriv.im);
    const twistDeg = (Math.atan2(deriv.im, deriv.re) * 180) / Math.PI;
    const eps = 0.14;

    const mapSq = (cx: number, cy: number, pxScale: number, useLinear: boolean) => {
      const corners = [
        c(-eps, -eps),
        c(eps, -eps),
        c(eps, eps),
        c(-eps, eps),
      ].map((d) => {
        if (!useLinear) return { re: z0.re + d.re, im: z0.im + d.im };
        const w = mul(deriv, d);
        return { re: w.re, im: w.im };
      });
      const base = useLinear ? c(0, 0) : z0;
      const pts = corners.map((pt) => ({
        x: cx + (useLinear ? pt.re : pt.re - base.re + z0.re) * pxScale,
        y: cy - (useLinear ? pt.im : pt.im - base.im + z0.im) * pxScale,
      }));
      return { pts, path: pointsToPath(pts, true) };
    };

    const zcx = 315;
    const zcy = 530;
    const zScale = 135;
    const zSqPts = [
      { re: z0.re - eps, im: z0.im - eps },
      { re: z0.re + eps, im: z0.im - eps },
      { re: z0.re + eps, im: z0.im + eps },
      { re: z0.re - eps, im: z0.im + eps },
    ].map((p) => ({ x: zcx + p.re * zScale, y: zcy - p.im * zScale }));

    const wcx = 935;
    const wcy = 530;
    const wScale = 95;
    const w0 = mul(z0, z0);
    const wSqPts = [
      c(-eps, -eps),
      c(eps, -eps),
      c(eps, eps),
      c(-eps, eps),
    ].map((d) => {
      const z = c(z0.re + d.re, z0.im + d.im);
      const w = mul(z, z);
      return { x: wcx + w.re * wScale, y: wcy - w.im * wScale };
    });

    const loupe = mapSq(1570, 510, 440, true);
    const loupeRef = mapSq(1570, 510, 440, false);

    return {
      z0,
      w0,
      scaleMag,
      twistDeg,
      zSqPath: pointsToPath(zSqPts, true),
      wSqPath: pointsToPath(wSqPts, true),
      zDot: { x: zcx + z0.re * zScale, y: zcy - z0.im * zScale },
      wDot: { x: wcx + w0.re * wScale, y: wcy - w0.im * wScale },
      loupePath: loupe.path,
      loupeRefPath: loupeRef.path,
      loupeSide: loupe.pts,
    };
  }, [params.sigma, params.t]);

  // L24: 90° Protractor on w = z^2
  const l24Math = useMemo(() => {
    const theta = (params.thetaDeg * Math.PI) / 180;
    const r = Math.max(0.4, Math.min(1.6, params.r));
    const z0 = c(r * Math.cos(theta), r * Math.sin(theta));
    const w0 = mul(z0, z0);
    const fPrime = c(2 * z0.re, 2 * z0.im);
    // Tangent vectors of horizontal (1) and vertical (i) arms under f'(z0)
    const v1 = fPrime;
    const v2 = mul(fPrime, c(0, 1));
    const len1 = Math.hypot(v1.re, v1.im) || 1;
    const len2 = Math.hypot(v2.re, v2.im) || 1;
    const dot = v1.re * v2.re + v1.im * v2.im;
    const angleDeg = (Math.acos(Math.max(-1, Math.min(1, dot / (len1 * len2)))) * 180) / Math.PI;

    const zcx = 430;
    const zcy = 550;
    const zScale = 155;
    const zx = zcx + z0.re * zScale;
    const zy = zcy - z0.im * zScale;

    const wcx = 1390;
    const wcy = 550;
    const wScale = 95;
    const wx = wcx + w0.re * wScale;
    const wy = wcy - w0.im * wScale;
    const armLen = 140;
    const u1 = { x: v1.re / len1, y: -v1.im / len1 };
    const u2 = { x: v2.re / len2, y: -v2.im / len2 };

    const rArc = 44;
    const arcD = `M ${(wx + u1.x * rArc).toFixed(1)} ${(wy + u1.y * rArc).toFixed(1)} A ${rArc} ${rArc} 0 0 0 ${(wx + u2.x * rArc).toFixed(1)} ${(wy + u2.y * rArc).toFixed(1)}`;

    return {
      r,
      z0,
      w0,
      angleDeg,
      zx,
      zy,
      wx,
      wy,
      wArm1: { x: wx + u1.x * armLen, y: wy + u1.y * armLen },
      wArm2: { x: wx + u2.x * armLen, y: wy + u2.y * armLen },
      arcD,
    };
  }, [params.r, params.thetaDeg]);

  // L25: Where Angles Break (Branch point z = 0)
  const l25Math = useMemo(() => {
    const dist = Math.max(0, Math.min(1.2, params.r));
    const alphaDeg = Math.max(30, Math.min(120, params.thetaDeg));
    const alpha = (alphaDeg * Math.PI) / 180;
    const zcx = 430;
    const zcy = 550;
    const zScale = 165;
    const wcx = 1390;
    const wcy = 550;
    const wScale = 135;

    const z0 = c(dist, 0);
    const w0 = mul(z0, z0);

    const rayZ1: Array<{ x: number; y: number }> = [];
    const rayZ2: Array<{ x: number; y: number }> = [];
    const rayW1: Array<{ x: number; y: number }> = [];
    const rayW2: Array<{ x: number; y: number }> = [];
    const steps = 30;
    const rayLen = 0.85;
    for (let i = 0; i <= steps; i++) {
      const s = (i / steps) * rayLen;
      const p1 = c(dist + s, 0);
      const p2 = c(dist + s * Math.cos(alpha), s * Math.sin(alpha));
      rayZ1.push({ x: zcx + p1.re * zScale, y: zcy - p1.im * zScale });
      rayZ2.push({ x: zcx + p2.re * zScale, y: zcy - p2.im * zScale });
      const w1 = mul(p1, p1);
      const w2 = mul(p2, p2);
      rayW1.push({ x: wcx + w1.re * wScale, y: wcy - w1.im * wScale });
      rayW2.push({ x: wcx + w2.re * wScale, y: wcy - w2.im * wScale });
    }

    const isBroken = dist < 0.03;
    const mappedAngleDeg = isBroken ? 2 * alphaDeg : alphaDeg;
    const mappedRad = (mappedAngleDeg * Math.PI) / 180;
    const ox = wcx + w0.re * wScale;
    const oy = wcy - w0.im * wScale;
    const rArc = 58;
    const arcD = `M ${(ox + rArc).toFixed(1)} ${oy.toFixed(1)} A ${rArc} ${rArc} 0 ${mappedAngleDeg > 180 ? 1 : 0} 0 ${(ox + rArc * Math.cos(mappedRad)).toFixed(1)} ${(oy - rArc * Math.sin(mappedRad)).toFixed(1)}`;

    return {
      dist,
      alphaDeg,
      isBroken,
      mappedAngleDeg,
      zx0: zcx + z0.re * zScale,
      zy0: zcy - z0.im * zScale,
      ox,
      oy,
      rayZ1Path: pointsToPath(rayZ1),
      rayZ2Path: pointsToPath(rayZ2),
      rayW1Path: pointsToPath(rayW1),
      rayW2Path: pointsToPath(rayW2),
      arcD,
    };
  }, [params.r, params.thetaDeg]);

  // L26: No Mountain Peaks (Harmonic Mean Value Property on u(x,y) = x^2 - y^2)
  const l26Math = useMemo(() => {
    const x0 = Math.max(-1.0, Math.min(1.0, params.sigma));
    const y0 = 0.25;
    const rad = Math.max(0.2, Math.min(0.95, params.r));
    const uVal = (x: number, y: number) => x * x - y * y;
    const uCenter = uVal(x0, y0);

    const zcx = 430;
    const zcy = 540;
    const zScale = 165;
    const samples = 72;
    const wavePts: Array<{ x: number; y: number }> = [];
    const pxLeft = 1090;
    const pxW = 620;
    const pyMid = 540;
    const pyScale = 115;

    for (let i = 0; i <= samples; i++) {
      const phi = (i / samples) * Math.PI * 2;
      const val = uVal(x0 + rad * Math.cos(phi), y0 + rad * Math.sin(phi));
      wavePts.push({
        x: pxLeft + (i / samples) * pxW,
        y: pyMid - val * pyScale,
      });
    }

    return {
      x0,
      y0,
      rad,
      uCenter,
      ringCx: zcx + x0 * zScale,
      ringCy: zcy - y0 * zScale,
      ringR: rad * zScale,
      wavePath: pointsToPath(wavePts),
      meanY: pyMid - uCenter * pyScale,
    };
  }, [params.sigma, params.r]);

  // L27: Bowls vs. Saddles (Maximum Modulus Principle on |z^2 + k|)
  const l27Math = useMemo(() => {
    const kShift = Math.max(0, Math.min(1.4, params.k));
    const theta = (params.thetaDeg * Math.PI) / 180;
    const zcx = 430;
    const zcy = 540;
    const zScale = 175;
    const maxR = 1.35;

    const modVal = (x: number, y: number) => {
      const z = c(x, y);
      const w = mul(z, z);
      return Math.hypot(w.re + kShift, w.im);
    };

    const profilePts: Array<{ x: number; y: number }> = [];
    const pxLeft = 1090;
    const pxW = 620;
    const pyBase = 780;
    const pyScale = 155;
    let boundaryVal = 0;
    for (let i = 0; i <= 50; i++) {
      const rr = (i / 50) * maxR;
      const val = modVal(rr * Math.cos(theta), rr * Math.sin(theta));
      if (i === 50) boundaryVal = val;
      profilePts.push({
        x: pxLeft + (i / 50) * pxW,
        y: pyBase - val * pyScale,
      });
    }

    return {
      kShift,
      theta,
      zcx,
      zcy,
      diskR: maxR * zScale,
      rayEnd: {
        x: zcx + maxR * zScale * Math.cos(theta),
        y: zcy - maxR * zScale * Math.sin(theta),
      },
      profilePath: pointsToPath(profilePts),
      boundaryY: pyBase - boundaryVal * pyScale,
      boundaryVal,
      interiorVal: modVal(0, 0),
    };
  }, [params.k, params.thetaDeg]);

  // L28: Volcanic Poles & Lighthouse Winding on w = 1/(z - 1)
  const l28Math = useMemo(() => {
    const walkDeg = Math.max(0, Math.min(360, params.thetaDeg));
    const walkRad = (walkDeg * Math.PI) / 180;
    const r = Math.max(0.25, Math.min(1.1, params.r));

    const zcx = 430;
    const zcy = 540;
    const zScale = 185;
    const wcx = 1390;
    const wcy = 540;
    const wScale = 105;

    // z(phi) = 1 + r*e^{i*phi} => w(phi) = 1/(z - 1) = (1/r)*e^{-i*phi}
    const orbitPts: Array<{ x: number; y: number }> = [];
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const phi = (i / steps) * walkRad;
      const mag = 1 / r;
      orbitPts.push({
        x: wcx + mag * Math.cos(-phi) * wScale,
        y: wcy - mag * Math.sin(-phi) * wScale,
      });
    }
    const mag = 1 / r;
    const wx = wcx + mag * Math.cos(-walkRad) * wScale;
    const wy = wcy - mag * Math.sin(-walkRad) * wScale;

    return {
      walkDeg,
      r,
      mag,
      zcx,
      zcy,
      loopR: r * zScale,
      walkerX: zcx + r * zScale * Math.cos(walkRad),
      walkerY: zcy - r * zScale * Math.sin(walkRad),
      wcx,
      wcy,
      wx,
      wy,
      orbitPath: pointsToPath(orbitPts),
      turns: -walkDeg,
    };
  }, [params.thetaDeg, params.r]);

  // L29: Crystal Lock (Identity Theorem)
  const l29Math = useMemo(() => {
    const tweak = Math.max(0, Math.min(0.6, params.k));
    const shift = Math.max(0.3, Math.min(1.0, params.sigma));
    const seamPtsAnalytic: Array<{ x: number; y: number }> = [];
    const seamPtsTweak: Array<{ x: number; y: number }> = [];
    const pxLeft = 1080;
    const pxW = 640;
    const pyMid = 540;
    const pyScale = 140;

    for (let i = 0; i <= 60; i++) {
      const y = -0.8 + (i / 60) * 1.6;
      const val = 1 / (1 + (shift - 0.5) * 0.4 + y * y);
      const err = tweak * Math.sin(y * 4.2) * 0.85;
      seamPtsAnalytic.push({
        x: pxLeft + (i / 60) * pxW,
        y: pyMid - (val - 0.6) * pyScale,
      });
      seamPtsTweak.push({
        x: pxLeft + (i / 60) * pxW,
        y: pyMid - (val + err - 0.6) * pyScale,
      });
    }

    return {
      tweak,
      shift,
      locked: tweak < 0.015,
      d2Cx: 310 + shift * 170,
      analyticPath: pointsToPath(seamPtsAnalytic),
      tweakPath: pointsToPath(seamPtsTweak),
    };
  }, [params.k, params.sigma]);

  // L30: True Continuation of zeta(s) + Seam Magnifier Loupe
  const l30Math = useMemo(() => {
    const sigmaMin = Math.max(-0.8, Math.min(1.15, params.contMin));
    const seamT = Math.max(1.5, Math.min(8.0, params.t));
    const wcx = 935;
    const wcy = 530;
    const wScale = 135;

    const buildGrid = (sMin: number, sMax: number, tMin: number, tMax: number, cx: number, cy: number, sc: number) => {
      const paths: string[] = [];
      const sigmas: number[] = [];
      for (let s = sMin; s <= sMax + 1e-6; s += 0.25) sigmas.push(Number(s.toFixed(2)));
      const ts: number[] = [];
      for (let t = tMin; t <= tMax + 1e-6; t += 0.5) ts.push(Number(t.toFixed(2)));

      for (const sVal of sigmas) {
        let seg: Array<{ x: number; y: number }> = [];
        for (let i = 0; i <= 32; i++) {
          const tVal = tMin + (i / 32) * (tMax - tMin);
          if (Math.hypot(sVal - 1, tVal) < 0.14) {
            if (seg.length > 1) paths.push(pointsToPath(seg));
            seg = [];
            continue;
          }
          const w = zeta(c(sVal, tVal));
          if (!Number.isFinite(w.re) || !Number.isFinite(w.im) || Math.hypot(w.re, w.im) > 4.5) {
            if (seg.length > 1) paths.push(pointsToPath(seg));
            seg = [];
            continue;
          }
          seg.push({ x: cx + w.re * sc, y: cy - w.im * sc });
        }
        if (seg.length > 1) paths.push(pointsToPath(seg));
      }

      for (const tVal of ts) {
        let seg: Array<{ x: number; y: number }> = [];
        for (let i = 0; i <= 32; i++) {
          const sVal = sMin + (i / 32) * (sMax - sMin);
          if (Math.hypot(sVal - 1, tVal) < 0.14) {
            if (seg.length > 1) paths.push(pointsToPath(seg));
            seg = [];
            continue;
          }
          const w = zeta(c(sVal, tVal));
          if (!Number.isFinite(w.re) || !Number.isFinite(w.im) || Math.hypot(w.re, w.im) > 4.5) {
            if (seg.length > 1) paths.push(pointsToPath(seg));
            seg = [];
            continue;
          }
          seg.push({ x: cx + w.re * sc, y: cy - w.im * sc });
        }
        if (seg.length > 1) paths.push(pointsToPath(seg));
      }
      return paths;
    };

    const basePaths = buildGrid(1.0, 2.25, 1.5, 5.5, wcx, wcy, wScale);
    const extPaths = sigmaMin < 1.0 ? buildGrid(sigmaMin, 1.0, 1.5, 5.5, wcx, wcy, wScale) : [];

    // Right Seam Loupe centered on zeta(1 + i*seamT)
    const zSeam = zeta(c(1.0, seamT));
    const lcx = 1570;
    const lcy = 510;
    const rawSamples: Array<{ re: number; im: number }> = [];
    for (let ds = -0.35; ds <= 0.351; ds += 0.175) {
      for (let i = 0; i <= 12; i++) {
        const dt = -0.35 + (i / 12) * 0.7;
        const w = zeta(c(1.0 + ds, seamT + dt));
        rawSamples.push({ re: w.re - zSeam.re, im: w.im - zSeam.im });
      }
    }
    let maxLDist = 0.05;
    for (const p of rawSamples) {
      const d = Math.hypot(p.re, p.im);
      if (d > maxLDist) maxLDist = d;
    }
    const lScale = Math.min(1800, 175 / maxLDist);
    const loupeBase: string[] = [];
    const loupeExt: string[] = [];
    for (let ds = -0.35; ds <= 0.351; ds += 0.175) {
      const sVal = 1.0 + ds;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 20; i++) {
        const dt = -0.35 + (i / 20) * 0.7;
        const w = zeta(c(sVal, seamT + dt));
        pts.push({ x: lcx + (w.re - zSeam.re) * lScale, y: lcy - (w.im - zSeam.im) * lScale });
      }
      if (ds >= 0) loupeBase.push(pointsToPath(pts));
      else loupeExt.push(pointsToPath(pts));
    }
    for (let dt = -0.35; dt <= 0.351; dt += 0.175) {
      const tVal = seamT + dt;
      const ptsB: Array<{ x: number; y: number }> = [];
      const ptsE: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 12; i++) {
        const sB = 1.0 + (i / 12) * 0.35;
        const wB = zeta(c(sB, tVal));
        ptsB.push({ x: lcx + (wB.re - zSeam.re) * lScale, y: lcy - (wB.im - zSeam.im) * lScale });

        const sE = 1.0 - (i / 12) * 0.35;
        const wE = zeta(c(sE, tVal));
        ptsE.push({ x: lcx + (wE.re - zSeam.re) * lScale, y: lcy - (wE.im - zSeam.im) * lScale });
      }
      loupeBase.push(pointsToPath(ptsB));
      loupeExt.push(pointsToPath(ptsE));
    }

    return {
      sigmaMin,
      seamT,
      zSeam,
      basePaths,
      extPaths,
      loupeBase,
      loupeExt,
      sWallX: 210 + 1.0 * 140,
      sMinX: 210 + sigmaMin * 140,
      seamY: 540 - seamT * 42,
      wSeamX: wcx + zSeam.re * wScale,
      wSeamY: wcy - zSeam.im * wScale,
    };
  }, [params.contMin, params.t]);

  const topology = (
    <>
      {levelNumber === 21 && (
        <>
          <g data-id="z-grid-panel">
            <rect x="110" y="170" width="640" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            {l21Math.zGridLines.map((v) => (
              <g key={`l21-g-${v}`}>
                <line
                  x1={l21Math.zcx - 1.2 * l21Math.zScale}
                  y1={l21Math.zcy - v * l21Math.zScale}
                  x2={l21Math.zcx + 1.2 * l21Math.zScale}
                  y2={l21Math.zcy - v * l21Math.zScale}
                  stroke={v === 0 ? '#8C857B' : '#D8D2C5'}
                  strokeWidth={v === 0 ? 2.2 : 1.5}
                />
                <line
                  x1={l21Math.zcx + v * l21Math.zScale}
                  y1={l21Math.zcy - 1.2 * l21Math.zScale}
                  x2={l21Math.zcx + v * l21Math.zScale}
                  y2={l21Math.zcy + 1.2 * l21Math.zScale}
                  stroke={v === 0 ? '#8C857B' : '#D8D2C5'}
                  strokeWidth={v === 0 ? 2.2 : 1.5}
                />
              </g>
            ))}
          </g>
          <g data-id="z-cell">
            <rect
              x={l21Math.zCellRect.x}
              y={l21Math.zCellRect.y}
              width={l21Math.zCellRect.w}
              height={l21Math.zCellRect.h}
              fill="#B07D2B"
              fillOpacity="0.28"
              stroke="#B07D2B"
              strokeWidth="3.5"
            />
          </g>
          <g data-id="w-fabric-panel">
            <rect x="970" y="170" width="840" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="1010" y1={l21Math.wcy} x2="1770" y2={l21Math.wcy} stroke="#E4DEC9" strokeWidth="1.5" />
            <line x1={l21Math.wcx} y1="210" x2={l21Math.wcx} y2="870" stroke="#E4DEC9" strokeWidth="1.5" />
          </g>
          <g data-id="w-cell">
            <path d={l21Math.wCellPath} fill="#B07D2B" fillOpacity="0.28" stroke="#B07D2B" strokeWidth="3.5" />
          </g>
        </>
      )}

      {levelNumber === 22 && (
        <>
          <defs>
            <clipPath id="l22-flow-clip">
              <rect x="114" y="232" width="652" height="572" rx="4" />
            </clipPath>
          </defs>
          <g data-id="flow-panel">
            <rect x="110" y="170" width="660" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <g clipPath="url(#l22-flow-clip)">
              {l22Math.uContours.map((d, i) => (
                <path key={`l22-uc-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity={i === 3 ? 0.45 : 0.22} strokeWidth={i === 3 ? 2.4 : 1.5} strokeDasharray={i === 3 ? undefined : '4 3'} />
              ))}
              {l22Math.vContours.map((d, i) => (
                <path key={`l22-vc-${i}`} d={d} fill="none" stroke="#2D6A4F" strokeOpacity={i === 3 ? 0.45 : 0.22} strokeWidth={i === 3 ? 2.4 : 1.5} strokeDasharray={i === 3 ? undefined : '4 3'} />
              ))}
            </g>
          </g>
          <g data-id="probe-ring">
            <circle cx="430" cy="540" r="165" fill="none" stroke="#5E5A52" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="6 4" />
            <circle cx="430" cy="540" r="7" fill="#1A1917" />
          </g>
          <g data-id="probe-ray" data-origin="430 540">
            <line x1="430" y1="540" x2={l22Math.probeEnd.x} y2={l22Math.probeEnd.y} stroke="#5E5A52" strokeWidth="3.5" strokeDasharray="5 3" />
            <circle cx={l22Math.probeEnd.x} cy={l22Math.probeEnd.y} r="7" fill="#5E5A52" stroke="#FCFBF7" strokeWidth="2" />
          </g>
          <g data-id="grad-vectors" data-origin="430 540">
            <path d={l22Math.gradArcD} fill="none" stroke={l22Math.isAnalytic ? '#B07D2B' : '#C0392B'} strokeWidth="3.5" />
            <line x1="430" y1="540" x2={l22Math.guEnd.x} y2={l22Math.guEnd.y} stroke="#1D4E89" strokeWidth="5.5" markerEnd="url(#arrow-blue)" />
            <line x1="430" y1="540" x2={l22Math.gvEnd.x} y2={l22Math.gvEnd.y} stroke="#2D6A4F" strokeWidth="5.5" markerEnd="url(#arrow-green)" />
            <circle cx={l22Math.guEnd.x} cy={l22Math.guEnd.y} r="6" fill="#1D4E89" />
            <circle cx={l22Math.gvEnd.x} cy={l22Math.gvEnd.y} r="6" fill="#2D6A4F" />
          </g>
          <g data-id="deriv-panel">
            <rect x="1030" y="170" width="760" height="740" rx="6" fill="#FCFBF7" stroke={l22Math.isAnalytic ? '#2D6A4F' : '#C0392B'} strokeWidth="2.5" />
            <line x1="1070" y1="540" x2="1750" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="1390" y1="210" x2="1390" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="deriv-vec" data-origin="1390 540">
            <line x1={l22Math.wcx} y1={l22Math.wcy} x2={l22Math.derivEnd.x} y2={l22Math.derivEnd.y} stroke="#B07D2B" strokeWidth="5" markerEnd="url(#arrow-brass)" />
            <circle cx={l22Math.derivEnd.x} cy={l22Math.derivEnd.y} r="8" fill="#B07D2B" />
          </g>
        </>
      )}

      {levelNumber === 23 && (
        <>
          <g data-id="z-amp-panel">
            <rect x="70" y="170" width="490" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="95" y1="530" x2="535" y2="530" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="315" y1="210" x2="315" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="z-micro-sq">
            <path d={l23Math.zSqPath} fill="#1D4E89" fillOpacity="0.24" stroke="#1D4E89" strokeWidth="3.5" />
            <circle cx={l23Math.zDot.x} cy={l23Math.zDot.y} r="6" fill="#1D4E89" />
          </g>
          <g data-id="w-amp-panel">
            <rect x="630" y="170" width="610" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="660" y1="530" x2="1210" y2="530" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="935" y1="210" x2="935" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="w-micro-sq">
            <path d={l23Math.wSqPath} fill="#B07D2B" fillOpacity="0.28" stroke="#B07D2B" strokeWidth="3.5" />
            <circle cx={l23Math.wDot.x} cy={l23Math.wDot.y} r="6" fill="#B07D2B" />
          </g>
          <g data-id="amp-loupe">
            <rect x="1290" y="170" width="560" height="740" rx="6" fill="#FCFBF7" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx="1570" cy="510" r="205" fill="#F7F4EC" stroke="#B07D2B" strokeWidth="3.5" />
            <line x1="1365" y1="510" x2="1775" y2="510" stroke="#D8D2C5" strokeWidth="1.5" strokeDasharray="6 6" />
            <line x1="1570" y1="305" x2="1570" y2="715" stroke="#D8D2C5" strokeWidth="1.5" strokeDasharray="6 6" />
          </g>
        </>
      )}

      {levelNumber === 24 && (
        <>
          <g data-id="prot-z-panel">
            <rect x="110" y="170" width="660" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="150" y1="550" x2="730" y2="550" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="430" y1="210" x2="430" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="prot-z-arms">
            <line x1={l24Math.zx} y1={l24Math.zy} x2={l24Math.zx + 125} y2={l24Math.zy} stroke="#1D4E89" strokeWidth="5" markerEnd="url(#arrow-blue)" />
            <line x1={l24Math.zx} y1={l24Math.zy} x2={l24Math.zx} y2={l24Math.zy - 125} stroke="#2D6A4F" strokeWidth="5" markerEnd="url(#arrow-green)" />
            <rect x={l24Math.zx} y={l24Math.zy - 24} width="24" height="24" fill="none" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx={l24Math.zx} cy={l24Math.zy} r="7" fill="#1A1917" />
          </g>
          <g data-id="prot-w-panel">
            <rect x="1010" y="170" width="780" height="740" rx="6" fill="#FCFBF7" stroke="#2D6A4F" strokeWidth="2.5" />
            <line x1="1050" y1="550" x2="1750" y2="550" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="1390" y1="210" x2="1390" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="prot-w-arms">
            <line x1={l24Math.wx} y1={l24Math.wy} x2={l24Math.wArm1.x} y2={l24Math.wArm1.y} stroke="#1D4E89" strokeWidth="5" markerEnd="url(#arrow-blue)" />
            <line x1={l24Math.wx} y1={l24Math.wy} x2={l24Math.wArm2.x} y2={l24Math.wArm2.y} stroke="#2D6A4F" strokeWidth="5" markerEnd="url(#arrow-green)" />
            <circle cx={l24Math.wx} cy={l24Math.wy} r="7" fill="#B07D2B" />
          </g>
          <g data-id="prot-readout">
            <rect x="1060" y="790" width="680" height="84" rx="4" fill="#EFECE3" stroke="#D8D2C5" strokeWidth="2" />
          </g>
        </>
      )}

      {levelNumber === 25 && (
        <>
          <g data-id="branch-z-panel">
            <rect x="110" y="170" width="660" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="150" y1="550" x2="730" y2="550" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="430" y1="210" x2="430" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="branch-origin">
            <circle cx="430" cy="550" r="14" fill="#C0392B" fillOpacity="0.2" stroke="#C0392B" strokeWidth="3.5" />
            <circle cx={l25Math.zx0} cy={l25Math.zy0} r="7" fill="#1D4E89" />
          </g>
          <g data-id="branch-w-panel">
            <rect x="1010" y="170" width="780" height="740" rx="6" fill="#FCFBF7" stroke={l25Math.isBroken ? '#C0392B' : '#2D6A4F'} strokeWidth="2.5" />
            <line x1="1050" y1="550" x2="1750" y2="550" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="1390" y1="210" x2="1390" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
        </>
      )}

      {levelNumber === 26 && (
        <>
          <g data-id="harm-map">
            <rect x="110" y="170" width="660" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="150" y1="540" x2="730" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="430" y1="210" x2="430" y2="870" stroke="#D8D2C5" strokeWidth="2" />
            {[-140, -70, 70, 140].map((d) => (
              <g key={`saddle-${d}`}>
                <path d={`M ${430 - 180} ${540 + d} Q 430 ${540 - d * 0.6} ${430 + 180} ${540 + d}`} fill="none" stroke="#1D4E89" strokeOpacity="0.22" strokeWidth="2" />
              </g>
            ))}
          </g>
          <g data-id="harm-ring">
            <circle cx={l26Math.ringCx} cy={l26Math.ringCy} r={l26Math.ringR} fill="#B07D2B" fillOpacity="0.12" stroke="#B07D2B" strokeWidth="3.5" />
          </g>
          <g data-id="harm-center">
            <circle cx={l26Math.ringCx} cy={l26Math.ringCy} r="9" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2.5" />
          </g>
          <g data-id="avg-panel">
            <rect x="1010" y="170" width="780" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="1090" y1="540" x2="1710" y2="540" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="avg-mean-line">
            <line x1="1090" y1={l26Math.meanY} x2="1710" y2={l26Math.meanY} stroke="#B07D2B" strokeWidth="3.5" strokeDasharray="8 5" />
          </g>
        </>
      )}

      {levelNumber === 27 && (
        <>
          <g data-id="mod-disk">
            <rect x="110" y="170" width="660" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <circle cx={l27Math.zcx} cy={l27Math.zcy} r={l27Math.diskR} fill="#1D4E89" fillOpacity="0.08" stroke="#1D4E89" strokeWidth="3.5" />
          </g>
          <g data-id="mod-contours">
            {[0.3, 0.6, 0.9, 1.15].map((f) => (
              <circle key={`mc-${f}`} cx={l27Math.zcx} cy={l27Math.zcy} r={l27Math.diskR * (f / 1.35)} fill="none" stroke="#B07D2B" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="5 4" />
            ))}
          </g>
          <g data-id="mod-ascent">
            <line x1={l27Math.zcx} y1={l27Math.zcy} x2={l27Math.rayEnd.x} y2={l27Math.rayEnd.y} stroke="#C0392B" strokeWidth="4.5" markerEnd="url(#arrow-red)" />
          </g>
          <g data-id="mod-profile-panel">
            <rect x="1010" y="170" width="780" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="1090" y1="780" x2="1710" y2="780" stroke="#8C857B" strokeWidth="2.5" />
          </g>
          <g data-id="mod-boundary-max">
            <line x1="1090" y1={l27Math.boundaryY} x2="1710" y2={l27Math.boundaryY} stroke="#C0392B" strokeWidth="3" strokeDasharray="7 5" />
            <circle cx="1710" cy={l27Math.boundaryY} r="9" fill="#C0392B" />
          </g>
        </>
      )}

      {levelNumber === 28 && (
        <>
          <g data-id="pole-z-panel">
            <rect x="110" y="170" width="660" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="150" y1="540" x2="730" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="430" y1="210" x2="430" y2="870" stroke="#D8D2C5" strokeWidth="2" />
            <circle cx={l28Math.zcx} cy={l28Math.zcy} r="14" fill="#C0392B" fillOpacity="0.25" stroke="#C0392B" strokeWidth="4" />
          </g>
          <g data-id="pole-loop">
            <circle cx={l28Math.zcx} cy={l28Math.zcy} r={l28Math.loopR} fill="none" stroke="#1D4E89" strokeWidth="3" strokeDasharray="6 4" />
          </g>
          <g data-id="pole-walker">
            <circle cx={l28Math.walkerX} cy={l28Math.walkerY} r="11" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="3" />
          </g>
          <g data-id="pole-w-panel">
            <rect x="1010" y="170" width="780" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="1050" y1="540" x2="1750" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="1390" y1="210" x2="1390" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="pole-beacon" data-origin="1390 540">
            <line x1={l28Math.wcx} y1={l28Math.wcy} x2={l28Math.wx} y2={l28Math.wy} stroke="#B07D2B" strokeWidth="5" markerEnd="url(#arrow-brass)" />
            <circle cx={l28Math.wx} cy={l28Math.wy} r="8" fill="#B07D2B" />
          </g>
        </>
      )}

      {levelNumber === 29 && (
        <>
          <g data-id="disk-base">
            <rect x="110" y="170" width="720" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <circle cx="310" cy="540" r="175" fill="#1D4E89" fillOpacity="0.14" stroke="#1D4E89" strokeWidth="3.5" />
          </g>
          <g data-id="disk-ext">
            <circle cx={l29Math.d2Cx} cy="540" r="175" fill="#B07D2B" fillOpacity="0.14" stroke="#B07D2B" strokeWidth="3.5" />
          </g>
          <g data-id="overlap-lens">
            <ellipse cx={(310 + l29Math.d2Cx) / 2} cy="540" rx="65" ry="125" fill="#2D6A4F" fillOpacity="0.18" stroke="#2D6A4F" strokeWidth="3" strokeDasharray="6 4" />
          </g>
          <g data-id="seam-panel">
            <rect x="1010" y="170" width="780" height="740" rx="6" fill="#FCFBF7" stroke={l29Math.locked ? '#2D6A4F' : '#C0392B'} strokeWidth="2.5" />
            <line x1="1080" y1="540" x2="1720" y2="540" stroke="#D8D2C5" strokeWidth="2" />
          </g>
        </>
      )}

      {levelNumber === 30 && (
        <>
          <defs>
            <clipPath id="l30-zoom-clip">
              <circle cx="1570" cy="510" r="205" />
            </clipPath>
          </defs>
          <g data-id="cont-s-panel">
            <rect x="70" y="170" width="490" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <rect x={l30Math.sWallX} y="190" width={540 - l30Math.sWallX} height="700" fill="#1D4E89" fillOpacity="0.12" />
            <rect x={Math.max(85, l30Math.sMinX)} y="190" width={Math.max(0, l30Math.sWallX - Math.max(85, l30Math.sMinX))} height="700" fill="#B07D2B" fillOpacity="0.16" />
            <circle cx={l30Math.sWallX} cy={l30Math.seamY} r="9" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2.5" />
          </g>
          <g data-id="cont-wall">
            <line x1={l30Math.sWallX} y1="190" x2={l30Math.sWallX} y2="890" stroke="#C0392B" strokeWidth="4" strokeDasharray="8 5" />
            <circle cx={l30Math.sWallX} cy="540" r="11" fill="#C0392B" fillOpacity="0.25" stroke="#C0392B" strokeWidth="3.5" />
          </g>
          <g data-id="cont-w-panel">
            <rect x="630" y="170" width="610" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="660" y1="530" x2="1210" y2="530" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="935" y1="210" x2="935" y2="870" stroke="#D8D2C5" strokeWidth="2" />
            <circle cx={l30Math.wSeamX} cy={l30Math.wSeamY} r="9" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2.5" />
          </g>
          <g data-id="cont-loupe">
            <rect x="1290" y="170" width="560" height="740" rx="6" fill="#FCFBF7" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx="1570" cy="510" r="205" fill="#F7F4EC" stroke="#B07D2B" strokeWidth="3.5" />
            <circle cx="1570" cy="510" r="7" fill="#B07D2B" />
          </g>
        </>
      )}
    </>
  );

  const flows = (
    <>
      {levelNumber === 21 && (
        <>
          <g data-id="map-bridge">
            <path id="map-bridge" d="M 750 540 L 970 540" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="w-curves-h">
            {l21Math.hPaths.map((d, idx) => (
              <path key={`wh-${idx}`} id={idx === 3 ? 'w-curves-h' : undefined} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.72" strokeWidth={idx === 3 ? 3 : 2} />
            ))}
          </g>
          <g data-id="w-curves-v">
            {l21Math.vPaths.map((d, idx) => (
              <path key={`wv-${idx}`} id={idx === 3 ? 'w-curves-v' : undefined} d={d} fill="none" stroke="#2D6A4F" strokeOpacity="0.72" strokeWidth={idx === 3 ? 3 : 2} />
            ))}
          </g>
        </>
      )}

      {levelNumber === 22 && (
        <>
          <g data-id="slope-bridge">
            <path id="slope-bridge" d="M 770 540 L 1030 540" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="deriv-locus">
            <path id="deriv-locus" d={l22Math.locusPath} fill="none" stroke={l22Math.isAnalytic ? '#2D6A4F' : '#C0392B'} strokeWidth="4" />
            {l22Math.isAnalytic && (
              <circle cx={l22Math.derivEnd.x} cy={l22Math.derivEnd.y} r="18" fill="#2D6A4F" fillOpacity="0.18" stroke="#2D6A4F" strokeWidth="3" />
            )}
          </g>
        </>
      )}

      {levelNumber === 23 && (
        <>
          <g data-id="amp-bridge">
            <path id="amp-bridge" d="M 560 530 L 630 530" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="amp-loupe-sq">
            <path id="amp-loupe-sq-ref" d={l23Math.loupeRefPath} fill="none" stroke="#1D4E89" strokeOpacity="0.35" strokeDasharray="5 4" strokeWidth="2.5" />
            <path id="amp-loupe-sq" d={l23Math.loupePath} fill="#B07D2B" fillOpacity="0.22" stroke="#B07D2B" strokeWidth="3.5" />
          </g>
        </>
      )}

      {levelNumber === 24 && (
        <g data-id="prot-arc">
          <path id="prot-arc" d={l24Math.arcD} fill="none" stroke="#B07D2B" strokeWidth="4" />
        </g>
      )}

      {levelNumber === 25 && (
        <>
          <g data-id="branch-wedge-z">
            <path id="branch-wedge-z" d={l25Math.rayZ1Path} fill="none" stroke="#1D4E89" strokeWidth="4" />
            <path d={l25Math.rayZ2Path} fill="none" stroke="#2D6A4F" strokeWidth="4" />
          </g>
          <g data-id="branch-wedge-w">
            <path id="branch-wedge-w" d={l25Math.rayW1Path} fill="none" stroke="#1D4E89" strokeWidth="4" />
            <path d={l25Math.rayW2Path} fill="none" stroke="#2D6A4F" strokeWidth="4" />
          </g>
          <g data-id="branch-angle-arc">
            <path id="branch-angle-arc" d={l25Math.arcD} fill="none" stroke={l25Math.isBroken ? '#C0392B' : '#B07D2B'} strokeWidth="4.5" />
          </g>
        </>
      )}

      {levelNumber === 26 && (
        <g data-id="avg-wave">
          <path id="avg-wave" d={l26Math.wavePath} fill="none" stroke="#1D4E89" strokeWidth="4" />
        </g>
      )}

      {levelNumber === 27 && (
        <g data-id="mod-profile-curve">
          <path id="mod-profile-curve" d={l27Math.profilePath} fill="none" stroke="#1D4E89" strokeWidth="4" />
        </g>
      )}

      {levelNumber === 28 && (
        <g data-id="pole-orbit">
          <path id="pole-orbit" d={l28Math.orbitPath} fill="none" stroke="#C0392B" strokeWidth="3.5" />
        </g>
      )}

      {levelNumber === 29 && (
        <>
          <g data-id="seam-analytic">
            <path id="seam-analytic" d={l29Math.analyticPath} fill="none" stroke="#1D4E89" strokeWidth="4.5" />
          </g>
          <g data-id="seam-tweak">
            <path id="seam-tweak" d={l29Math.tweakPath} fill="none" stroke={l29Math.locked ? '#2D6A4F' : '#C0392B'} strokeWidth="3.5" strokeDasharray={l29Math.locked ? undefined : '7 4'} />
          </g>
        </>
      )}

      {levelNumber === 30 && (
        <>
          <g data-id="cont-w-base">
            {l30Math.basePaths.map((d, i) => (
              <path key={`cb-${i}`} id={i === 0 ? 'cont-w-base' : undefined} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.82" strokeWidth="2.2" />
            ))}
          </g>
          <g data-id="cont-w-ext">
            {l30Math.extPaths.map((d, i) => (
              <path key={`ce-${i}`} id={i === 0 ? 'cont-w-ext' : undefined} d={d} fill="none" stroke="#B07D2B" strokeOpacity="0.88" strokeWidth="2.2" />
            ))}
          </g>
          <g data-id="cont-loupe-grid" clipPath="url(#l30-zoom-clip)">
            {l30Math.loupeBase.map((d, i) => (
              <path key={`lb-${i}`} id={i === 0 ? 'cont-loupe-grid' : undefined} d={d} fill="none" stroke="#1D4E89" strokeWidth="2.6" />
            ))}
            {l30Math.loupeExt.map((d, i) => (
              <path key={`le-${i}`} d={d} fill="none" stroke="#B07D2B" strokeWidth="2.6" />
            ))}
          </g>
        </>
      )}
    </>
  );

  const annotations = (
    <>
      {levelNumber === 21 && (
        <>
          <text data-owner="z-grid-panel" x="145" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">z-PLANE (SQUARE GRID)</text>
          <text data-owner="z-cell" x="145" y="865" fill="#B07D2B" fontSize="19" fontWeight="700">Highlighted Cell x₀ = {l21Math.cellX.toFixed(2)}</text>
          <text data-owner="map-bridge" x="780" y="510" fill="#B07D2B" fontSize="20" fontWeight="700">w = (1-r)z + r·z²</text>
          <text data-owner="w-fabric-panel" x="1005" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">w-PLANE (CONFORMAL FABRIC, r = {l21Math.warp.toFixed(2)})</text>
          <text data-owner="w-cell" x="1005" y="865" fill="#B07D2B" fontSize="19" fontWeight="700">Every 90° corner stays 90°</text>
        </>
      )}

      {levelNumber === 22 && (
        <>
          <text data-owner="flow-panel" x="145" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">z₀ COMPASS · GRADIENTS ∇u &amp; ∇v</text>
          <text data-owner="grad-vectors" x={l22Math.guEnd.x + 12} y={l22Math.guEnd.y + 6} fill="#1D4E89" fontSize="19" fontWeight="700">∇u</text>
          <text data-owner="grad-vectors" x={l22Math.gvEnd.x + 12} y={l22Math.gvEnd.y - 6} fill="#2D6A4F" fontSize="19" fontWeight="700">∇v</text>
          <text data-owner="grad-vectors" x="145" y="832" fill={l22Math.isAnalytic ? '#2D6A4F' : '#C0392B'} fontSize="18" fontWeight="700">
            ∠(∇u, ∇v) = {l22Math.gradAngleDeg.toFixed(1)}° · |∇u|/|∇v| = {l22Math.gradRatio.toFixed(2)}
          </text>
          <text data-owner="probe-ray" x="145" y="868" fill="#1D4E89" fontSize="18" fontWeight="700">Approach θ = {params.thetaDeg.toFixed(0)}° (shear p = {l22Math.shear.toFixed(2)})</text>
          <text data-owner="slope-bridge" x="815" y="510" fill="#B07D2B" fontSize="19" fontWeight="700">Δf / Δz</text>
          <text data-owner="deriv-panel" x="1065" y="218" fill={l22Math.isAnalytic ? '#2D6A4F' : '#C0392B'} fontSize="21" fontWeight="700">
            {l22Math.isAnalytic ? 'CAUCHY–RIEMANN LOCKED (1 SLOPE)' : 'SHEARED (SLOPE DEPENDS ON θ)'}
          </text>
          <text data-owner="deriv-vec" x="1065" y="868" fill="#B07D2B" fontSize="19" fontWeight="700">Slope = {l22Math.curSlope.re.toFixed(2)} + {l22Math.curSlope.im.toFixed(2)}i</text>
        </>
      )}

      {levelNumber === 23 && (
        <>
          <text data-owner="z-amp-panel" x="95" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">z-PLANE (TINY SQUARE)</text>
          <text data-owner="z-micro-sq" x="95" y="865" fill="#1D4E89" fontSize="18" fontWeight="700">z₀ = {l23Math.z0.re.toFixed(2)} + {l23Math.z0.im.toFixed(2)}i</text>
          <text data-owner="amp-bridge" x="565" y="505" fill="#B07D2B" fontSize="17" fontWeight="700">× f′(z₀)</text>
          <text data-owner="w-amp-panel" x="660" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">w = z² (MAPPED SQUARE)</text>
          <text data-owner="w-micro-sq" x="660" y="865" fill="#B07D2B" fontSize="18" fontWeight="700">w₀ = {l23Math.w0.re.toFixed(2)} + {l23Math.w0.im.toFixed(2)}i</text>
          <text data-owner="amp-loupe" x="1320" y="218" fill="#B07D2B" fontSize="20" fontWeight="700">AMPLITWIST LOUPE</text>
          <text data-owner="amp-loupe-sq" x="1320" y="828" fill="#1D4E89" fontSize="18" fontWeight="700">Scale |f′(z₀)| = {l23Math.scaleMag.toFixed(2)}×</text>
          <text data-owner="amp-loupe-sq" x="1320" y="865" fill="#B07D2B" fontSize="18" fontWeight="700">Twist arg(f′(z₀)) = {l23Math.twistDeg.toFixed(1)}°</text>
        </>
      )}

      {levelNumber === 24 && (
        <>
          <text data-owner="prot-z-panel" x="145" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">z-PLANE (RIGHT ANGLE AT z₀)</text>
          <text data-owner="prot-z-arms" x="145" y="865" fill="#1D4E89" fontSize="19" fontWeight="700">z₀ = {l24Math.r.toFixed(2)} ∠ {params.thetaDeg.toFixed(0)}° (90.0°)</text>
          <text data-owner="prot-w-panel" x="1045" y="218" fill="#2D6A4F" fontSize="21" fontWeight="700">w-PLANE (CONFORMAL PROTRACTOR)</text>
          <text data-owner="prot-readout" x="1090" y="840" fill="#1A1917" fontSize="22" fontWeight="700">
            Measured Corner Angle = {l24Math.angleDeg.toFixed(1)}° · Preserved!
          </text>
        </>
      )}

      {levelNumber === 25 && (
        <>
          <text data-owner="branch-z-panel" x="145" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">z-PLANE (WEDGE α = {l25Math.alphaDeg.toFixed(0)}°)</text>
          <text data-owner="branch-origin" x="145" y="865" fill="#C0392B" fontSize="19" fontWeight="700">Distance from branch z = 0: r = {l25Math.dist.toFixed(2)}</text>
          <text data-owner="branch-w-panel" x="1045" y="218" fill={l25Math.isBroken ? '#C0392B' : '#2D6A4F'} fontSize="21" fontWeight="700">
            {l25Math.isBroken ? 'BRANCH POINT HIT (f′(0) = 0)' : 'AWAY FROM ORIGIN (f′(z) ≠ 0)'}
          </text>
          <text data-owner="branch-angle-arc" x="1045" y="865" fill={l25Math.isBroken ? '#C0392B' : '#B07D2B'} fontSize="21" fontWeight="700">
            Mapped Opening Angle = {l25Math.mappedAngleDeg.toFixed(0)}° {l25Math.isBroken ? '(DOUBLED!)' : '(PRESERVED)'}
          </text>
        </>
      )}

      {levelNumber === 26 && (
        <>
          <text data-owner="harm-map" x="145" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">HARMONIC SADDLE u(x,y) = x² - y²</text>
          <text data-owner="harm-center" x="145" y="865" fill="#1D4E89" fontSize="19" fontWeight="700">Center u(z₀) = {l26Math.uCenter.toFixed(3)} (r = {l26Math.rad.toFixed(2)})</text>
          <text data-owner="avg-panel" x="1045" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">RING VALUES u(z₀ + r·e^(iφ))</text>
          <text data-owner="avg-mean-line" x="1045" y="865" fill="#B07D2B" fontSize="20" fontWeight="700">Ring Average = {l26Math.uCenter.toFixed(3)} = Exact Center!</text>
        </>
      )}

      {levelNumber === 27 && (
        <>
          <text data-owner="mod-disk" x="145" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">DISK |z| ≤ 1.35 (|z² + {l27Math.kShift.toFixed(2)}|)</text>
          <text data-owner="mod-ascent" x="145" y="865" fill="#C0392B" fontSize="19" fontWeight="700">Center |f(0)| = {l27Math.interiorVal.toFixed(2)}</text>
          <text data-owner="mod-profile-panel" x="1045" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">RADIAL HEIGHT PROFILE</text>
          <text data-owner="mod-boundary-max" x="1045" y="865" fill="#C0392B" fontSize="20" fontWeight="700">Boundary Peak = {l27Math.boundaryVal.toFixed(2)} (Always on Rim!)</text>
        </>
      )}

      {levelNumber === 28 && (
        <>
          <text data-owner="pole-z-panel" x="145" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">z-PLANE (WALK AROUND POLE z = 1)</text>
          <text data-owner="pole-walker" x="145" y="865" fill="#1D4E89" fontSize="19" fontWeight="700">Walk Angle = +{l28Math.walkDeg.toFixed(0)}° (r = {l28Math.r.toFixed(2)})</text>
          <text data-owner="pole-w-panel" x="1045" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">w = 1/(z-1) LIGHTHOUSE BEACON</text>
          <text data-owner="pole-orbit" x="1045" y="865" fill="#C0392B" fontSize="20" fontWeight="700">Beacon Spin = {l28Math.turns.toFixed(0)}° · Height 1/r = {l28Math.mag.toFixed(2)}</text>
        </>
      )}

      {levelNumber === 29 && (
        <>
          <text data-owner="disk-base" x="145" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">OVERLAPPING ANALYTIC DISKS</text>
          <text data-owner="overlap-lens" x="145" y="865" fill="#2D6A4F" fontSize="19" fontWeight="700">Shared Overlap Lens Forces Agreement</text>
          <text data-owner="seam-panel" x="1045" y="218" fill={l29Math.locked ? '#2D6A4F' : '#C0392B'} fontSize="21" fontWeight="700">
            {l29Math.locked ? 'CRYSTAL LOCKED (UNIQUE CONTINUATION)' : `SEAM TORN! (tweak k = ${l29Math.tweak.toFixed(2)})`}
          </text>
          <text data-owner="seam-tweak" x="1045" y="865" fill={l29Math.locked ? '#2D6A4F' : '#C0392B'} fontSize="19" fontWeight="700">
            {l29Math.locked ? 'Zero mismatch across the overlap seam' : 'Non-analytic patch violates Identity Theorem'}
          </text>
        </>
      )}

      {levelNumber === 30 && (
        <>
          <text data-owner="cont-s-panel" x="95" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">s-PLANE (σ_min = {l30Math.sigmaMin.toFixed(2)})</text>
          <text data-owner="cont-wall" x="95" y="865" fill="#C0392B" fontSize="18" fontWeight="700">Series Wall Re(s) = 1 (Pole s = 1)</text>
          <text data-owner="cont-w-panel" x="660" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">w = ζ(s) CONFORMAL FABRIC</text>
          <text data-owner="cont-w-ext" x="660" y="865" fill="#B07D2B" fontSize="18" fontWeight="700">Blue (σ &gt; 1) + Brass (σ &lt; 1) Lock Smoothly</text>
          <text data-owner="cont-loupe" x="1320" y="218" fill="#B07D2B" fontSize="20" fontWeight="700">SEAM LOUPE · s = 1 + {l30Math.seamT.toFixed(1)}i</text>
          <text data-owner="cont-loupe-grid" x="1320" y="865" fill="#2D6A4F" fontSize="17" fontWeight="700">Zero kink across Re(s) = 1: Unique Crystal!</text>
        </>
      )}
    </>
  );

  return (
    <ObservatoryStage
      engineId="E3"
      spec={spec}
      stepIndex={stepIndex}
      inspectorOpen={inspectorOpen}
      hudHeader={hud.header}
      hudBadge={hud.badge}
      hudFooter={hud.footer}
      topology={topology}
      flows={flows}
      annotations={annotations}
    />
  );
}
