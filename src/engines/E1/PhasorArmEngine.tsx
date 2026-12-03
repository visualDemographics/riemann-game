import { useMemo } from 'react';
import { c } from '../../math/complex.ts';
import { zeta } from '../../math/zeta.ts';
import { ObservatoryStage } from '../ObservatoryStage.tsx';
import type { EngineStageProps } from '../types.ts';

function buildConformalPaths(
  sigmaValues: readonly number[],
  _tMin: number,
  tMax: number,
  tLines: readonly number[],
  sigmaMin: number,
  sigmaMax: number,
): string {
  const cx = 1450;
  const cy = 540;
  const scale = 95;
  const segs: string[] = [];

  // Vertical s-lines (constant sigma, varying t) -> nested loops around w = 1
  for (const sigma of sigmaValues) {
    const pts: string[] = [];
    const samples = 360;
    for (let j = 0; j <= samples; j++) {
      // Non-linear u^3 concentration near t = 0 where curvature is sharpest
      const u = (j / samples) * 2 - 1;
      const t = (tMax * Math.sign(u) * (Math.abs(u) * 0.35 + Math.pow(Math.abs(u), 2.2) * 0.65));
      if (Math.abs(sigma - 1) < 0.12 && Math.abs(t) < 0.18) continue;
      const w = zeta(c(sigma, t));
      const sx = cx + w.re * scale;
      const sy = cy - w.im * scale;
      if (!Number.isFinite(sx) || !Number.isFinite(sy)) continue;
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    if (pts.length > 1) segs.push(pts.join(' '));
  }

  // Horizontal s-lines (constant t, varying sigma) -> orthogonal radiating curves
  for (const t of tLines) {
    const pts: string[] = [];
    const samples = 160;
    for (let i = 0; i <= samples; i++) {
      const sigma = sigmaMin + (i / samples) * (sigmaMax - sigmaMin);
      if (Math.abs(sigma - 1) < 0.12 && Math.abs(t) < 0.18) continue;
      const w = zeta(c(sigma, t));
      const sx = cx + w.re * scale;
      const sy = cy - w.im * scale;
      if (!Number.isFinite(sx) || !Number.isFinite(sy)) continue;
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    if (pts.length > 1) segs.push(pts.join(' '));
  }

  return segs.join(' ');
}

function getPartialSumChain(sigma: number, t: number, maxN = 55) {
  const pts: Array<{ re: number; im: number }> = [{ re: 0, im: 0 }];
  let re = 0;
  let im = 0;
  let nextSample = 1;
  for (let n = 1; n <= maxN; n++) {
    const r = Math.pow(n, -sigma);
    const angle = -t * Math.log(n);
    re += r * Math.cos(angle);
    im += r * Math.sin(angle);
    if (n <= 120 || n >= nextSample || n === maxN) {
      pts.push({ re, im });
      if (n > 120) {
        nextSample = Math.max(n + 1, Math.round(n * 1.018));
      }
    }
  }
  return pts;
}

const HUD_TEXT: Record<number, { header: string; badge: string; footer: string }> = {
  0: {
    header: 'LEVEL 00 // CONFORMAL ζ(s) & ANALYTIC CONTINUATION',
    badge: 'OVERTURE · BASE → sin & Γ',
    footer: 'Interactive Mode: Sweep σ_min leftward past Re(s) = 1 to extend the conformal map live.',
  },
  1: {
    header: 'LEVEL 01 // THE 1D LINE & 180° FLIP',
    badge: 'WORLD 1 · ENGINE E1 · PHASOR',
    footer: 'Interactive Mode: Scrub k across [-2, 2] below, or press I to inspect Object IDs.',
  },
  2: {
    header: 'LEVEL 02 // HALF A FLIP (i)',
    badge: 'WORLD 1 · ENGINE E1 · IMAGINARY UNIT',
    footer: 'Interactive Mode: Scrub angle θ through 90° and 180°.',
  },
  3: {
    header: 'LEVEL 03 // 2D COORDINATES (z = x + iy)',
    badge: 'WORLD 1 · ENGINE E1 · CARTESIAN',
    footer: 'Interactive Mode: Scrub Re(z) and Im(z) to steer z = x + iy.',
  },
  4: {
    header: 'LEVEL 04 // RADAR FORM (r, θ)',
    badge: 'WORLD 1 · ENGINE E1 · POLAR',
    footer: 'Interactive Mode: Scrub radius r and heading θ.',
  },
  5: {
    header: 'LEVEL 05 // HEAD-TO-TAIL ADDITION',
    badge: 'WORLD 1 · ENGINE E1 · ROBOTIC ARM',
    footer: 'Interactive Mode: Rotate the second arm z_2 to steer z_1 + z_2.',
  },
  6: {
    header: 'LEVEL 06 // SCALE & SPIN (z₁ · z₂)',
    badge: 'WORLD 1 · ENGINE E1 · MULTIPLICATION',
    footer: 'Interactive Mode: Scrub r₂ and θ₂ to multiply lengths and add angles.',
  },
  7: {
    header: 'LEVEL 07 // THE ORBIT (e^{iθ})',
    badge: 'WORLD 1 · ENGINE E1 · EULER ORBIT',
    footer: 'Interactive Mode: Scrub angle θ around the unit circle.',
  },
  8: {
    header: 'LEVEL 08 // GROWING SPIRALS (e^{σ+it})',
    badge: 'WORLD 1 · ENGINE E1 · LOG SPIRAL',
    footer: 'Interactive Mode: Scrub σ (growth) and t (spin) independently.',
  },
  9: {
    header: 'LEVEL 09 // COMPLEX EXPONENTS (2^s)',
    badge: 'WORLD 1 · ENGINE E1 · BASE 2',
    footer: 'Interactive Mode: Scrub σ and t to drive 2^s = e^{s ln 2}.',
  },
  10: {
    header: 'LEVEL 10 // THE ZETA ATOM (n^-s)',
    badge: 'WORLD 1 · ENGINE E1 · SYNCED',
    footer: 'Interactive Mode: Scrub σ, t, and n below to drive n^{-s}.',
  },
  17: {
    header: 'LEVEL 17 // COMPLEX COILING',
    badge: 'WORLD 2 · ENGINE E1 · SPIRAL SUM',
    footer: 'Interactive Mode: Scrub σ and t to coil the head-to-tail chain.',
  },
  18: {
    header: 'LEVEL 18 // MEET BASE ζ(s)',
    badge: 'WORLD 2 · ENGINE E1 · ζ(s)',
    footer: 'Interactive Mode: Scrub σ > 1 and t below to steer Σ n^{-s}.',
  },
  19: {
    header: 'LEVEL 19 // THE Re(s) = 1 WALL',
    badge: 'WORLD 2 · ENGINE E1 · BOUNDARY',
    footer: 'Interactive Mode: Drag σ toward 1.00 to watch the spiral uncoil.',
  },
};

export function PhasorArmEngine({
  levelNumber,
  spec,
  stepIndex,
  params,
  inspectorOpen,
}: EngineStageProps) {
  const hud = HUD_TEXT[levelNumber] ?? HUD_TEXT[1];

  const l00Math = useMemo(() => {
    const tMax = Math.max(4, params.t * 3.0);
    const tLines = [-10, -7, -5, -3.6, -2.5, -1.6, -0.9, -0.4, 0.4, 0.9, 1.6, 2.5, 3.6, 5, 7, 10].filter(
      (v) => Math.abs(v) <= tMax,
    );
    const baseSigmas = [1.08, 1.18, 1.32, 1.5, 1.72, 2.0, 2.35, 2.75, 3.2];
    const basePath = buildConformalPaths(baseSigmas, -tMax, tMax, tLines, 1.08, 3.2);

    const contMin = Math.min(0.9, params.contMin);
    const contSigmas: number[] = [];
    const steps = 9;
    for (let i = 0; i < steps; i++) {
      const s = 0.92 - (i / (steps - 1)) * (0.92 - contMin);
      contSigmas.push(Math.round(s * 1000) / 1000);
    }
    const contPath = buildConformalPaths(contSigmas, -tMax, tMax, tLines, contMin, 0.95);
    const contLeftX = Math.max(135, 470 + (contMin - 1.0) * 180);
    return { basePath, contPath, contLeftX, tMax };
  }, [params.contMin, params.t]);

  const l10Math = useMemo(() => {
    const r = Math.pow(params.n, -params.sigma);
    const theta = -params.t * Math.log(params.n);
    const wx = r * Math.cos(theta);
    const wy = r * Math.sin(theta);
    const trailPts: string[] = [];
    for (let i = 0; i <= 48; i++) {
      const ti = (i / 48) * Math.max(0.5, params.t);
      const ang = -ti * Math.log(params.n);
      const px = 1430 + r * 200 * Math.cos(ang);
      const py = 540 - r * 200 * Math.sin(ang);
      trailPts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return { r, theta, wx, wy, trailPath: trailPts.join(' ') };
  }, [params.n, params.sigma, params.t]);

  const l18Math = useMemo(() => {
    const zExact = zeta(c(params.sigma, params.t));
    const chain = getPartialSumChain(params.sigma, params.t, 4000);
    // Auto-frame inside center w-plane panel (x: 630..1240, y: 170..910)
    let minRe = 0;
    let maxRe = 1;
    let minIm = 0;
    let maxIm = 0;
    for (const p of chain) {
      if (p.re < minRe) minRe = p.re;
      if (p.re > maxRe) maxRe = p.re;
      if (p.im < minIm) minIm = p.im;
      if (p.im > maxIm) maxIm = p.im;
    }
    const spanRe = Math.max(1.2, maxRe - minRe);
    const spanIm = Math.max(0.9, maxIm - minIm);
    const scale = Math.min(440 / spanRe, 460 / spanIm, 250);
    const midRe = (minRe + maxRe) / 2;
    const midIm = (minIm + maxIm) / 2;
    const cx = 935 - midRe * scale;
    const cy = 530 + midIm * scale;

    const screenPts = chain.map((p) => ({
      x: cx + p.re * scale,
      y: cy - p.im * scale,
    }));
    // Curved extension begins at the tip of link 4 (+4^-s)
    const pathD = screenPts
      .slice(4)
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const links = screenPts.slice(0, 4).map((from, idx) => {
      const to = screenPts[idx + 1];
      return { n: idx + 1, x1: from.x, y1: from.y, x2: to.x, y2: to.y };
    });

    // Auto-fitted Optical Magnifier Loupe centered on exact zeta(s) inside right panel (cx=1570, cy=510)
    const tail = chain.slice(4);
    let maxTailDist = 0.08;
    for (const p of tail) {
      const d = Math.hypot(p.re - zExact.re, p.im - zExact.im);
      if (d > maxTailDist) maxTailDist = d;
    }
    const zoomScale = 185 / maxTailDist;
    const zoomFactor = Math.max(1.5, zoomScale / scale);
    const zcx = 1570;
    const zcy = 510;
    const zoomPts = tail.map((p) => ({
      x: zcx + (p.re - zExact.re) * zoomScale,
      y: zcy - (p.im - zExact.im) * zoomScale,
    }));
    const zoomPathD = zoomPts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    return {
      zExact,
      originX: cx,
      originY: cy,
      limitX: cx + zExact.re * scale,
      limitY: cy - zExact.im * scale,
      pathD,
      links,
      zoomPathD,
      zoomPts: zoomPts.slice(0, 22),
      zoomFactor,
    };
  }, [params.sigma, params.t]);

  const l17Math = useMemo(() => {
    const zExact = zeta(c(params.sigma, params.t));
    const chain = getPartialSumChain(params.sigma, params.t, 4000);
    // Auto-scale main chain cleanly inside left panel (x: 160..1100, y: 170..910)
    let minRe = 0;
    let maxRe = 1;
    let minIm = 0;
    let maxIm = 0;
    for (const p of chain) {
      if (p.re < minRe) minRe = p.re;
      if (p.re > maxRe) maxRe = p.re;
      if (p.im < minIm) minIm = p.im;
      if (p.im > maxIm) maxIm = p.im;
    }
    const spanRe = Math.max(1.2, maxRe - minRe);
    const spanIm = Math.max(0.9, maxIm - minIm);
    const scale = Math.min(680 / spanRe, 480 / spanIm, 360);
    const midRe = (minRe + maxRe) / 2;
    const midIm = (minIm + maxIm) / 2;
    const cx = 630 - midRe * scale;
    const cy = 530 + midIm * scale;

    const screenPts = chain.map((p) => ({
      x: cx + p.re * scale,
      y: cy - p.im * scale,
    }));
    // Curved extension begins at the tip of link 4 (+4^-s) so Step 2 extends seamlessly from Step 1
    const pathD = screenPts
      .slice(4)
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    // First 4 individual vector links (+1, +2^-s, +3^-s, +4^-s) + joint angle arcs
    const links = screenPts.slice(0, 4).map((from, idx) => {
      const to = screenPts[idx + 1];
      const ang = Math.atan2(to.y - from.y, to.x - from.x);
      const len = Math.hypot(to.x - from.x, to.y - from.y);
      return { n: idx + 1, x1: from.x, y1: from.y, x2: to.x, y2: to.y, ang, len };
    });

    // Angle arcs at joints n = 1..3 showing clockwise turn between link n and link n+1
    const angleArcs = links.slice(0, 3).map((prev, idx) => {
      const next = links[idx + 1];
      const rArc = Math.min(38, Math.max(18, next.len * 0.35));
      const sx = prev.x2 + rArc * Math.cos(prev.ang);
      const sy = prev.y2 + rArc * Math.sin(prev.ang);
      const ex = prev.x2 + rArc * Math.cos(next.ang);
      const ey = prev.y2 + rArc * Math.sin(next.ang);
      return {
        n: idx + 2,
        jx: prev.x2,
        jy: prev.y2,
        refX: prev.x2 + rArc * 1.25 * Math.cos(prev.ang),
        refY: prev.y2 + rArc * 1.25 * Math.sin(prev.ang),
        arcD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${rArc.toFixed(1)} ${rArc.toFixed(1)} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      };
    });

    // Auto-fitted Optical Magnifier Loupe centered on exact zeta(s) inside right panel (cx=1460, cy=510)
    const tail = chain.slice(4);
    let maxTailDist = 0.08;
    for (const p of tail) {
      const d = Math.hypot(p.re - zExact.re, p.im - zExact.im);
      if (d > maxTailDist) maxTailDist = d;
    }
    const zoomScale = 195 / maxTailDist;
    const zoomFactor = Math.max(1.5, zoomScale / scale);
    const zcx = 1460;
    const zcy = 510;
    const zoomPts = tail.map((p) => ({
      x: zcx + (p.re - zExact.re) * zoomScale,
      y: zcy - (p.im - zExact.im) * zoomScale,
    }));
    const zoomPathD = zoomPts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    return {
      zExact,
      originX: cx,
      originY: cy,
      limitX: cx + zExact.re * scale,
      limitY: cy - zExact.im * scale,
      pathD,
      links,
      angleArcs,
      zoomPathD,
      zoomPts: zoomPts.slice(0, 22),
      zoomFactor,
    };
  }, [params.sigma, params.t]);

  const l19Math = useMemo(() => {
    const zExact = zeta(c(params.sigma, params.t));
    const chain = getPartialSumChain(params.sigma, params.t, 1500);
    const ghostChain = getPartialSumChain(1.38, params.t, 4000);

    // Auto-frame inside center w-uncoil-panel (x: 630..1240, y: 170..910)
    let minRe = 0;
    let maxRe = 1;
    let minIm = 0;
    let maxIm = 0;
    for (const p of chain) {
      if (p.re < minRe) minRe = p.re;
      if (p.re > maxRe) maxRe = p.re;
      if (p.im < minIm) minIm = p.im;
      if (p.im > maxIm) maxIm = p.im;
    }
    const spanRe = Math.max(1.2, maxRe - minRe);
    const spanIm = Math.max(0.9, maxIm - minIm);
    const scale = Math.min(430 / spanRe, 450 / spanIm, 230);
    const midRe = (minRe + maxRe) / 2;
    const midIm = (minIm + maxIm) / 2;
    const cx = 935 - midRe * scale;
    const cy = 530 + midIm * scale;

    const screenPts = chain.map((p) => ({
      x: cx + p.re * scale,
      y: cy - p.im * scale,
    }));
    const pathD = screenPts
      .slice(4)
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const ghostPathD = ghostChain
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${(cx + p.re * scale).toFixed(1)} ${(cy - p.im * scale).toFixed(1)}`)
      .join(' ');

    const links = screenPts.slice(0, 4).map((from, idx) => {
      const to = screenPts[idx + 1];
      return { n: idx + 1, x1: from.x, y1: from.y, x2: to.x, y2: to.y };
    });

    // Optical Magnifier Loupe centered on exact analytic zeta(s) inside right panel (cx=1570, cy=510)
    const tail = chain.slice(4);
    let maxTailDist = 0.12;
    for (const p of tail) {
      const d = Math.hypot(p.re - zExact.re, p.im - zExact.im);
      if (d > maxTailDist) maxTailDist = d;
    }
    const zoomScale = 185 / maxTailDist;
    const zoomFactor = Math.max(1.2, zoomScale / scale);
    const zcx = 1570;
    const zcy = 510;
    const zoomPts = tail.map((p) => ({
      x: zcx + (p.re - zExact.re) * zoomScale,
      y: zcy - (p.im - zExact.im) * zoomScale,
    }));
    const zoomPathD = zoomPts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const diverges = params.sigma <= 1.0;
    const regime = params.sigma < 0.99 ? 'flare' : params.sigma <= 1.01 ? 'orbit' : 'converge';

    return {
      zExact,
      originX: cx,
      originY: cy,
      limitX: cx + zExact.re * scale,
      limitY: cy - zExact.im * scale,
      pathD,
      ghostPathD,
      links,
      zoomPathD,
      zoomPts: zoomPts.slice(0, 26),
      zoomFactor,
      diverges,
      regime,
    };
  }, [params.sigma, params.t]);

  // Derived coordinates for L02–L09
  const thetaRad = (params.thetaDeg * Math.PI) / 180;
  const r2 = params.r;
  const prodAngle = Math.PI / 6 + thetaRad;
  const prodLen = 1.2 * r2 * 180;

  const l08EffSigma = (params.sigma * params.t) / 6;
  const l08RingR = Math.max(18, Math.min(310, Math.exp(l08EffSigma) * 140));
  const l08TipX = 960 + l08RingR * Math.cos(params.t);
  const l08TipY = 540 - l08RingR * Math.sin(params.t);
  const l08Spiral = useMemo(() => {
    const pts: string[] = [];
    const samples = 120;
    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const ti = frac * params.t;
      const si = (params.sigma * ti) / 6;
      const rad = Math.max(18, Math.min(310, Math.exp(si) * 140));
      const px = 960 + rad * Math.cos(ti);
      const py = 540 - rad * Math.sin(ti);
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [params.sigma, params.t]);

  const topology = (
    <>
      {levelNumber === 0 && (
        <>
          <g data-id="s-grid-base">
            <rect x="100" y="170" width="740" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <rect x="470" y="210" width="330" height="660" fill="#1D4E89" fillOpacity="0.08" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <line key={`bv-${i}`} x1={485 + i * 36} y1="250" x2={485 + i * 36} y2="830" stroke="#1D4E89" strokeOpacity="0.55" strokeWidth="1.4" />
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((j) => (
              <line key={`bh-${j}`} x1="470" y1={250 + j * 72.5} x2="773" y2={250 + j * 72.5} stroke="#1D4E89" strokeOpacity="0.55" strokeWidth="1.4" />
            ))}
          </g>
          <g data-id="s-grid-continued">
            <rect x={l00Math.contLeftX} y="210" width={Math.max(20, 470 - l00Math.contLeftX)} height="660" fill="#B07D2B" fillOpacity="0.10" stroke="#B07D2B" strokeOpacity="0.4" strokeWidth="1.5" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
              const gx = l00Math.contLeftX + (i / 8) * Math.max(20, 470 - l00Math.contLeftX);
              return <line key={`cv-${i}`} x1={gx} y1="250" x2={gx} y2="830" stroke="#B07D2B" strokeOpacity="0.65" strokeWidth="1.4" strokeDasharray="5 3" />;
            })}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((j) => (
              <line key={`ch-${j}`} x1={l00Math.contLeftX} y1={250 + j * 72.5} x2="470" y2={250 + j * 72.5} stroke="#B07D2B" strokeOpacity="0.65" strokeWidth="1.4" strokeDasharray="5 3" />
            ))}
          </g>
          <g data-id="wall-re-1">
            <line x1="470" y1="190" x2="470" y2="890" stroke="#C0392B" strokeWidth="6" />
          </g>
          <g data-id="w-plane-frame">
            <rect x="1080" y="170" width="740" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="1110" y1="540" x2="1790" y2="540" stroke="#8C857B" strokeWidth="2" />
            <line x1="1450" y1="200" x2="1450" y2="880" stroke="#8C857B" strokeWidth="2" />
            {[-2, -1, 0, 1, 2, 3].map((tick) => (
              <line key={`wt-${tick}`} x1={1450 + tick * 95} y1="532" x2={1450 + tick * 95} y2="548" stroke="#8C857B" strokeWidth="2" />
            ))}
          </g>
        </>
      )}

      {levelNumber === 1 && (
        <>
          <g data-id="real-axis">
            <line x1="200" y1="540" x2="1720" y2="540" stroke="#8C857B" strokeWidth="3" />
            {[-2, -1, 0, 1, 2].map((tick) => {
              const tx = 960 + tick * 260;
              return <line key={tick} x1={tx} y1="526" x2={tx} y2="554" stroke={tick === 0 ? '#B07D2B' : '#8C857B'} strokeWidth={tick === 0 ? '4' : '2'} />;
            })}
            <circle cx="960" cy="540" r="8" fill="#B07D2B" />
          </g>
          <g data-id="unit-vector" data-origin="960 540">
            <line
              x1="960"
              y1="540"
              x2={stepIndex === 3 ? 960 + params.k * 260 : 1220}
              y2="540"
              stroke={stepIndex === 3 && params.k < 0 ? '#C0392B' : '#1D4E89'}
              strokeWidth="7"
              markerEnd={stepIndex === 3 && params.k < 0 ? 'url(#arrow-red)' : 'url(#arrow-blue)'}
            />
          </g>
          <g data-id="flipped-vector" data-origin="960 540">
            <line
              x1="960"
              y1="540"
              x2={stepIndex === 3 ? 960 : 700}
              y2="540"
              stroke="#C0392B"
              strokeOpacity={stepIndex === 3 ? 0 : 1}
              strokeWidth="7"
              markerEnd="url(#arrow-red)"
            />
          </g>
          <g data-id="scale-readout">
            <rect x="1320" y="220" width="460" height="180" rx="4" fill="#EFECE3" fillOpacity="0.92" stroke="#1D4E89" strokeOpacity="0.6" strokeWidth="2" />
          </g>
        </>
      )}

      {levelNumber === 2 && (
        <>
          <g data-id="axes-2d">
            <line x1="380" y1="540" x2="1540" y2="540" stroke="#8C857B" strokeWidth="2.5" />
            <line x1="960" y1="190" x2="960" y2="890" stroke="#8C857B" strokeWidth="2.5" />
            <circle cx="960" cy="540" r="240" fill="none" stroke="#D8D2C5" strokeDasharray="6 6" strokeWidth="2" />
            <circle cx="960" cy="540" r="7" fill="#B07D2B" />
          </g>
          <g data-id="vec-one" data-origin="960 540">
            <line
              x1="960"
              y1="540"
              x2={stepIndex === 3 ? 960 + 240 * Math.cos(thetaRad) : 1200}
              y2={stepIndex === 3 ? 540 - 240 * Math.sin(thetaRad) : 540}
              stroke="#1D4E89"
              strokeWidth="6"
              markerEnd="url(#arrow-blue)"
            />
          </g>
          <g data-id="vec-i" data-origin="960 540">
            <line x1="960" y1="540" x2="960" y2="300" stroke="#2D6A4F" strokeWidth="6" markerEnd="url(#arrow-pine)" />
          </g>
          <g data-id="vec-neg-one" data-origin="960 540">
            <line x1="960" y1="540" x2="720" y2="540" stroke="#C0392B" strokeWidth="6" markerEnd="url(#arrow-red)" />
          </g>
        </>
      )}

      {levelNumber === 3 && (
        <>
          <g data-id="complex-grid">
            <rect x="320" y="170" width="1280" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="360" y1="540" x2="1560" y2="540" stroke="#8C857B" strokeWidth="2.5" />
            <line x1="960" y1="200" x2="960" y2="880" stroke="#8C857B" strokeWidth="2.5" />
          </g>
          <g data-id="step-east">
            <line x1="960" y1="540" x2={960 + params.k * 160} y2="540" stroke="#1D4E89" strokeWidth="6" markerEnd="url(#arrow-blue)" />
          </g>
          <g data-id="step-north">
            <line x1={960 + params.k * 160} y1="540" x2={960 + params.k * 160} y2={540 - params.sigma * 140} stroke="#2D6A4F" strokeWidth="6" markerEnd="url(#arrow-pine)" />
          </g>
          <g data-id="result-z">
            <line x1="960" y1="540" x2={960 + params.k * 160} y2={540 - params.sigma * 140} stroke="#B07D2B" strokeWidth="6" markerEnd="url(#arrow-brass)" />
          </g>
        </>
      )}

      {levelNumber === 4 && (
        <>
          <g data-id="radar-rings">
            <line x1="560" y1="540" x2="1360" y2="540" stroke="#8C857B" strokeWidth="2" />
            <line x1="960" y1="180" x2="960" y2="900" stroke="#8C857B" strokeWidth="2" />
            {[110, 220, 330].map((rad) => (
              <circle key={rad} cx="960" cy="540" r={rad} fill="none" stroke="#D8D2C5" strokeDasharray="5 5" strokeWidth="2" />
            ))}
          </g>
          <g data-id="radius-beam" data-origin="960 540">
            <line x1="960" y1="540" x2={960 + params.r * 220 * Math.cos(thetaRad)} y2={540 - params.r * 220 * Math.sin(thetaRad)} stroke="#1D4E89" strokeWidth="6" markerEnd="url(#arrow-blue)" />
          </g>
          <g data-id="projections">
            <line x1={960 + params.r * 220 * Math.cos(thetaRad)} y1={540 - params.r * 220 * Math.sin(thetaRad)} x2={960 + params.r * 220 * Math.cos(thetaRad)} y2="540" stroke="#2D6A4F" strokeDasharray="6 4" strokeWidth="3" />
          </g>
        </>
      )}

      {levelNumber === 5 && (
        <>
          <g data-id="plane-grid">
            <line x1="360" y1="540" x2="1560" y2="540" stroke="#8C857B" strokeWidth="2" />
            <line x1="960" y1="190" x2="960" y2="890" stroke="#8C857B" strokeWidth="2" />
          </g>
          <g data-id="arm-z1" data-origin="960 540">
            <line x1="960" y1="540" x2="1180" y2="410" stroke="#1D4E89" strokeWidth="6" markerEnd="url(#arrow-blue)" />
          </g>
          <g data-id="arm-z2" data-origin="1180 410">
            <line x1="1180" y1="410" x2={1180 + 180 * Math.cos(thetaRad)} y2={410 - 180 * Math.sin(thetaRad)} stroke="#2D6A4F" strokeWidth="6" markerEnd="url(#arrow-pine)" />
          </g>
        </>
      )}

      {levelNumber === 6 && (
        <>
          <g data-id="polar-stage">
            <rect x="460" y="170" width="1000" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="490" y1="540" x2="1430" y2="540" stroke="#8C857B" strokeWidth="2" />
            <line x1="960" y1="200" x2="960" y2="880" stroke="#8C857B" strokeWidth="2" />
            <circle cx="960" cy="540" r="180" fill="none" stroke="#D8D2C5" strokeDasharray="6 6" strokeWidth="2" />
          </g>
          <g data-id="factor-z1" data-origin="960 540">
            <line x1="960" y1="540" x2={960 + 216 * Math.cos(Math.PI / 6)} y2={540 - 216 * Math.sin(Math.PI / 6)} stroke="#1D4E89" strokeWidth="6" markerEnd="url(#arrow-blue)" />
          </g>
          <g data-id="factor-z2" data-origin="960 540">
            <line x1="960" y1="540" x2={960 + r2 * 180 * Math.cos(thetaRad)} y2={540 - r2 * 180 * Math.sin(thetaRad)} stroke="#2D6A4F" strokeWidth="6" markerEnd="url(#arrow-pine)" />
          </g>
          <g data-id="product-vec" data-origin="960 540">
            <line x1="960" y1="540" x2={960 + prodLen * Math.cos(prodAngle)} y2={540 - prodLen * Math.sin(prodAngle)} stroke="#B07D2B" strokeWidth="7" markerEnd="url(#arrow-brass)" />
          </g>
        </>
      )}

      {levelNumber === 7 && (
        <>
          <g data-id="unit-circle">
            <line x1="560" y1="540" x2="1360" y2="540" stroke="#8C857B" strokeWidth="2" />
            <line x1="960" y1="180" x2="960" y2="900" stroke="#8C857B" strokeWidth="2" />
            <circle cx="960" cy="540" r="280" fill="none" stroke="#D8D2C5" strokeWidth="3" />
          </g>
          <g data-id="orbit-comet" data-origin="960 540">
            <line x1="960" y1="540" x2={960 + 280 * Math.cos(thetaRad)} y2={540 - 280 * Math.sin(thetaRad)} stroke="#1D4E89" strokeWidth="6" markerEnd="url(#arrow-blue)" />
            <circle cx={960 + 280 * Math.cos(thetaRad)} cy={540 - 280 * Math.sin(thetaRad)} r="12" fill="#B07D2B" />
          </g>
        </>
      )}

      {levelNumber === 8 && (
        <>
          <g data-id="spiral-plane">
            <line x1="520" y1="540" x2="1400" y2="540" stroke="#8C857B" strokeWidth="2" />
            <line x1="960" y1="180" x2="960" y2="900" stroke="#8C857B" strokeWidth="2" />
            <circle cx="960" cy="540" r="140" fill="none" stroke="#D8D2C5" strokeDasharray="6 6" strokeWidth="2" />
          </g>
          <g data-id="growth-ring">
            <circle cx="960" cy="540" r={l08RingR} fill="none" stroke="#2D6A4F" strokeWidth="3" />
          </g>
          <g data-id="spiral-phasor" data-origin="960 540">
            <line x1="960" y1="540" x2={l08TipX} y2={l08TipY} stroke="#1D4E89" strokeWidth="6" markerEnd="url(#arrow-blue)" />
          </g>
        </>
      )}

      {levelNumber === 9 && (
        <>
          <g data-id="exp-plane">
            <line x1="520" y1="540" x2="1400" y2="540" stroke="#8C857B" strokeWidth="2" />
            <line x1="960" y1="180" x2="960" y2="900" stroke="#8C857B" strokeWidth="2" />
            <circle cx="960" cy="540" r="220" fill="none" stroke="#D8D2C5" strokeDasharray="6 6" strokeWidth="2" />
          </g>
          <g data-id="clock-2" data-origin="960 540">
            <line x1="960" y1="540" x2={960 + Math.pow(2, params.sigma) * 180 * Math.cos(params.t * Math.LN2)} y2={540 - Math.pow(2, params.sigma) * 180 * Math.sin(params.t * Math.LN2)} stroke="#1D4E89" strokeWidth="6" markerEnd="url(#arrow-blue)" />
          </g>
          <g data-id="clock-e" data-origin="960 540">
            <line x1="960" y1="540" x2={960 + 180 * Math.cos(params.t)} y2={540 - 180 * Math.sin(params.t)} stroke="#B07D2B" strokeWidth="4" strokeDasharray="6 4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="freq-badge">
            <rect x="1420" y="220" width="380" height="160" rx="4" fill="#EFECE3" stroke="#D8D2C5" strokeWidth="2" />
          </g>
        </>
      )}

      {levelNumber === 10 && (
        <>
          <g data-id="s-plane-frame">
            <rect x="110" y="170" width="760" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="150" y1="540" x2="830" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="340" y1="210" x2="340" y2="870" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="500" y1="210" x2="500" y2="870" stroke="#2D6A4F" strokeDasharray="6 6" strokeWidth="2" />
          </g>
          <g data-id="s-probe-dot">
            <circle cx={340 + params.sigma * 160} cy={540 - params.t * 14} r="14" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="3" />
          </g>
          <g data-id="w-plane-frame">
            <rect x="1050" y="170" width="760" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="1090" y1="540" x2="1770" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="1430" y1="210" x2="1430" y2="870" stroke="#D8D2C5" strokeWidth="2" />
            <circle cx="1430" cy="540" r="200" fill="none" stroke="#8C857B" strokeDasharray="6 6" strokeWidth="2" />
          </g>
          <g data-id="atom-orbit-ring" data-origin="1430 540">
            <circle cx="1430" cy="540" r={Math.max(8, l10Math.r * 200)} fill="none" stroke="#2D6A4F" strokeWidth="3" />
          </g>
          <g data-id="atom-phasor" data-origin="1430 540">
            <line x1="1430" y1="540" x2={1430 + l10Math.wx * 200} y2={540 - l10Math.wy * 200} stroke="#1D4E89" strokeWidth="6" markerEnd="url(#arrow-blue)" />
            <circle cx={1430 + l10Math.wx * 200} cy={540 - l10Math.wy * 200} r="8" fill="#1A1917" />
          </g>
        </>
      )}

      {levelNumber === 17 && (
        <>
          <defs>
            <clipPath id="l17-zoom-clip">
              <circle cx="1460" cy="510" r="225" />
            </clipPath>
          </defs>
          <g data-id="coil-plane">
            <rect x="160" y="170" width="940" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="190" y1={l17Math.originY} x2="1070" y2={l17Math.originY} stroke="#D8D2C5" strokeWidth="2" />
            <line x1={l17Math.originX} y1="200" x2={l17Math.originX} y2="880" stroke="#D8D2C5" strokeWidth="2" />
            <circle cx={l17Math.originX} cy={l17Math.originY} r="6" fill="#8C857B" />
          </g>
          {l17Math.links.map((lk) => (
            <g key={lk.n} data-id={`coil-link-${lk.n}`} data-origin={`${lk.x1} ${lk.y1}`}>
              <line
                x1={lk.x1}
                y1={lk.y1}
                x2={lk.x2}
                y2={lk.y2}
                stroke={lk.n % 2 === 1 ? '#1D4E89' : '#2D6A4F'}
                strokeWidth={Math.max(3.5, 6.2 - lk.n * 0.6)}
                markerEnd={lk.n % 2 === 1 ? 'url(#arrow-blue)' : 'url(#arrow-pine)'}
              />
              <circle cx={lk.x2} cy={lk.y2} r="4.5" fill="#FCFBF7" stroke="#1A1917" strokeWidth="1.8" />
            </g>
          ))}
          <g data-id="coil-target">
            <circle cx={l17Math.limitX} cy={l17Math.limitY} r="28" fill="none" stroke="#B07D2B" strokeDasharray="5 4" strokeWidth="2" />
            <circle cx={l17Math.limitX} cy={l17Math.limitY} r="10" fill="#B07D2B" fillOpacity="0.28" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx={l17Math.limitX} cy={l17Math.limitY} r="4.5" fill="#B07D2B" />
          </g>
          <g data-id="coil-zoom">
            <rect x="1160" y="170" width="600" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#B07D2B" strokeOpacity="0.55" strokeWidth="2.5" />
            <circle cx="1460" cy="510" r="228" fill="#FCFBF7" stroke="#B07D2B" strokeWidth="3" />
            <line x1="1235" y1="510" x2="1685" y2="510" stroke="#D8D2C5" strokeDasharray="5 5" strokeWidth="1.5" />
            <line x1="1460" y1="285" x2="1460" y2="735" stroke="#D8D2C5" strokeDasharray="5 5" strokeWidth="1.5" />
            <circle cx="1460" cy="510" r="9" fill="#B07D2B" fillOpacity="0.28" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx="1460" cy="510" r="4" fill="#B07D2B" />
          </g>
        </>
      )}

      {levelNumber === 18 && (
        <>
          <defs>
            <clipPath id="l18-zoom-clip">
              <circle cx="1570" cy="510" r="215" />
            </clipPath>
          </defs>
          <g data-id="s-plane-panel">
            <rect x="70" y="170" width="490" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="95" y1={540} x2="535" y2={540} stroke="#D8D2C5" strokeWidth="2" />
            <line x1="190" y1="210" x2="190" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="safe-half-plane">
            <rect x="290" y="190" width="250" height="700" fill="#2D6A4F" fillOpacity="0.12" stroke="#2D6A4F" strokeOpacity="0.45" strokeWidth="2" />
            <circle cx={190 + params.sigma * 100} cy={540 - params.t * 11} r="12" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="3" />
          </g>
          <g data-id="wall-re-1">
            <line x1="290" y1="190" x2="290" y2="890" stroke="#C0392B" strokeWidth="6" />
          </g>
          <g data-id="w-plane-panel">
            <rect x="630" y="170" width="610" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="655" y1={l18Math.originY} x2="1215" y2={l18Math.originY} stroke="#D8D2C5" strokeWidth="2" />
            <line x1={l18Math.originX} y1="210" x2={l18Math.originX} y2="870" stroke="#D8D2C5" strokeWidth="2" />
            <circle cx={l18Math.originX} cy={l18Math.originY} r="5.5" fill="#8C857B" />
          </g>
          {l18Math.links.map((lk) => (
            <g key={lk.n} data-id={`w-link-${lk.n}`} data-origin={`${lk.x1} ${lk.y1}`}>
              <line
                x1={lk.x1}
                y1={lk.y1}
                x2={lk.x2}
                y2={lk.y2}
                stroke={lk.n % 2 === 1 ? '#1D4E89' : '#2D6A4F'}
                strokeWidth={Math.max(3, 5.5 - lk.n * 0.55)}
                markerEnd={lk.n % 2 === 1 ? 'url(#arrow-blue)' : 'url(#arrow-pine)'}
              />
              <circle cx={lk.x2} cy={lk.y2} r="4" fill="#FCFBF7" stroke="#1A1917" strokeWidth="1.6" />
            </g>
          ))}
          <g data-id="zeta-limit-dot">
            <circle cx={l18Math.limitX} cy={l18Math.limitY} r="22" fill="none" stroke="#B07D2B" strokeDasharray="4 4" strokeWidth="2" />
            <circle cx={l18Math.limitX} cy={l18Math.limitY} r="10" fill="#B07D2B" fillOpacity="0.28" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx={l18Math.limitX} cy={l18Math.limitY} r="4.5" fill="#B07D2B" />
          </g>
          <g data-id="w-zoom-loupe">
            <rect x="1290" y="170" width="560" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#B07D2B" strokeOpacity="0.55" strokeWidth="2.5" />
            <circle cx="1570" cy="510" r="218" fill="#FCFBF7" stroke="#B07D2B" strokeWidth="3" />
            <line x1="1355" y1="510" x2="1785" y2="510" stroke="#D8D2C5" strokeDasharray="5 5" strokeWidth="1.5" />
            <line x1="1570" y1="295" x2="1570" y2="725" stroke="#D8D2C5" strokeDasharray="5 5" strokeWidth="1.5" />
            <circle cx="1570" cy="510" r="9" fill="#B07D2B" fillOpacity="0.28" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx="1570" cy="510" r="4" fill="#B07D2B" />
          </g>
        </>
      )}

      {levelNumber === 19 && (
        <>
          <defs>
            <clipPath id="l19-zoom-clip">
              <circle cx="1570" cy="510" r="215" />
            </clipPath>
          </defs>
          <g data-id="s-wall-panel">
            <rect x="70" y="170" width="490" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="95" y1="540" x2="535" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="190" y1="210" x2="190" y2="870" stroke="#D8D2C5" strokeWidth="2" />
            <circle cx={190 + params.sigma * 100} cy={540 - params.t * 11} r="12" fill={l19Math.diverges ? '#C0392B' : '#1D4E89'} stroke="#FCFBF7" strokeWidth="3" />
          </g>
          <g data-id="red-barrier">
            <line x1="290" y1="190" x2="290" y2="890" stroke="#C0392B" strokeWidth="8" />
          </g>
          <g data-id="w-uncoil-panel">
            <rect x="630" y="170" width="610" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="655" y1={l19Math.originY} x2="1215" y2={l19Math.originY} stroke="#D8D2C5" strokeWidth="2" />
            <line x1={l19Math.originX} y1="210" x2={l19Math.originX} y2="870" stroke="#D8D2C5" strokeWidth="2" />
            <circle cx={l19Math.originX} cy={l19Math.originY} r="5.5" fill="#8C857B" />
          </g>
          {l19Math.links.map((lk) => (
            <g key={lk.n} data-id={`u-link-${lk.n}`} data-origin={`${lk.x1} ${lk.y1}`}>
              <line
                x1={lk.x1}
                y1={lk.y1}
                x2={lk.x2}
                y2={lk.y2}
                stroke={l19Math.diverges ? '#C0392B' : '#1D4E89'}
                strokeWidth={Math.max(3, 5.5 - lk.n * 0.55)}
                markerEnd={l19Math.diverges ? 'url(#arrow-red)' : 'url(#arrow-blue)'}
              />
              <circle cx={lk.x2} cy={lk.y2} r="4" fill="#FCFBF7" stroke="#1A1917" strokeWidth="1.6" />
            </g>
          ))}
          <g data-id="u-zeta-dot">
            <circle cx={l19Math.limitX} cy={l19Math.limitY} r="20" fill="none" stroke="#B07D2B" strokeDasharray="4 4" strokeWidth="2" />
            <circle cx={l19Math.limitX} cy={l19Math.limitY} r="8" fill="#B07D2B" fillOpacity="0.3" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx={l19Math.limitX} cy={l19Math.limitY} r="4" fill="#B07D2B" />
          </g>
          <g data-id="u-zoom-loupe">
            <rect x="1290" y="170" width="560" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke={l19Math.diverges ? '#C0392B' : '#1D4E89'} strokeOpacity="0.55" strokeWidth="2.5" />
            <circle cx="1570" cy="510" r="218" fill="#FCFBF7" stroke={l19Math.diverges ? '#C0392B' : '#B07D2B'} strokeWidth="3" />
            <line x1="1355" y1="510" x2="1785" y2="510" stroke="#D8D2C5" strokeDasharray="5 5" strokeWidth="1.5" />
            <line x1="1570" y1="295" x2="1570" y2="725" stroke="#D8D2C5" strokeDasharray="5 5" strokeWidth="1.5" />
            <circle cx="1570" cy="510" r="9" fill="#B07D2B" fillOpacity="0.28" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx="1570" cy="510" r="4" fill="#B07D2B" />
          </g>
        </>
      )}
    </>
  );

  const flows = (
    <>
      {levelNumber === 0 && (
        <>
          <defs>
            <clipPath id="w-clip-l00">
              <rect x="1080" y="170" width="740" height="740" rx="6" />
            </clipPath>
          </defs>
          <g data-id="bridge-functional">
            <path id="bridge-functional" d="M 840 540 L 1080 540" fill="none" stroke="#B07D2B" strokeWidth="4.5" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="w-conformal-base" clipPath="url(#w-clip-l00)">
            <path id="w-conformal-base" d={l00Math.basePath} fill="none" stroke="#1D4E89" strokeWidth="1.5" strokeOpacity="0.85" />
          </g>
          <g data-id="w-conformal-continued" clipPath="url(#w-clip-l00)">
            <path id="w-conformal-continued" d={l00Math.contPath} fill="none" stroke="#B07D2B" strokeWidth="1.5" strokeOpacity="0.85" />
          </g>
        </>
      )}
      {levelNumber === 1 && (
        <g data-id="flip-arc">
          <path id="flip-arc" d="M 1220 540 A 260 260 0 0 0 700 540" fill="none" stroke="#B07D2B" strokeWidth="4" strokeDasharray="10 6" markerEnd="url(#arrow-brass)" />
        </g>
      )}
      {levelNumber === 2 && (
        <>
          <g data-id="arc-quarter">
            <path id="arc-quarter" d="M 1200 540 A 240 240 0 0 0 960 300" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="arc-second">
            <path id="arc-second" d="M 960 300 A 240 240 0 0 0 720 540" fill="none" stroke="#C0392B" strokeWidth="4" markerEnd="url(#arrow-red)" />
          </g>
          <g data-id="arc-third">
            <path id="arc-third" d="M 720 540 A 240 240 0 0 0 960 780" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="arc-fourth">
            <path id="arc-fourth" d="M 960 780 A 240 240 0 0 0 1200 540" fill="none" stroke="#1D4E89" strokeWidth="4" markerEnd="url(#arrow-blue)" />
          </g>
        </>
      )}
      {levelNumber === 4 && (
        <g data-id="angle-wedge">
          <path
            id="angle-wedge"
            d={`M 1060 540 A 100 100 0 ${params.thetaDeg > 180 ? 1 : 0} 0 ${960 + 100 * Math.cos(thetaRad)} ${540 - 100 * Math.sin(thetaRad)}`}
            fill="none"
            stroke="#B07D2B"
            strokeWidth="4"
          />
        </g>
      )}
      {levelNumber === 5 && (
        <g data-id="sum-vector">
          <path id="sum-vector" d={`M 960 540 L ${1180 + 180 * Math.cos(thetaRad)} ${410 - 180 * Math.sin(thetaRad)}`} fill="none" stroke="#B07D2B" strokeWidth="5" strokeDasharray="8 4" markerEnd="url(#arrow-brass)" />
        </g>
      )}
      {levelNumber === 6 && (
        <g data-id="angle-sum-arc">
          <path id="angle-sum-arc" d={`M 1070 540 A 110 110 0 0 0 ${960 + 110 * Math.cos(prodAngle)} ${540 - 110 * Math.sin(prodAngle)}`} fill="none" stroke="#B07D2B" strokeWidth="4" />
        </g>
      )}
      {levelNumber === 7 && (
        <g data-id="orbit-arc">
          <path id="orbit-arc" d={`M 1240 540 A 280 280 0 ${params.thetaDeg > 180 ? 1 : 0} 0 ${960 + 280 * Math.cos(thetaRad)} ${540 - 280 * Math.sin(thetaRad)}`} fill="none" stroke="#B07D2B" strokeWidth="4" />
        </g>
      )}
      {levelNumber === 8 && (
        <g data-id="spiral-locus">
          <path id="spiral-locus" d={l08Spiral} fill="none" stroke="#B07D2B" strokeWidth="3" />
        </g>
      )}
      {levelNumber === 10 && (
        <>
          <g data-id="bridge-arrow">
            <path id="bridge-arrow" d="M 870 540 L 1050 540" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="atom-trail">
            <path id="atom-trail" d={l10Math.trailPath} fill="none" stroke="#B07D2B" strokeWidth="3" />
          </g>
        </>
      )}
      {levelNumber === 17 && (
        <>
          <g data-id="coil-chain">
            <path id="coil-chain" d={l17Math.pathD} fill="none" stroke="#1D4E89" strokeWidth="3.5" strokeOpacity="0.85" />
          </g>
          <g data-id="coil-angles">
            {l17Math.angleArcs.map((arc) => (
              <g key={arc.n}>
                <line x1={arc.jx} y1={arc.jy} x2={arc.refX} y2={arc.refY} stroke="#B07D2B" strokeDasharray="4 3" strokeWidth="2" />
                <path d={arc.arcD} fill="none" stroke="#B07D2B" strokeWidth="3" />
              </g>
            ))}
          </g>
          <g data-id="coil-zoom-chain" clipPath="url(#l17-zoom-clip)">
            <path id="coil-zoom-chain" d={l17Math.zoomPathD} fill="none" stroke="#B07D2B" strokeWidth="3" />
            {l17Math.zoomPts.map((pt, idx) => (
              <circle key={idx} cx={pt.x} cy={pt.y} r="3.5" fill="#1D4E89" />
            ))}
          </g>
        </>
      )}
      {levelNumber === 18 && (
        <>
          <g data-id="bridge-zeta">
            <path id="bridge-zeta" d="M 560 540 L 630 540" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="spiral-chain">
            <path id="spiral-chain" d={l18Math.pathD} fill="none" stroke="#1D4E89" strokeWidth="3.5" />
          </g>
          <g data-id="w-zoom-chain" clipPath="url(#l18-zoom-clip)">
            <path id="w-zoom-chain" d={l18Math.zoomPathD} fill="none" stroke="#B07D2B" strokeWidth="3" />
            {l18Math.zoomPts.map((pt, idx) => (
              <circle key={idx} cx={pt.x} cy={pt.y} r="3.5" fill="#1D4E89" />
            ))}
          </g>
        </>
      )}
      {levelNumber === 19 && (
        <>
          <g data-id="uncoil-ghost">
            <path id="uncoil-ghost" d={l19Math.ghostPathD} fill="none" stroke="#1D4E89" strokeOpacity="0.7" strokeDasharray="5 4" strokeWidth="2.8" />
          </g>
          <g data-id="uncoil-spiral">
            <path id="uncoil-spiral" d={l19Math.pathD} fill="none" stroke={l19Math.diverges ? '#C0392B' : '#1D4E89'} strokeWidth="3" />
          </g>
          <g data-id="u-zoom-chain" clipPath="url(#l19-zoom-clip)">
            <path id="u-zoom-chain" d={l19Math.zoomPathD} fill="none" stroke={l19Math.diverges ? '#C0392B' : '#1D4E89'} strokeWidth="2.8" />
            {l19Math.zoomPts.map((pt, idx) => (
              <circle key={idx} cx={pt.x} cy={pt.y} r="3.2" fill={l19Math.diverges ? '#C0392B' : '#1D4E89'} />
            ))}
          </g>
        </>
      )}
    </>
  );

  const annotations = (
    <>
      {levelNumber === 0 && (
        <>
          <text data-owner="s-grid-base" x="490" y="238" fill="#1D4E89" fontSize="19" fontWeight="700">BASE FORM: Re(s) &gt; 1</text>
          <text data-owner="s-grid-continued" x="145" y="238" fill="#B07D2B" fontSize="19" fontWeight="700">CONTINUED: Re(s) &lt; 1</text>
          <text data-owner="wall-re-1" x="402" y="882" fill="#C0392B" fontSize="20" fontWeight="700">Re(s) = 1</text>
          <text data-owner="bridge-functional" x="855" y="506" fill="#B07D2B" fontSize="18" fontWeight="700">Σ n^(-s) ⇒ sin &amp; Γ</text>
          <text data-owner="bridge-functional" x="865" y="578" fill="#5E5A52" fontSize="15">Functional Eq.</text>
          <text data-owner="w-plane-frame" x="1115" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">w-PLANE: CONFORMAL w = ζ(s)</text>
          <text data-owner="w-conformal-base" x="1115" y="852" fill="#1D4E89" fontSize="18">Blue: Base Sum (Re(s) &gt; 1)</text>
          <text data-owner="w-conformal-continued" x="1115" y="882" fill="#B07D2B" fontSize="18">Brass: sin &amp; Γ Continuation (σ ≥ {params.contMin.toFixed(2)})</text>
        </>
      )}
      {levelNumber === 1 && (() => {
        const shownK = stepIndex === 2 ? 2 : params.k;
        return (
          <>
            <text data-owner="real-axis" x="428" y="592" fill="#5E5A52" fontSize="20">-2</text>
            <text data-owner="real-axis" x="952" y="592" fill="#B07D2B" fontSize="22">0</text>
            <text data-owner="real-axis" x="1210" y="592" fill="#5E5A52" fontSize="20">+1</text>
            <text data-owner="real-axis" x="1468" y="592" fill="#5E5A52" fontSize="20">+2</text>
            <text data-owner="real-axis" x="688" y="592" fill="#B07D2B" fontSize="20">-1</text>
            <text data-owner="unit-vector" x={stepIndex === 2 ? '1165' : '1055'} y="515" fill="#1D4E89" fontSize="24" fontWeight="700">
              {stepIndex === 2 ? '+2 (2 · 1)' : '+1 (θ = 0°)'}
            </text>
            <text data-owner="flip-arc" x="905" y="265" fill="#B07D2B" fontSize="24" fontWeight="700">×(-1) : 180°</text>
            <text data-owner="flipped-vector" x="735" y="515" fill="#C0392B" fontSize="24" fontWeight="700">-1 (θ = 180°)</text>
            <text data-owner="scale-readout" x="1350" y="278" fill="#1D4E89" fontSize="22" fontWeight="700">k · 1 = {shownK.toFixed(2)}</text>
            <text data-owner="scale-readout" x="1350" y="328" fill="#1A1917" fontSize="20">Length |z| = {Math.abs(shownK).toFixed(2)}</text>
            <text data-owner="scale-readout" x="1350" y="368" fill="#B07D2B" fontSize="20">Angle θ = {shownK < 0 ? '180°' : '0°'}</text>
          </>
        );
      })()}
      {levelNumber === 2 && (
        <>
          <text data-owner="axes-2d" x="945" y="575" fill="#B07D2B" fontSize="20">0</text>
          <text data-owner="axes-2d" x="1222" y="568" fill="#5E5A52" fontSize="19" fontWeight="600">+1</text>
          <text data-owner="axes-2d" x="978" y="286" fill="#5E5A52" fontSize="19" fontWeight="600">+i</text>
          <text data-owner="axes-2d" x="672" y="568" fill="#5E5A52" fontSize="19" fontWeight="600">-1</text>
          <text data-owner="axes-2d" x="978" y="808" fill="#5E5A52" fontSize="19" fontWeight="600">-i</text>
          <text data-owner="vec-one" x="1150" y="518" fill="#1D4E89" fontSize="22" fontWeight="700">
            {stepIndex === 3 ? `θ = ${params.thetaDeg.toFixed(0)}°` : '+1'}
          </text>
          <text data-owner="arc-quarter" x="1145" y="345" fill="#B07D2B" fontSize="20" fontWeight="700">× i (90°)</text>
          <text data-owner="vec-i" x="980" y="310" fill="#2D6A4F" fontSize="22" fontWeight="700">+i</text>
          <text data-owner="arc-second" x="715" y="345" fill="#C0392B" fontSize="20" fontWeight="700">× i (90°)</text>
          <text data-owner="arc-third" x="715" y="745" fill="#B07D2B" fontSize="20" fontWeight="700">× i (90°)</text>
          <text data-owner="arc-fourth" x="1145" y="745" fill="#1D4E89" fontSize="20" fontWeight="700">× i (90°)</text>
          <text data-owner="vec-neg-one" x="680" y="518" fill="#C0392B" fontSize="22" fontWeight="700">-1 = i²</text>
        </>
      )}
      {levelNumber === 3 && (
        <>
          <text data-owner="complex-grid" x="380" y="220" fill="#5E5A52" fontSize="20" fontWeight="700">ℂ = ℝ + iℝ</text>
          <text data-owner="step-east" x="975" y="575" fill="#1D4E89" fontSize="20" fontWeight="700">x = {params.k.toFixed(2)}</text>
          <text data-owner="step-north" x={980 + params.k * 160} y={540 - params.sigma * 70} fill="#2D6A4F" fontSize="20" fontWeight="700">iy = {params.sigma.toFixed(2)}i</text>
          <text data-owner="result-z" x={975 + params.k * 160} y={525 - params.sigma * 140} fill="#B07D2B" fontSize="21" fontWeight="700">z = {params.k.toFixed(2)} + {params.sigma.toFixed(2)}i</text>
        </>
      )}
      {levelNumber === 4 && (
        <>
          <text data-owner="radar-rings" x="580" y="220" fill="#5E5A52" fontSize="20" fontWeight="700">POLAR RADAR (r, θ)</text>
          <text data-owner="radius-beam" x="975" y="340" fill="#1D4E89" fontSize="20" fontWeight="700">r = {params.r.toFixed(2)}</text>
          <text data-owner="angle-wedge" x="1080" y="510" fill="#B07D2B" fontSize="19" fontWeight="700">θ = {params.thetaDeg.toFixed(0)}°</text>
          <text data-owner="projections" x="980" y="585" fill="#2D6A4F" fontSize="18">x = {(params.r * Math.cos(thetaRad)).toFixed(2)}, y = {(params.r * Math.sin(thetaRad)).toFixed(2)}</text>
        </>
      )}
      {levelNumber === 5 && (
        <>
          <text data-owner="plane-grid" x="380" y="220" fill="#5E5A52" fontSize="20" fontWeight="700">HEAD-TO-TAIL ARM</text>
          <text data-owner="arm-z1" x="1040" y="455" fill="#1D4E89" fontSize="20" fontWeight="700">z₁</text>
          <text data-owner="arm-z2" x="1230" y="345" fill="#2D6A4F" fontSize="20" fontWeight="700">z₂ (θ = {params.thetaDeg.toFixed(0)}°)</text>
          <text data-owner="sum-vector" x="1020" y="590" fill="#B07D2B" fontSize="21" fontWeight="700">z₁ + z₂</text>
        </>
      )}
      {levelNumber === 6 && (
        <>
          <text data-owner="polar-stage" x="490" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">SCALE &amp; SPIN</text>
          <text data-owner="factor-z1" x="1155" y="425" fill="#1D4E89" fontSize="20" fontWeight="700">z₁ (r₁=1.2, 30°)</text>
          <text data-owner="factor-z2" x="1080" y="575" fill="#2D6A4F" fontSize="20" fontWeight="700">z₂ (r₂={r2.toFixed(2)}, {params.thetaDeg.toFixed(0)}°)</text>
          <text data-owner="product-vec" x="520" y="275" fill="#B07D2B" fontSize="21" fontWeight="700">z₁·z₂ (r={(1.2 * r2).toFixed(2)}, {(30 + params.thetaDeg).toFixed(0)}°)</text>
          <text data-owner="angle-sum-arc" x="1085" y="510" fill="#B07D2B" fontSize="18">θ₁ + θ₂</text>
        </>
      )}
      {levelNumber === 7 && (
        <>
          <text data-owner="unit-circle" x="580" y="220" fill="#5E5A52" fontSize="20" fontWeight="700">UNIT CIRCLE |z| = 1</text>
          <text data-owner="orbit-comet" x="980" y="585" fill="#1D4E89" fontSize="20" fontWeight="700">e^(iθ) = {Math.cos(thetaRad).toFixed(2)} + {Math.sin(thetaRad).toFixed(2)}i</text>
          <text data-owner="orbit-arc" x="1195" y="340" fill="#B07D2B" fontSize="19" fontWeight="700">θ = {params.thetaDeg.toFixed(0)}°</text>
        </>
      )}
      {levelNumber === 8 && (
        <>
          <text data-owner="spiral-plane" x="540" y="220" fill="#5E5A52" fontSize="20" fontWeight="700">GROWING SPIRAL e^(σ+it)</text>
          <text data-owner="growth-ring" x="540" y="840" fill="#2D6A4F" fontSize="19" fontWeight="700">Radius |z(t)| = {Math.exp(l08EffSigma).toFixed(3)}</text>
          <text data-owner="spiral-phasor" x="540" y="805" fill="#1D4E89" fontSize="19" fontWeight="700">Angle t = {params.t.toFixed(1)} rad</text>
          <text data-owner="spiral-locus" x="1190" y="220" fill="#B07D2B" fontSize="18">Log Spiral</text>
        </>
      )}
      {levelNumber === 9 && (
        <>
          <text data-owner="exp-plane" x="540" y="220" fill="#5E5A52" fontSize="20" fontWeight="700">COMPLEX BASE 2^s</text>
          <text data-owner="clock-2" x="540" y="830" fill="#1D4E89" fontSize="20" fontWeight="700">2^s (ω = ln 2 ≈ 0.693)</text>
          <text data-owner="clock-e" x="540" y="795" fill="#B07D2B" fontSize="19">e^(it) (ω = 1.000)</text>
          <text data-owner="freq-badge" x="1445" y="280" fill="#1D4E89" fontSize="20" fontWeight="700">2^s = e^(s ln 2)</text>
          <text data-owner="freq-badge" x="1445" y="325" fill="#5E5A52" fontSize="18">Speed ratio: 69.3%</text>
        </>
      )}
      {levelNumber === 10 && (
        <>
          <text data-owner="s-plane-frame" x="145" y="218" fill="#5E5A52" fontSize="22" fontWeight="700">s-PLANE (INPUT s = σ + it)</text>
          <text data-owner="s-probe-dot" x={365 + params.sigma * 160} y={526 - params.t * 14} fill="#1D4E89" fontSize="20" fontWeight="700">s = {params.sigma.toFixed(2)} + {params.t.toFixed(1)}i</text>
          <text data-owner="bridge-arrow" x="895" y="515" fill="#B07D2B" fontSize="22" fontWeight="700">n^(-s)</text>
          <text data-owner="w-plane-frame" x="1085" y="218" fill="#5E5A52" fontSize="22" fontWeight="700">w-PLANE (OUTPUT n = {params.n})</text>
          <text data-owner="atom-orbit-ring" x="1085" y="860" fill="#2D6A4F" fontSize="20">Radius |n^(-s)| = {l10Math.r.toFixed(4)}</text>
          <text data-owner="atom-phasor" x="1085" y="822" fill="#1D4E89" fontSize="20" fontWeight="700">Phase θ = -t ln n = {l10Math.theta.toFixed(2)} rad</text>
          <text data-owner="atom-trail" x="1520" y="218" fill="#B07D2B" fontSize="18">Spiral Locus</text>
        </>
      )}
      {levelNumber === 17 && (
        <>
          <text data-owner="coil-plane" x="195" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">HEAD-TO-TAIL ZETA CHAIN Σ n^(-s)</text>
          {l17Math.links.map((lk) => (
            <text
              key={`lbl-${lk.n}`}
              data-owner={`coil-link-${lk.n}`}
              x={(lk.x1 + lk.x2) / 2 + 8}
              y={(lk.y1 + lk.y2) / 2 - 10}
              fill={lk.n % 2 === 1 ? '#1D4E89' : '#2D6A4F'}
              fontSize="17"
              fontWeight="700"
            >
              {lk.n === 1 ? '+1' : `+${lk.n}^(-s)`}
            </text>
          ))}
          <text data-owner="coil-angles" x="195" y="832" fill="#B07D2B" fontSize="18" fontWeight="700">Each joint bends clockwise by Δθ_n = -t ln(n)</text>
          <text data-owner="coil-chain" x="195" y="868" fill="#1D4E89" fontSize="19">s = {params.sigma.toFixed(2)} + {params.t.toFixed(1)}i (N = 4000)</text>
          <text data-owner="coil-target" x={l17Math.limitX + 18} y={l17Math.limitY - 14} fill="#B07D2B" fontSize="18" fontWeight="700">ζ(s)</text>
          <text data-owner="coil-zoom" x="1195" y="218" fill="#B07D2B" fontSize="20" fontWeight="700">{l17Math.zoomFactor.toFixed(1)}× MAGNIFIER · SPIRAL EYE</text>
          <text data-owner="coil-zoom" x="1195" y="830" fill="#B07D2B" fontSize="19" fontWeight="700">ζ(s) = {l17Math.zExact.re.toFixed(4)} + {l17Math.zExact.im.toFixed(4)}i</text>
          <text data-owner="coil-zoom-chain" x="1195" y="865" fill="#5E5A52" fontSize="17">Tail links n = 5..4000 coiling onto ζ(s)</text>
        </>
      )}
      {levelNumber === 18 && (
        <>
          <text data-owner="s-plane-panel" x="95" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">s-PLANE (SAFE HARBOR)</text>
          <text data-owner="safe-half-plane" x="305" y="255" fill="#2D6A4F" fontSize="19" fontWeight="700">Re(s) &gt; 1 (Convergent)</text>
          <text data-owner="safe-half-plane" x={208 + params.sigma * 100} y={525 - params.t * 11} fill="#1D4E89" fontSize="17" fontWeight="700">s = {params.sigma.toFixed(2)} + {params.t.toFixed(1)}i</text>
          <text data-owner="wall-re-1" x="210" y="865" fill="#C0392B" fontSize="19" fontWeight="700">Re(s) = 1</text>
          <text data-owner="bridge-zeta" x="562" y="515" fill="#B07D2B" fontSize="17" fontWeight="700">Σ n^(-s)</text>
          <text data-owner="w-plane-panel" x="660" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">w-PLANE (ZETA SPIRAL)</text>
          {l18Math.links.map((lk) => (
            <text
              key={`l18-lbl-${lk.n}`}
              data-owner={`w-link-${lk.n}`}
              x={(lk.x1 + lk.x2) / 2 + 6}
              y={(lk.y1 + lk.y2) / 2 - 8}
              fill={lk.n % 2 === 1 ? '#1D4E89' : '#2D6A4F'}
              fontSize="16"
              fontWeight="700"
            >
              {lk.n === 1 ? '+1' : `+${lk.n}^(-s)`}
            </text>
          ))}
          <text data-owner="spiral-chain" x="660" y="865" fill="#1D4E89" fontSize="18">Partial Sum Chain (N = 4000)</text>
          <text data-owner="zeta-limit-dot" x="660" y="830" fill="#B07D2B" fontSize="18" fontWeight="700">ζ(s) = {l18Math.zExact.re.toFixed(4)} + {l18Math.zExact.im.toFixed(4)}i</text>
          <text data-owner="w-zoom-loupe" x="1320" y="218" fill="#B07D2B" fontSize="20" fontWeight="700">{l18Math.zoomFactor.toFixed(1)}× MAGNIFIER · SPIRAL EYE</text>
          <text data-owner="w-zoom-loupe" x="1320" y="830" fill="#B07D2B" fontSize="18" fontWeight="700">ζ(s) = {l18Math.zExact.re.toFixed(4)} + {l18Math.zExact.im.toFixed(4)}i</text>
          <text data-owner="w-zoom-chain" x="1320" y="865" fill="#5E5A52" fontSize="17">Tail links n = 5..4000 coiling onto ζ(s)</text>
        </>
      )}
      {levelNumber === 19 && (
        <>
          <text data-owner="s-wall-panel" x="95" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">s-PLANE (σ = {params.sigma.toFixed(2)})</text>
          <text data-owner="s-wall-panel" x={208 + params.sigma * 100} y={525 - params.t * 11} fill={l19Math.diverges ? '#C0392B' : '#1D4E89'} fontSize="17" fontWeight="700">s = {params.sigma.toFixed(2)} + {params.t.toFixed(1)}i</text>
          <text data-owner="red-barrier" x="210" y="865" fill="#C0392B" fontSize="19" fontWeight="700">Re(s) = 1 WALL</text>
          <text data-owner="w-uncoil-panel" x="660" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">w-PLANE (N = 1500)</text>
          {l19Math.links.map((lk) => (
            <text
              key={`l19-lbl-${lk.n}`}
              data-owner={`u-link-${lk.n}`}
              x={(lk.x1 + lk.x2) / 2 + 6}
              y={(lk.y1 + lk.y2) / 2 - 8}
              fill={l19Math.diverges ? '#C0392B' : '#1D4E89'}
              fontSize="15"
              fontWeight="700"
            >
              {lk.n === 1 ? '+1' : `+${lk.n}^(-s)`}
            </text>
          ))}
          <text data-owner="uncoil-ghost" x="660" y="828" fill="#1D4E89" fontSize="16">Dashed Blue: Convergent σ = 1.38 reference</text>
          <text data-owner="uncoil-spiral" x="660" y="865" fill={l19Math.diverges ? '#C0392B' : '#1D4E89'} fontSize="18" fontWeight="700">
            {l19Math.regime === 'flare'
              ? 'DIVERGING (σ < 1): Tail flares outward'
              : l19Math.regime === 'orbit'
                ? 'BOUNDARY (σ = 1): Stuck on permanent orbit'
                : 'CONVERGING (σ > 1): Tail collapses onto ζ(s)'}
          </text>
          <text data-owner="u-zoom-loupe" x="1320" y="218" fill={l19Math.diverges ? '#C0392B' : '#B07D2B'} fontSize="20" fontWeight="700">{l19Math.zoomFactor.toFixed(1)}× MAGNIFIER · TAIL vs ζ(s)</text>
          <text data-owner="u-zoom-loupe" x="1320" y="828" fill="#B07D2B" fontSize="18" fontWeight="700">True ζ(s) = {l19Math.zExact.re.toFixed(4)} + {l19Math.zExact.im.toFixed(4)}i</text>
          <text data-owner="u-zoom-chain" x="1320" y="865" fill={l19Math.diverges ? '#C0392B' : '#1D4E89'} fontSize="17">
            {l19Math.diverges ? 'Tail NEVER reaches center bullseye ζ(s)' : 'Tail spirals straight into center bullseye ζ(s)'}
          </text>
        </>
      )}
    </>
  );

  return (
    <ObservatoryStage
      engineId="E1"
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
