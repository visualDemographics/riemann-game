import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { c } from '../../math/complex.ts';
import { gamma } from '../../math/gamma.ts';
import { ObservatoryStage } from '../ObservatoryStage.tsx';
import type { EngineStageProps } from '../types.ts';

function pointsToPath(pts: ReadonlyArray<{ x: number; y: number }>, close = false): string {
  if (pts.length === 0) return '';
  return (
    pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ') + (close ? ' Z' : '')
  );
}

type CamPreset = '3d' | 'top' | 'side';
const CAM_PRESETS: Record<CamPreset, { yaw: number; pitch: number; label: string }> = {
  '3d': { yaw: -30, pitch: 26, label: '3D' },
  top: { yaw: 0, pitch: 86, label: 'Top' },
  side: { yaw: -4, pitch: 6, label: 'Side' },
};

function project3D(
  x: number,
  y: number,
  z: number,
  yawDeg: number,
  pitchDeg: number,
  cx: number,
  cy: number,
  xyScale: number,
  zScale: number,
): { x: number; y: number; depth: number } {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  const xr = x * Math.cos(yaw) - y * Math.sin(yaw);
  const yr = x * Math.sin(yaw) + y * Math.cos(yaw);
  const screenX = cx + xr * xyScale;
  const screenY = cy - yr * Math.sin(pitch) * xyScale - z * Math.cos(pitch) * zScale;
  const depth = -yr * Math.cos(pitch) + z * Math.sin(pitch);
  return { x: screenX, y: screenY, depth };
}

// Deterministic Poisson(rate = 1) raindrop trials & waiting-time histograms for Level 34
const L34_POISSON = (() => {
  let seed = 421337;
  const rand = (): number => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const expSample = (): number => -Math.log(Math.max(1e-7, 1 - rand()));

  const sampleTrials: number[][] = [];
  for (let tr = 0; tr < 3; tr++) {
    const arrivals: number[] = [];
    let acc = 0;
    while (arrivals.length < 12) {
      acc += expSample();
      if (acc > 9.85) break;
      arrivals.push(acc);
    }
    sampleTrials.push(arrivals);
  }

  // Empirical waiting-time histogram bins for k = 1..6 across t in [0, 10]
  const nBins = 25;
  const binW = 10 / nBins;
  const nTrials = 900;
  const histByK: Record<number, number[]> = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (let k = 1; k <= 6; k++) histByK[k] = new Array<number>(nBins).fill(0);
  for (let tr = 0; tr < nTrials; tr++) {
    let acc = 0;
    for (let k = 1; k <= 6; k++) {
      acc += expSample();
      const bi = Math.floor(acc / binW);
      if (bi >= 0 && bi < nBins) histByK[k][bi] += 1;
    }
  }
  // Convert counts to probability density f(t) = count / (nTrials * binW)
  for (let k = 1; k <= 6; k++) {
    for (let b = 0; b < nBins; b++) {
      histByK[k][b] = histByK[k][b] / (nTrials * binW);
    }
  }
  return { sampleTrials, histByK, nBins, binW };
})();

function realGamma(s: number): number {
  if (s <= 0 && Math.abs(s - Math.round(s)) < 1e-4) return NaN;
  const val = gamma(c(s, 0));
  return Number.isFinite(val.re) ? val.re : NaN;
}

function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  const m = Math.min(k, n - k);
  for (let i = 1; i <= m; i++) {
    res = (res * (n - m + i)) / i;
  }
  return res;
}

const HUD_TEXT: Record<number, { header: string; badge: string; footer: string }> = {
  31: {
    header: 'LEVEL 31 // GALTON BOARD & FACTORIALS',
    badge: 'WORLD 4 · ENGINE E4 · COMBINATORICS',
    footer: 'Interactive Mode: Scrub rows n and bin k to inspect Pascal path counts C(n,k) and n!',
  },
  32: {
    header: 'LEVEL 32 // FROM PASCAL TO THE NORMAL BELL',
    badge: 'WORLD 4 · ENGINE E4 · CENTRAL LIMIT',
    footer: 'Interactive Mode: Increase rows n (4 → 48) to watch standardized Pascal bars melt into e^{-x²}/√π.',
  },
  33: {
    header: 'LEVEL 33 // THE 2D POLAR TRICK (√π)',
    badge: 'WORLD 4 · ENGINE E4 · GAUSSIAN INTEGRAL',
    footer: 'Interactive Mode: Orbit the 3D Gaussian dome and scrub shell radius R to watch volume lock onto π.',
  },
  34: {
    header: 'LEVEL 34 // WAITING TIMES & DECAY (BIRTH OF Γ)',
    badge: 'WORLD 4 · ENGINE E4 · EULER INTEGRAL',
    footer: 'Interactive Mode: Scrub s to watch growth t^(s-1) battle decay e^(-t) and compute exact Γ(s).',
  },
  35: {
    header: 'LEVEL 35 // INTEGRATION BY PARTS (Γ(s+1) = s Γ(s))',
    badge: 'WORLD 4 · ENGINE E4 · STAIRCASE LAW',
    footer: 'Interactive Mode: Scrub s to verify equal areas ∫ t^s e^(-t) dt = s ∫ t^(s-1) e^(-t) dt.',
  },
  36: {
    header: 'LEVEL 36 // THE VALLEY & √π (Γ(½) = √π)',
    badge: 'WORLD 4 · ENGINE E4 · HALF-FACTORIAL',
    footer: 'Interactive Mode: Scrub s across the Γ(s) valley (min near 1.462) and inspect t = x² at s = 0.50.',
  },
  37: {
    header: 'LEVEL 37 // WALKING BACKWARDS (THE POLE FENCE)',
    badge: 'WORLD 4 · ENGINE E4 · CONTINUATION',
    footer: 'Interactive Mode: Scrub s leftward past 0 and orbit the 3D |Γ(s)| volcanic pole fence.',
  },
  38: {
    header: 'LEVEL 38 // THE BETA BRIDGE B(a, b)',
    badge: 'WORLD 4 · ENGINE E4 · BETA FUNCTION',
    footer: 'Interactive Mode: Scrub a and b and orbit the 3D diagonal slices verifying B(a,b) = Γ(a)Γ(b)/Γ(a+b).',
  },
  39: {
    header: 'LEVEL 39 // EULER’S REFLECTION (Γ(s)Γ(1-s) = π/sin πs)',
    badge: 'WORLD 4 · ENGINE E4 · SINE MIRROR',
    footer: 'Interactive Mode: Scrub s across (-2.4, 2.4) and orbit the doubly-infinite 3D pole fence.',
  },
  40: {
    header: 'LEVEL 40 // LEGENDRE DUPLICATION (WORLD 4 FINALE)',
    badge: 'WORLD 4 · ENGINE E4 · FUNCTIONAL BRIDGE',
    footer: 'Interactive Mode: Scrub s to verify Legendre Duplication and the exact Riemann sin·Γ bridge.',
  },
};

export function GammaEngine({
  levelNumber,
  spec,
  stepIndex,
  params,
  inspectorOpen,
}: EngineStageProps) {
  const hud = HUD_TEXT[levelNumber] ?? HUD_TEXT[31];

  // Shared interactive 3D orbit camera for L33, L37, L38, L39
  const [cam, setCam] = useState<{ yaw: number; pitch: number }>({
    yaw: CAM_PRESETS['3d'].yaw,
    pitch: CAM_PRESETS['3d'].pitch,
  });
  const [activePreset, setActivePreset] = useState<CamPreset | 'custom'>('3d');
  const camRef = useRef(cam);
  camRef.current = cam;
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopTween = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tweenCam = useCallback(
    (from: { yaw: number; pitch: number }, to: { yaw: number; pitch: number }, preset: CamPreset, ms = 680) => {
      stopTween();
      setActivePreset(preset);
      const start = performance.now();
      const tick = (now: number) => {
        const raw = Math.min(1, (now - start) / ms);
        const ease = 1 - (1 - raw) ** 3;
        setCam({
          yaw: from.yaw + (to.yaw - from.yaw) * ease,
          pitch: from.pitch + (to.pitch - from.pitch) * ease,
        });
        if (raw < 1) rafRef.current = requestAnimationFrame(tick);
        else rafRef.current = null;
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [stopTween],
  );

  useEffect(() => {
    if ((levelNumber === 33 || levelNumber === 34 || levelNumber === 37 || levelNumber === 38 || levelNumber === 39) && stepIndex === 0) {
      tweenCam({ yaw: 0, pitch: 82 }, CAM_PRESETS['3d'], '3d', 1000);
    }
    return () => stopTween();
  }, [levelNumber, stepIndex, tweenCam, stopTween]);

  const on3DPointerDown = useCallback(
    (e: ReactPointerEvent<SVGGElement>) => {
      stopTween();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = { x: e.clientX, y: e.clientY, yaw: camRef.current.yaw, pitch: camRef.current.pitch };
    },
    [stopTween],
  );
  const on3DPointerMove = useCallback((e: ReactPointerEvent<SVGGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setActivePreset('custom');
    setCam({
      yaw: dragRef.current.yaw + dx * 0.45,
      pitch: Math.max(4, Math.min(86, dragRef.current.pitch + dy * 0.35)),
    });
  }, []);
  const on3DPointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  const renderPresetPills = (rightX: number, topY: number, ownerId: string) => {
    const order: CamPreset[] = ['3d', 'top', 'side'];
    const pillW = 44;
    const gap = 6;
    const totalW = order.length * pillW + (order.length - 1) * gap;
    const startX = rightX - totalW;
    return (
      <g data-owner={ownerId}>
        {order.map((key, idx) => {
          const x = startX + idx * (pillW + gap);
          const active = activePreset === key;
          return (
            <g
              key={key}
              style={{ cursor: 'pointer' }}
              onClick={(e) => {
                e.stopPropagation();
                tweenCam(camRef.current, CAM_PRESETS[key], key, 520);
              }}
            >
              <rect
                x={x}
                y={topY}
                width={pillW}
                height={22}
                rx={2}
                fill={active ? '#1D4E89' : '#EFECE3'}
                stroke={active ? '#1D4E89' : '#D8D2C5'}
                strokeWidth="1.2"
              />
              <text
                x={x + pillW / 2}
                y={topY + 15}
                textAnchor="middle"
                fill={active ? '#FCFBF7' : '#5E5A52'}
                fontSize="11.5"
                fontWeight="700"
              >
                {CAM_PRESETS[key].label}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  // L31: Galton Board & Pascal's Triangle
  const l31Math = useMemo(() => {
    const n = Math.max(2, Math.min(12, Math.round(params.n)));
    const k = Math.max(0, Math.min(n, Math.round(params.k)));
    const pegs: Array<{ x: number; y: number; row: number; col: number; onPath: boolean }> = [];
    const boardCx = 480;
    const topY = 260;
    const rowGap = Math.min(54, 480 / Math.max(1, n));
    const colGap = Math.min(62, 660 / Math.max(1, n));
    for (let r = 0; r <= n; r++) {
      for (let j = 0; j <= r; j++) {
        const px = boardCx + (j - r / 2) * colGap;
        const py = topY + r * rowGap;
        // Highlight reachable diamond of paths landing in bin k
        const onPath = j <= k && r - j <= n - k;
        pegs.push({ x: px, y: py, row: r, col: j, onPath });
      }
    }
    const edges: Array<{ x1: number; y1: number; x2: number; y2: number; active: boolean }> = [];
    for (let r = 0; r < n; r++) {
      for (let j = 0; j <= r; j++) {
        const x1 = boardCx + (j - r / 2) * colGap;
        const y1 = topY + r * rowGap;
        const xL = boardCx + (j - (r + 1) / 2) * colGap;
        const xR = boardCx + (j + 1 - (r + 1) / 2) * colGap;
        const y2 = topY + (r + 1) * rowGap;
        const leftOn = j <= k && r + 1 - j <= n - k;
        const rightOn = j + 1 <= k && r - j <= n - k;
        edges.push({ x1, y1, x2: xL, y2, active: leftOn });
        edges.push({ x1, y1, x2: xR, y2, active: rightOn });
      }
    }
    // Sample highlighted brass path from top (0,0) to (n, k)
    const samplePts: Array<{ x: number; y: number }> = [];
    let cj = 0;
    for (let r = 0; r <= n; r++) {
      samplePts.push({ x: boardCx + (cj - r / 2) * colGap, y: topY + r * rowGap });
      if (r < n) {
        const rem = n - r;
        const needR = k - cj;
        if (needR > 0 && (r % 2 === 0 || needR === rem)) cj += 1;
      }
    }

    const total = 2 ** n;
    const maxC = choose(n, Math.floor(n / 2));
    const bars: Array<{ idx: number; count: number; prob: number; x: number; y: number; w: number; h: number }> = [];
    const barAreaX = 1010;
    const barAreaW = 770;
    const baseY = 700;
    const maxH = 375;
    const bw = Math.min(54, (barAreaW - 20) / (n + 1) - 6);
    const stepX = barAreaW / (n + 1);
    for (let j = 0; j <= n; j++) {
      const cnt = choose(n, j);
      const h = (cnt / maxC) * maxH;
      const bx = barAreaX + j * stepX + (stepX - bw) / 2;
      bars.push({ idx: j, count: cnt, prob: cnt / total, x: bx, y: baseY - h, w: bw, h });
    }
    const activeCount = choose(n, k);
    const nFact = Math.round(realGamma(n + 1));
    const kFact = Math.round(realGamma(k + 1));
    const nkFact = Math.round(realGamma(n - k + 1));
    return {
      n,
      k,
      total,
      activeCount,
      activeProb: activeCount / total,
      nFact,
      kFact,
      nkFact,
      pegs: pegs.map((p) => ({ ...p, val: choose(p.row, p.col) })),
      edges,
      samplePath: pointsToPath(samplePts),
      bars,
      baseY,
    };
  }, [params.n, params.k]);

  // L32: From Pascal to the Normal Bell
  const l32Math = useMemo(() => {
    const n = Math.max(4, Math.min(48, Math.round(params.n)));
    const xLeft = 160;
    const xW = 1000;
    const baseY = 760;
    const yScale = 690;
    const xMin = -3.2;
    const xMax = 3.2;
    const toPx = (x: number) => xLeft + ((x - xMin) / (xMax - xMin)) * xW;

    const scale = Math.sqrt(n / 2);
    const dxWidth = 1 / scale;
    const invSqrtPi = 1 / Math.sqrt(Math.PI);
    const evalMaxErr = (nn: number): number => {
      const sc = Math.sqrt(nn / 2);
      const tot = 2 ** nn;
      let me = 0;
      for (let j = 0; j <= nn; j++) {
        const xv = (j - nn / 2) / sc;
        if (xv < -3.2 || xv > 3.2) continue;
        const d = (choose(nn, j) / tot) * sc;
        const ex = invSqrtPi * Math.exp(-xv * xv);
        if (Math.abs(d - ex) > me) me = Math.abs(d - ex);
      }
      return me;
    };

    const bars: Array<{ x: number; y: number; w: number; h: number }> = [];
    let maxErr = 0;
    const total = 2 ** n;
    for (let j = 0; j <= n; j++) {
      const xVal = (j - n / 2) / scale;
      if (xVal < xMin || xVal > xMax) continue;
      const prob = choose(n, j) / total;
      const density = prob * scale;
      const exact = invSqrtPi * Math.exp(-xVal * xVal);
      maxErr = Math.max(maxErr, Math.abs(density - exact));
      const dxPx = (1 / scale / (xMax - xMin)) * xW;
      const h = density * yScale;
      bars.push({ x: toPx(xVal) - dxPx * 0.48, y: baseY - h, w: Math.max(2, dxPx * 0.96), h });
    }

    const bellPts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 100; i++) {
      const xv = xMin + (i / 100) * (xMax - xMin);
      bellPts.push({ x: toPx(xv), y: baseY - invSqrtPi * Math.exp(-xv * xv) * yScale });
    }

    const errLeft = 1320;
    const errW = 480;
    const errBase = 815;
    const errH = 140;
    const errCurvePts: Array<{ x: number; y: number }> = [];
    for (let nn = 4; nn <= 48; nn += 2) {
      const eVal = evalMaxErr(nn);
      errCurvePts.push({
        x: errLeft + ((nn - 4) / 44) * errW,
        y: errBase - Math.min(1, eVal / 0.05) * errH,
      });
    }
    const errDot = {
      x: errLeft + ((n - 4) / 44) * errW,
      y: errBase - Math.min(1, maxErr / 0.05) * errH,
    };

    const xTicks = [-3, -2, -1, 0, 1, 2, 3].map((v) => ({ v, x: toPx(v) }));
    return {
      n,
      scale,
      dxWidth,
      bars,
      bellPath: pointsToPath(bellPts),
      maxErr,
      baseY,
      xLeft,
      xW,
      xTicks,
      errLeft,
      errW,
      errBase,
      errH,
      errCurvePath: pointsToPath(errCurvePts),
      errDot,
    };
  }, [params.n]);

  // L33: 2D Polar Trick (sqrt(pi)) + Interactive 3D Gaussian Dome
  const l33Math = useMemo(() => {
    const R = Math.max(0.2, Math.min(2.6, params.r));
    // Left 1D slice e^{-x^2}
    const lLeft = 100;
    const lW = 440;
    const lBase = 760;
    const lH = 380;
    const xMin = -2.6;
    const xMax = 2.6;
    const slicePts: Array<{ x: number; y: number }> = [];
    const fillPts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 72; i++) {
      const xv = xMin + (i / 72) * (xMax - xMin);
      const px = lLeft + ((xv - xMin) / (xMax - xMin)) * lW;
      const py = lBase - Math.exp(-xv * xv) * lH;
      slicePts.push({ x: px, y: py });
      if (Math.abs(xv) <= R) fillPts.push({ x: px, y: py });
    }
    const sliceFillPath =
      fillPts.length > 1
        ? `M ${fillPts[0].x.toFixed(1)} ${lBase} ` +
          fillPts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
          ` L ${fillPts[fillPts.length - 1].x.toFixed(1)} ${lBase} Z`
        : '';

    // Center 3D Gaussian Dome e^{-(x^2+y^2)} in polar rings
    const scx = 910;
    const scy = 650;
    const maxR = 2.5;
    const proj = (x: number, y: number, z: number) =>
      project3D(x / maxR, y / maxR, z, cam.yaw, cam.pitch, scx, scy, 195, 225);
    const nr = 9;
    const nPhi = 24;
    const quads: Array<{ d: string; inside: boolean; avgH: number; depth: number }> = [];
    for (let ir = 0; ir < nr; ir++) {
      const r0 = (ir / nr) * maxR;
      const r1 = ((ir + 1) / nr) * maxR;
      const rMid = (r0 + r1) * 0.5;
      const z0 = Math.exp(-r0 * r0);
      const z1 = Math.exp(-r1 * r1);
      for (let ip = 0; ip < nPhi; ip++) {
        const a0 = (ip / nPhi) * Math.PI * 2;
        const a1 = ((ip + 1) / nPhi) * Math.PI * 2;
        const p00 = proj(r0 * Math.cos(a0), r0 * Math.sin(a0), z0);
        const p10 = proj(r1 * Math.cos(a0), r1 * Math.sin(a0), z1);
        const p11 = proj(r1 * Math.cos(a1), r1 * Math.sin(a1), z1);
        const p01 = proj(r0 * Math.cos(a1), r0 * Math.sin(a1), z0);
        quads.push({
          d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
          inside: rMid <= R,
          avgH: (z0 + z1) * 0.5,
          depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
        });
      }
    }
    quads.sort((a, b) => a.depth - b.depth);

    const floorRingPts: Array<{ x: number; y: number }> = [];
    const shellTopPts: Array<{ x: number; y: number }> = [];
    const shellFloorPts: Array<{ x: number; y: number }> = [];
    const shellH = Math.exp(-R * R);
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      floorRingPts.push(proj(maxR * Math.cos(a), maxR * Math.sin(a), 0));
      shellTopPts.push(proj(R * Math.cos(a), R * Math.sin(a), shellH));
      shellFloorPts.push(proj(R * Math.cos(a), R * Math.sin(a), 0));
    }

    // Right Polar Shell integrand 2*pi*r*e^{-r^2}
    const pxLeft = 1295;
    const pxW = 510;
    const pyBase = 690;
    const pyScale = 128;
    const shellPts: Array<{ x: number; y: number }> = [];
    const shellFill: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 72; i++) {
      const rv = (i / 72) * 2.6;
      const val = 2 * Math.PI * rv * Math.exp(-rv * rv);
      const px = pxLeft + (rv / 2.6) * pxW;
      const py = pyBase - val * pyScale;
      shellPts.push({ x: px, y: py });
      if (rv <= R) shellFill.push({ x: px, y: py });
    }
    const shellFillPath =
      shellFill.length > 1
        ? `M ${pxLeft} ${pyBase} ` +
          shellFill.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
          ` L ${shellFill[shellFill.length - 1].x.toFixed(1)} ${pyBase} Z`
        : '';
    const volume = Math.PI * (1 - Math.exp(-R * R));
    const shellCircumference = 2 * Math.PI * R;
    const shellDensity = shellCircumference * shellH;
    const sliceLeftR = lLeft + ((-R - xMin) / (xMax - xMin)) * lW;
    const sliceRightR = lLeft + ((R - xMin) / (xMax - xMin)) * lW;

    return {
      R,
      volume,
      sqrtVol: Math.sqrt(volume),
      shellCircumference,
      shellH,
      shellDensity,
      lLeft,
      lW,
      lBase,
      sliceLeftR,
      sliceRightR,
      slicePath: pointsToPath(slicePts),
      sliceFillPath,
      dome: {
        quads,
        floorPath: pointsToPath(floorRingPts, true),
        shellTopPath: pointsToPath(shellTopPts, true),
        shellFloorPath: pointsToPath(shellFloorPts, true),
      },
      pxLeft,
      pxW,
      pyBase,
      rMarkX: pxLeft + (R / 2.6) * pxW,
      rMarkY: pyBase - shellDensity * pyScale,
      shellPath: pointsToPath(shellPts),
      shellFillPath,
    };
  }, [params.r, cam]);

  // L34: Waiting Times & Decay (Euler's Gamma Integral) + Interactive 3D Ordering Cube [0, t]^3
  const l34Math = useMemo(() => {
    const s = Math.max(0.5, Math.min(5.5, params.sigma));
    const probeT = Math.max(0.15, Math.min(9.5, params.t > 0.05 ? params.t : Math.max(0.5, s - 1)));
    const gVal = realGamma(s);
    const tMax = 10.0;

    // Column 1: growth t^(s-1) vs decay e^(-t) (x: 60..600)
    const fLeft = 108;
    const fW = 462;
    const fTop = 264;
    const fBase = 678;
    const fH = fBase - fTop; // 414
    const fYMax = 3.2;

    const growthPts: Array<{ x: number; y: number }> = [];
    const decayPts: Array<{ x: number; y: number }> = [];
    for (let i = 1; i <= 120; i++) {
      const tv = (i / 120) * tMax;
      const px = fLeft + (tv / tMax) * fW;
      const gRaw = Math.min(fYMax * 4.5, tv ** (s - 1));
      growthPts.push({ x: px, y: fBase - (gRaw / fYMax) * fH });
    }
    for (let i = 0; i <= 120; i++) {
      const tv = (i / 120) * tMax;
      const px = fLeft + (tv / tMax) * fW;
      decayPts.push({ x: px, y: fBase - (Math.exp(-tv) / fYMax) * fH });
    }

    const exitT = s > 1.02 ? fYMax ** (1 / (s - 1)) : null;
    const exitX = exitT !== null && exitT < tMax ? fLeft + (exitT / tMax) * fW : null;
    const regime: 'spike' | 'flat' | 'growth' = s < 0.96 ? 'spike' : s <= 1.04 ? 'flat' : 'growth';

    const probeGrowth = probeT ** (s - 1);
    const probeDecay = Math.exp(-probeT);
    const probeProd = probeGrowth * probeDecay;
    const probeFX = fLeft + (probeT / tMax) * fW;
    const probeGrowthY = fBase - (Math.min(fYMax, probeGrowth) / fYMax) * fH;
    const probeGrowthOffScale = probeGrowth > fYMax;
    const probeDecayY = fBase - (probeDecay / fYMax) * fH;

    // Column 2: Interactive 3D Ordering Cube [0, t]^3 dissected into 3! = 6 congruent tetrahedra
    const ccx = 905;
    const ccy = 500;
    const projC = (u: number, v: number, w: number) =>
      project3D((u - 0.5) * 1.48, (v - 0.5) * 1.48, (w - 0.5) * 1.48, cam.yaw, cam.pitch, ccx, ccy, 155, 155);

    const cubeCorners: Array<[number, number, number]> = [
      [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
      [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
    ];
    const cubeEdgesIdx: Array<[number, number]> = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    const pCorners = cubeCorners.map(([u, v, w]) => projC(u, v, w));
    const cubeEdges = cubeEdgesIdx.map(([a, b]) => ({
      x1: pCorners[a].x, y1: pCorners[a].y,
      x2: pCorners[b].x, y2: pCorners[b].y,
    }));

    // 1 ordered tetrahedron (0 <= t1 <= t2 <= t3 <= t): (0,0,0), (0,0,1), (0,1,1), (1,1,1)
    const oVerts: Array<[number, number, number]> = [[0, 0, 0], [0, 0, 1], [0, 1, 1], [1, 1, 1]];
    const oFacesIdx: Array<[number, number, number]> = [
      [0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3],
    ];
    // Interior diagonal walls partitioning the remaining 5 congruent tetrahedra around the body diagonal
    const otherTris: Array<[[number, number, number], [number, number, number], [number, number, number]]> = [
      [[0, 0, 0], [1, 0, 0], [1, 1, 1]],
      [[0, 0, 0], [0, 1, 0], [1, 1, 1]],
      [[0, 0, 0], [1, 0, 1], [1, 1, 1]],
      [[0, 0, 0], [1, 1, 0], [1, 1, 1]],
    ];

    const cubeFaces: Array<{ d: string; isOrdered: boolean; depth: number }> = [];
    for (const [ia, ib, ic] of oFacesIdx) {
      const pa = projC(...oVerts[ia]);
      const pb = projC(...oVerts[ib]);
      const pc = projC(...oVerts[ic]);
      cubeFaces.push({
        d: `M ${pa.x.toFixed(1)} ${pa.y.toFixed(1)} L ${pb.x.toFixed(1)} ${pb.y.toFixed(1)} L ${pc.x.toFixed(1)} ${pc.y.toFixed(1)} Z`,
        isOrdered: true,
        depth: (pa.depth + pb.depth + pc.depth) / 3,
      });
    }
    for (const [va, vb, vc] of otherTris) {
      const pa = projC(...va);
      const pb = projC(...vb);
      const pc = projC(...vc);
      cubeFaces.push({
        d: `M ${pa.x.toFixed(1)} ${pa.y.toFixed(1)} L ${pb.x.toFixed(1)} ${pb.y.toFixed(1)} L ${pc.x.toFixed(1)} ${pc.y.toFixed(1)} Z`,
        isOrdered: false,
        depth: (pa.depth + pb.depth + pc.depth) / 3,
      });
    }
    cubeFaces.sort((a, b) => a.depth - b.depth);

    // 6 permutation dots of one concrete 3-click event (0.16, 0.50, 0.86) inside [0, 1]^3
    const perms: Array<[number, number, number, boolean]> = [
      [0.16, 0.50, 0.86, true],
      [0.16, 0.86, 0.50, false],
      [0.50, 0.16, 0.86, false],
      [0.50, 0.86, 0.16, false],
      [0.86, 0.16, 0.50, false],
      [0.86, 0.50, 0.16, false],
    ];
    const permDots = perms
      .map(([u, v, w, isOrdered]) => {
        const pt = projC(u, v, w);
        return { x: pt.x, y: pt.y, depth: pt.depth, isOrdered };
      })
      .sort((a, b) => a.depth - b.depth);

    const diagStart = projC(0, 0, 0);
    const diagEnd = projC(1, 1, 1);
    const axisT1 = projC(1.16, 0, 0);
    const axisT2 = projC(0, 1.16, 0);
    const axisT3 = projC(0, 0, 1.16);

    // Column 3: Raindrop timeline (top) + Product pulse vs True Prob + Factorial landmarks (bottom) (x: 1210..1860)
    const pLeft = 1264;
    const pW = 562;
    const pTop = 352;
    const pBase = 678;
    const pH = pBase - pTop; // 326
    const peakT = Math.max(0.05, s - 1);
    const peakVal = s > 1 ? peakT ** (s - 1) * Math.exp(-peakT) : 2.1;
    const rawYMax = Math.max(1.05, peakVal * 1.18);

    const niceSteps = [0.25, 0.5, 1, 2, 4, 8, 15];
    const dyUnit = niceSteps.find((st) => rawYMax / st <= 4.6) ?? 15;
    const pYMax = Math.max(rawYMax, dyUnit * 2);

    const pulsePts: Array<{ x: number; y: number }> = [];
    const probPts: Array<{ x: number; y: number }> = [];
    for (let i = 1; i <= 120; i++) {
      const tv = (i / 120) * tMax;
      const val = Math.min(pYMax * 1.35, tv ** (s - 1) * Math.exp(-tv));
      const probVal = Math.min(pYMax * 1.35, val / gVal);
      pulsePts.push({ x: pLeft + (tv / tMax) * pW, y: pBase - (val / pYMax) * pH });
      probPts.push({ x: pLeft + (tv / tMax) * pW, y: pBase - (probVal / pYMax) * pH });
    }
    const pulseFill =
      `M ${pLeft} ${pBase} ` +
      pulsePts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ` L ${pLeft + pW} ${pBase} Z`;
    const probPath = pointsToPath(probPts);

    const probePX = pLeft + (probeT / tMax) * pW;
    const probePY = pBase - (Math.min(pYMax, probeProd) / pYMax) * pH;

    const yTicks: Array<{ val: number; y: number }> = [];
    for (let v = dyUnit; v <= pYMax * 0.99; v += dyUnit) {
      yTicks.push({ val: v, y: pBase - (v / pYMax) * pH });
    }

    const kDrop = Math.max(1, Math.min(6, Math.round(s)));
    const histBars: Array<{ x: number; y: number; w: number; h: number }> = [];
    if (s >= 0.95) {
      const kLo = Math.max(1, Math.min(6, Math.floor(s)));
      const kHi = Math.max(1, Math.min(6, Math.ceil(s)));
      const frac = s - Math.floor(s);
      const hLo = L34_POISSON.histByK[kLo];
      const hHi = L34_POISSON.histByK[kHi];
      for (let b = 0; b < L34_POISSON.nBins; b++) {
        const density = (1 - frac) * hLo[b] + frac * hHi[b];
        const barH = Math.min(pH, (density / pYMax) * pH);
        if (barH > 0.8) {
          const bx = pLeft + (b * L34_POISSON.binW / tMax) * pW;
          const bw = (L34_POISSON.binW / tMax) * pW - 1.5;
          histBars.push({ x: bx + 0.75, y: pBase - barH, w: bw, h: barH });
        }
      }
    }

    const rainTrials = L34_POISSON.sampleTrials.map((arrivals, rowIdx) => ({
      y: 244 + rowIdx * 28,
      drops: arrivals.map((at, idx) => ({
        x: pLeft + (at / tMax) * pW,
        isTarget: idx + 1 === kDrop,
        isBefore: idx + 1 < kDrop,
      })),
    }));

    const landmarks = [
      { n: 1, fact: '0!=1', val: 1 },
      { n: 2, fact: '1!=1', val: 1 },
      { n: 3, fact: '2!=2', val: 2 },
      { n: 4, fact: '3!=6', val: 6 },
      { n: 5, fact: '4!=24', val: 24 },
    ];

    let probeNote = 'Growth × decay sculpts the brass pulse.';
    if (regime === 'spike' && probeT < 1.0) {
      probeNote = 's < 1: left spike stays integrable (area √π)!';
    } else if (s > 1 && Math.abs(probeT - (s - 1)) < 0.25) {
      probeNote = 'At peak t = s − 1 where growth & decay balance!';
    } else if (probeT > s + 1.4) {
      probeNote = 'e^(−t) crushes huge t^(s−1) — tail vanishes!';
    } else if (probeT < Math.max(0.6, s - 2.0)) {
      probeNote = 'Early time: small t^(s−1) holds curve near 0.';
    }

    return {
      s,
      probeT,
      gVal,
      peakT,
      regime,
      fLeft,
      fW,
      fTop,
      fBase,
      fH,
      fYMax,
      pLeft,
      pW,
      pTop,
      pBase,
      pH,
      dyUnit,
      yTicks,
      growthPath: pointsToPath(growthPts),
      decayPath: pointsToPath(decayPts),
      pulsePath: pointsToPath(pulsePts),
      probPath,
      pulseFill,
      peakX: pLeft + (Math.min(tMax, peakT) / tMax) * pW,
      exitX,
      probeFX,
      probeGrowth,
      probeGrowthY,
      probeGrowthOffScale,
      probeDecay,
      probeDecayY,
      probeProd,
      probePX,
      probePY,
      probeNote,
      kDrop,
      rainTrials,
      histBars,
      landmarks,
      cube3D: {
        cubeEdges,
        cubeFaces,
        permDots,
        diagStart,
        diagEnd,
        axisT1,
        axisT2,
        axisT3,
      },
    };
  }, [params.sigma, params.t, cam]);

  // L35: Integration by Parts (Γ(s+1) = s Γ(s))
  const l35Math = useMemo(() => {
    const s = Math.max(0.5, Math.min(4.2, params.sigma));
    const gS = realGamma(s);
    const gS1 = realGamma(s + 1);
    const tMax = 10.0;
    const pLeft = 125;
    const pW = 705;
    const pTop = 250;
    const pBase = 685;
    const pH = pBase - pTop;
    const peak1 = s ** s * Math.exp(-s);
    const peak2 = s * Math.max(0.05, s - 1) ** (s - 1) * Math.exp(-Math.max(0.05, s - 1));
    const yMax = Math.max(1.0, Math.max(peak1, peak2) * 1.15);
    const yScale = pH / yMax;

    const ptsNext: Array<{ x: number; y: number }> = [];
    const ptsScaled: Array<{ x: number; y: number }> = [];
    for (let i = 1; i <= 110; i++) {
      const tv = (i / 110) * tMax;
      const px = pLeft + (tv / tMax) * pW;
      const vNext = tv ** s * Math.exp(-tv);
      const vScaled = Math.min(yMax * 1.5, s * tv ** (s - 1) * Math.exp(-tv));
      ptsNext.push({ x: px, y: pBase - vNext * yScale });
      ptsScaled.push({ x: px, y: pBase - vScaled * yScale });
    }
    const fillNext = `M ${pLeft} ${pBase} ` + ptsNext.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ` L ${pLeft + pW} ${pBase} Z`;
    const fillScaled = `M ${pLeft} ${pBase} ` + ptsScaled.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ` L ${pLeft + pW} ${pBase} Z`;
    const crossX = pLeft + (s / tMax) * pW;
    const crossY = pBase - peak1 * yScale;
    const lobeArea = peak1;

    // Right staircase curve Γ(x) on [0.35, 5.2]
    const sLeft = 1005;
    const sW = 785;
    const sTop = 250;
    const sBase = 755;
    const sH = sBase - sTop;
    const toSx = (xv: number) => sLeft + ((xv - 0.3) / 5.0) * sW;
    const toSy = (yv: number) => sBase - (yv / 26.5) * sH;
    const gPts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 100; i++) {
      const xv = 0.38 + (i / 100) * 4.82;
      gPts.push({ x: toSx(xv), y: toSy(realGamma(xv)) });
    }
    const p1 = { x: toSx(s), y: toSy(gS) };
    const p2 = { x: toSx(s + 1), y: toSy(gS1) };
    const midX = (p1.x + p2.x) / 2;
    const midY = Math.max(sTop + 26, Math.min(p1.y, p2.y) - 62);
    const arcD = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;

    return {
      s,
      gS,
      gS1,
      lobeArea,
      pLeft,
      pW,
      pTop,
      pBase,
      crossX,
      crossY,
      sLeft,
      sW,
      sTop,
      sBase,
      sTicks: [1, 2, 3, 4, 5].map((v) => ({ v, x: toSx(v) })),
      nextPath: pointsToPath(ptsNext),
      scaledPath: pointsToPath(ptsScaled),
      fillNext,
      fillScaled,
      gammaCurvePath: pointsToPath(gPts),
      p1,
      p2,
      midX,
      midY,
      arcD,
    };
  }, [params.sigma]);

  // L36: The Valley & sqrt(pi)
  const l36Math = useMemo(() => {
    const s = Math.max(0.15, Math.min(4.2, params.sigma));
    const gVal = realGamma(s);
    const lLeft = 125;
    const lW = 705;
    const lTop = 250;
    const lBase = 685;
    const lH = lBase - lTop;
    const spikePts: Array<{ x: number; y: number }> = [];
    const bellPts: Array<{ x: number; y: number }> = [];
    for (let i = 1; i <= 110; i++) {
      const u = (i / 110) * 3.0;
      const px = lLeft + (u / 3.0) * lW;
      const vSpike = Math.min(6.0, u ** -0.5 * Math.exp(-u));
      const vBell = 2 * Math.exp(-u * u);
      spikePts.push({ x: px, y: lBase - (vSpike / 2.65) * lH });
      bellPts.push({ x: px, y: lBase - (vBell / 2.65) * lH });
    }
    const bellFill = `M ${lLeft} ${lBase} ` + bellPts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ` L ${lLeft + lW} ${lBase} Z`;

    const rLeft = 1005;
    const rW = 785;
    const rTop = 250;
    const rBase = 685;
    const rH = rBase - rTop;
    const toRx = (xv: number) => rLeft + (xv / 4.3) * rW;
    const toRy = (yv: number) => rBase - (yv / 6.8) * rH;
    const curvePts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 120; i++) {
      const xv = 0.14 + (i / 120) * 4.06;
      curvePts.push({ x: toRx(xv), y: toRy(realGamma(xv)) });
    }
    const landmarks = [
      { s: 0.5, label: 'Γ(½)=√π', color: '#2D6A4F', dx: 10, dy: -8 },
      { s: 1.0, label: 'Γ(1)=1', color: '#1D4E89', dx: 6, dy: -14 },
      { s: 1.5, label: '(½)!≈0.886', color: '#B07D2B', dx: -18, dy: 24 },
      { s: 2.0, label: 'Γ(2)=1', color: '#1D4E89', dx: 8, dy: -14 },
      { s: 3.0, label: 'Γ(3)=2', color: '#1D4E89', dx: 10, dy: -10 },
    ].map((m) => ({ ...m, x: toRx(m.s), y: toRy(realGamma(m.s)) }));

    return {
      s,
      gVal,
      lLeft,
      lW,
      lTop,
      lBase,
      rLeft,
      rW,
      rTop,
      rBase,
      rTicks: [0, 1, 2, 3, 4].map((v) => ({ v, x: toRx(v) })),
      spikePath: pointsToPath(spikePts),
      bellPath: pointsToPath(bellPts),
      bellFill,
      curvePath: pointsToPath(curvePts),
      probe: { x: toRx(s), y: Math.max(rTop + 8, toRy(gVal)) },
      landmarks,
    };
  }, [params.sigma]);

  // L37: Walking Backwards (Pole Fence at 0, -1, -2, -3) + Interactive 3D |Γ(s)| Landscape
  const l37Math = useMemo(() => {
    const s = Math.max(-3.5, Math.min(3.0, params.sigma));
    const gVal = realGamma(s);
    // Column 1: Real branches of Γ(s) on [-3.6, 3.2]
    const lLeft = 90;
    const lW = 460;
    const lMidY = 540;
    const toLx = (xv: number) => lLeft + ((xv + 3.6) / 6.8) * lW;
    const toLy = (yv: number) => lMidY - Math.max(-290, Math.min(290, yv * 52));
    const branches: string[] = [];
    const intervals: Array<[number, number]> = [
      [-3.55, -3.04],
      [-2.96, -2.04],
      [-1.96, -1.04],
      [-0.96, -0.05],
      [0.06, 3.15],
    ];
    for (const [a, b] of intervals) {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 40; i++) {
        const xv = a + (i / 40) * (b - a);
        const yv = realGamma(xv);
        if (Number.isFinite(yv) && Math.abs(yv) <= 6.2) {
          pts.push({ x: toLx(xv), y: toLy(yv) });
        }
      }
      if (pts.length > 1) branches.push(pointsToPath(pts));
    }
    const poleXs = [-3, -2, -1, 0].map((p) => ({ p, x: toLx(p) }));

    // Column 2: Interactive 3D |Γ(σ + it)| Pole Fence over σ ∈ [-3.4, 2.2], t ∈ [-1.3, 1.3]
    const scx = 910;
    const scy = 650;
    const sMin = -3.4;
    const sMax = 2.2;
    const tMax = 1.35;
    const proj = (sv: number, tv: number, z: number) =>
      project3D(
        ((sv - (sMin + sMax) / 2) / ((sMax - sMin) / 2)) * 1.1,
        (tv / tMax) * 0.9,
        z,
        cam.yaw,
        cam.pitch,
        scx,
        scy,
        180,
        82,
      );
    const evalH = (sv: number, tv: number) => {
      for (const p of [0, -1, -2, -3]) {
        if (Math.hypot(sv - p, tv) < 0.16) return 2.55;
      }
      const w = gamma(c(sv, tv));
      const m = Number.isFinite(w.re) && Number.isFinite(w.im) ? Math.hypot(w.re, w.im) : 2.55;
      return Math.min(2.55, Math.log1p(m) * 1.12);
    };
    const nx = 16;
    const nt = 9;
    const quads: Array<{ d: string; isPole: boolean; isLeft: boolean; depth: number }> = [];
    for (let ix = 0; ix < nx; ix++) {
      const x0 = sMin + (ix / nx) * (sMax - sMin);
      const x1 = sMin + ((ix + 1) / nx) * (sMax - sMin);
      const xMid = (x0 + x1) * 0.5;
      for (let it = 0; it < nt; it++) {
        const t0 = -tMax + (it / nt) * (2 * tMax);
        const t1 = -tMax + ((it + 1) / nt) * (2 * tMax);
        const tMid = (t0 + t1) * 0.5;
        const p00 = proj(x0, t0, evalH(x0, t0));
        const p10 = proj(x1, t0, evalH(x1, t0));
        const p11 = proj(x1, t1, evalH(x1, t1));
        const p01 = proj(x0, t1, evalH(x0, t1));
        const nearPole = [0, -1, -2, -3].some((p) => Math.hypot(xMid - p, tMid) < 0.36);
        quads.push({
          d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
          isPole: nearPole,
          isLeft: xMid < 0,
          depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
        });
      }
    }
    quads.sort((a, b) => a.depth - b.depth);
    const f00 = proj(sMin, -tMax, 0);
    const f10 = proj(sMax, -tMax, 0);
    const f11 = proj(sMax, tMax, 0);
    const f01 = proj(sMin, tMax, 0);
    const floorPath = `M ${f00.x.toFixed(1)} ${f00.y.toFixed(1)} L ${f10.x.toFixed(1)} ${f10.y.toFixed(1)} L ${f11.x.toFixed(1)} ${f11.y.toFixed(1)} L ${f01.x.toFixed(1)} ${f01.y.toFixed(1)} Z`;
    const poleTips = [0, -1, -2, -3].map((p) => ({ p, pt: proj(p, 0, 2.55) }));

    // Backward steps needed to reach s > 0
    const stepsNeeded = s > 0 ? 0 : Math.floor(-s) + 1;
    const shiftedS = s + stepsNeeded;
    const factors: number[] = [];
    for (let j = 0; j < stepsNeeded; j++) factors.push(s + j);

    return {
      s,
      gVal,
      branches,
      poleXs,
      sTicks: [-3, -2, -1, 0, 1, 2, 3].map((v) => ({ v, x: toLx(v), isPole: v <= 0 })),
      probe2D: Number.isFinite(gVal) ? { x: toLx(s), y: toLy(gVal) } : null,
      lMidY,
      surf3D: { quads, floorPath, poleTips },
      stepsNeeded,
      shiftedS,
      shiftedG: realGamma(shiftedS),
      factors,
      divisorProd: factors.reduce((acc, f) => acc * f, 1),
    };
  }, [params.sigma, cam]);

  // L38: Beta Bridge B(a, b) + Interactive 3D Product Surface
  const l38Math = useMemo(() => {
    const a = Math.max(0.5, Math.min(4.0, params.sigma));
    const b = Math.max(0.5, Math.min(4.0, params.r));
    const gA = realGamma(a);
    const gB = realGamma(b);
    const gAB = realGamma(a + b);
    const betaVal = (gA * gB) / gAB;

    // Column 1: 1D Beta curve x^{a-1}(1-x)^{b-1} on (0, 1)
    const lLeft = 100;
    const lW = 440;
    const lBase = 760;
    const rawVals: Array<{ x: number; v: number }> = [];
    let maxV = 0.25;
    for (let i = 1; i < 80; i++) {
      const xv = i / 80;
      const v = Math.min(4.5, xv ** (a - 1) * (1 - xv) ** (b - 1));
      rawVals.push({ x: xv, v });
      if (v > maxV) maxV = v;
    }
    const pts1D = rawVals.map((p) => ({
      x: lLeft + p.x * lW,
      y: lBase - (p.v / (maxV * 1.1)) * 420,
    }));
    const fill1D = `M ${lLeft} ${lBase} ` + pts1D.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ` L ${lLeft + lW} ${lBase} Z`;

    // Column 2: Interactive 3D Product Surface u^{a-1} v^{b-1} e^{-(u+v)}
    const scx = 910;
    const scy = 655;
    const maxU = 4.2;
    const proj = (u: number, v: number, z: number) =>
      project3D(
        ((u - maxU / 2) / (maxU / 2)) * 1.0,
        ((v - maxU / 2) / (maxU / 2)) * 1.0,
        z,
        cam.yaw,
        cam.pitch,
        scx,
        scy,
        175,
        210,
      );
    const rawH = (u: number, v: number) => {
      const uc = Math.max(0.08, u);
      const vc = Math.max(0.08, v);
      return uc ** (a - 1) * vc ** (b - 1) * Math.exp(-(uc + vc));
    };
    const peakU = Math.max(0.25, a - 1);
    const peakV = Math.max(0.25, b - 1);
    const normH = Math.max(0.15, rawH(peakU, peakV));
    const evalH = (u: number, v: number) => Math.min(1.15, rawH(u, v) / normH);

    const N = 10;
    const quads: Array<{ d: string; avgH: number; depth: number }> = [];
    for (let iu = 0; iu < N; iu++) {
      const u0 = (iu / N) * maxU;
      const u1 = ((iu + 1) / N) * maxU;
      for (let iv = 0; iv < N; iv++) {
        const v0 = (iv / N) * maxU;
        const v1 = ((iv + 1) / N) * maxU;
        const z00 = evalH(u0, v0);
        const z10 = evalH(u1, v0);
        const z11 = evalH(u1, v1);
        const z01 = evalH(u0, v1);
        const p00 = proj(u0, v0, z00);
        const p10 = proj(u1, v0, z10);
        const p11 = proj(u1, v1, z11);
        const p01 = proj(u0, v1, z01);
        quads.push({
          d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
          avgH: (z00 + z10 + z11 + z01) / 4,
          depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
        });
      }
    }
    quads.sort((aQ, bQ) => aQ.depth - bQ.depth);
    const f00 = proj(0, 0, 0);
    const f10 = proj(maxU, 0, 0);
    const f11 = proj(maxU, maxU, 0);
    const f01 = proj(0, maxU, 0);
    const floorPath = `M ${f00.x.toFixed(1)} ${f00.y.toFixed(1)} L ${f10.x.toFixed(1)} ${f10.y.toFixed(1)} L ${f11.x.toFixed(1)} ${f11.y.toFixed(1)} L ${f01.x.toFixed(1)} ${f01.y.toFixed(1)} Z`;

    // Highlighted diagonal slice u + v = tSlice on surface & floor
    const tSlice = Math.min(maxU * 0.92, Math.max(0.8, a + b - 1));
    const slicePts: Array<{ x: number; y: number }> = [];
    const sliceFloor: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 28; i++) {
      const xFrac = i / 28;
      const u = tSlice * xFrac;
      const v = tSlice * (1 - xFrac);
      slicePts.push(proj(u, v, evalH(u, v) + 0.02));
      sliceFloor.push(proj(u, v, 0));
    }

    return {
      a,
      b,
      gA,
      gB,
      gAB,
      betaVal,
      lLeft,
      lW,
      peakXFrac: a > 1 && b > 1 ? (a - 1) / (a + b - 2) : null,
      curve1DPath: pointsToPath(pts1D),
      fill1D,
      lBase,
      surf3D: {
        quads,
        floorPath,
        slicePath: pointsToPath(slicePts),
        sliceFloorPath: pointsToPath(sliceFloor),
      },
    };
  }, [params.sigma, params.r, cam]);

  // L39: Euler's Reflection Γ(s)Γ(1-s) = π / sin(πs) + Interactive 3D Reflection Fence
  const l39Math = useMemo(() => {
    const sRaw = Math.max(-2.4, Math.min(2.4, params.sigma));
    const nearInt = Math.abs(sRaw - Math.round(sRaw)) < 0.04;
    const s = nearInt ? sRaw + 0.05 : sRaw;
    const gS = realGamma(s);
    const g1mS = realGamma(1 - s);
    const prod = gS * g1mS;
    const piOverSin = Math.PI / Math.sin(Math.PI * s);

    // Column 1: Γ(s) (blue) & Γ(1-s) (brass)
    const lLeft = 90;
    const lW = 460;
    const lMid = 540;
    const toLx = (xv: number) => lLeft + ((xv + 2.5) / 5.0) * lW;
    const toLy = (yv: number) => lMid - Math.max(-280, Math.min(280, yv * 34));

    const buildRealBranches = (fn: (x: number) => number) => {
      const out: string[] = [];
      for (let k = -3; k <= 2; k++) {
        const a = Math.max(-2.45, k + 0.06);
        const b = Math.min(2.45, k + 0.94);
        if (b <= a) continue;
        const pts: Array<{ x: number; y: number }> = [];
        for (let i = 0; i <= 28; i++) {
          const xv = a + (i / 28) * (b - a);
          const yv = fn(xv);
          if (Number.isFinite(yv) && Math.abs(yv) <= 9.5) {
            pts.push({ x: toLx(xv), y: toLy(yv) });
          }
        }
        if (pts.length > 1) out.push(pointsToPath(pts));
      }
      return out;
    };
    const gBranches = buildRealBranches((x) => realGamma(x));
    const mBranches = buildRealBranches((x) => realGamma(1 - x));

    // Column 2: Interactive 3D |π / sin(πs)| doubly-infinite integer pole fence
    const scx = 910;
    const scy = 650;
    const proj = (sv: number, tv: number, z: number) =>
      project3D((sv / 2.4) * 1.12, (tv / 1.1) * 0.85, z, cam.yaw, cam.pitch, scx, scy, 180, 82);
    const evalH = (sv: number, tv: number) => {
      const denom = Math.hypot(
        Math.sin(Math.PI * sv) * Math.cosh(Math.PI * tv),
        Math.cos(Math.PI * sv) * Math.sinh(Math.PI * tv),
      );
      if (denom < 0.14) return 2.55;
      return Math.min(2.55, Math.log1p(Math.PI / denom) * 0.95);
    };
    const nx = 18;
    const nt = 8;
    const quads: Array<{ d: string; isPole: boolean; depth: number }> = [];
    for (let ix = 0; ix < nx; ix++) {
      const x0 = -2.4 + (ix / nx) * 4.8;
      const x1 = -2.4 + ((ix + 1) / nx) * 4.8;
      const xMid = (x0 + x1) * 0.5;
      for (let it = 0; it < nt; it++) {
        const t0 = -1.1 + (it / nt) * 2.2;
        const t1 = -1.1 + ((it + 1) / nt) * 2.2;
        const tMid = (t0 + t1) * 0.5;
        const p00 = proj(x0, t0, evalH(x0, t0));
        const p10 = proj(x1, t0, evalH(x1, t0));
        const p11 = proj(x1, t1, evalH(x1, t1));
        const p01 = proj(x0, t1, evalH(x0, t1));
        const isPole = [-2, -1, 0, 1, 2].some((p) => Math.hypot(xMid - p, tMid) < 0.3);
        quads.push({
          d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
          isPole,
          depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
        });
      }
    }
    quads.sort((aQ, bQ) => aQ.depth - bQ.depth);
    const f00 = proj(-2.4, -1.1, 0);
    const f10 = proj(2.4, -1.1, 0);
    const f11 = proj(2.4, 1.1, 0);
    const f01 = proj(-2.4, 1.1, 0);
    const floorPath = `M ${f00.x.toFixed(1)} ${f00.y.toFixed(1)} L ${f10.x.toFixed(1)} ${f10.y.toFixed(1)} L ${f11.x.toFixed(1)} ${f11.y.toFixed(1)} L ${f01.x.toFixed(1)} ${f01.y.toFixed(1)} Z`;
    const poleTips = [-2, -1, 0, 1, 2].map((p) => ({ p, pt: proj(p, 0, 2.55) }));

    // Column 3: π / sin(πs) arches
    const rLeft = 1285;
    const rW = 530;
    const rMid = 540;
    const toRx = (xv: number) => rLeft + ((xv + 2.5) / 5.0) * rW;
    const toRy = (yv: number) => rMid - Math.max(-280, Math.min(280, yv * 34));
    const sineBranches: string[] = [];
    for (let k = -3; k <= 2; k++) {
      const a = Math.max(-2.45, k + 0.08);
      const b = Math.min(2.45, k + 0.92);
      if (b <= a) continue;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 32; i++) {
        const xv = a + (i / 32) * (b - a);
        const yv = Math.PI / Math.sin(Math.PI * xv);
        if (Math.abs(yv) <= 9.5) pts.push({ x: toRx(xv), y: toRy(yv) });
      }
      if (pts.length > 1) sineBranches.push(pointsToPath(pts));
    }

    return {
      s,
      gS,
      g1mS,
      prod,
      piOverSin,
      gBranches,
      mBranches,
      sineBranches,
      lTicks: [-2, -1, 0, 1, 2].map((v) => ({ v, x: toLx(v) })),
      rTicks: [-2, -1, 0, 1, 2].map((v) => ({ v, x: toRx(v) })),
      mirrorX: toLx(0.5),
      probeLBlue: { x: toLx(s), y: toLy(gS) },
      probeLBrass: { x: toLx(s), y: toLy(g1mS) },
      piLineY: toRy(Math.PI),
      probeR: { x: toRx(s), y: toRy(prod) },
      lMid,
      rMid,
      surf3D: { quads, floorPath, poleTips },
    };
  }, [params.sigma, cam]);

  // L40: Legendre Duplication Γ(s/2)Γ((s+1)/2) = 2^{1-s} sqrt(pi) Γ(s)
  const l40Math = useMemo(() => {
    const s = Math.max(0.4, Math.min(5.0, params.sigma));
    const lhs = realGamma(s / 2) * realGamma((s + 1) / 2);
    const rhs = 2 ** (1 - s) * Math.sqrt(Math.PI) * realGamma(s);
    const relErr = Math.abs(lhs - rhs) / Math.max(1e-12, Math.abs(rhs));

    // Left symmetric arch [u(1-u)]^{s-1} folded across u = 1/2
    const lLeft = 130;
    const lW = 700;
    const lBase = 760;
    const peak = 0.25 ** (s - 1);
    const yScale = 420 / Math.max(0.02, peak * 1.1);
    const leftHalfPts: Array<{ x: number; y: number }> = [];
    const rightHalfPts: Array<{ x: number; y: number }> = [];
    for (let i = 1; i <= 40; i++) {
      const uL = (i / 40) * 0.5;
      const vL = Math.min(peak * 1.15, (uL * (1 - uL)) ** (s - 1));
      leftHalfPts.push({ x: lLeft + uL * lW, y: lBase - vL * yScale });
    }
    for (let i = 0; i < 40; i++) {
      const uR = 0.5 + (i / 40) * 0.5;
      const vR = Math.min(peak * 1.15, (uR * (1 - uR)) ** (s - 1));
      rightHalfPts.push({ x: lLeft + uR * lW, y: lBase - vR * yScale });
    }
    const leftFill = `M ${lLeft} ${lBase} ` + leftHalfPts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ` L ${lLeft + lW / 2} ${lBase} Z`;
    const rightFill = `M ${lLeft + lW / 2} ${lBase} ` + rightHalfPts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ` L ${lLeft + lW} ${lBase} Z`;

    const maxBarVal = Math.max(2.5, lhs * 1.25);
    const barH = Math.min(220, (lhs / maxBarVal) * 220);

    return {
      s,
      lhs,
      rhs,
      relErr,
      gHalf: realGamma(s / 2),
      gHalfPlus: realGamma((s + 1) / 2),
      gFull: realGamma(s),
      fullArchPath: pointsToPath([...leftHalfPts, ...rightHalfPts]),
      leftFill,
      rightFill,
      lLeft,
      lW,
      midX: lLeft + lW / 2,
      lBase,
      barH,
    };
  }, [params.sigma]);

  const topology = (
    <>
      {levelNumber === 31 && (
        <>
          <g data-id="galton-panel">
            <rect x="70" y="170" width="820" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            {l31Math.edges.map((e, i) => (
              <line
                key={`g-e-${i}`}
                x1={e.x1}
                y1={e.y1}
                x2={e.x2}
                y2={e.y2}
                stroke={e.active ? '#B07D2B' : '#8C867B'}
                strokeOpacity={e.active ? 0.55 : 0.22}
                strokeWidth={e.active ? 2.6 : 1.4}
              />
            ))}
            {l31Math.pegs.map((p, i) => (
              <g key={`g-p-${i}`}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={l31Math.n <= 8 ? (p.onPath ? 13 : 11) : p.onPath ? 6 : 4.5}
                  fill={l31Math.n <= 8 ? (p.onPath ? '#FCFBF7' : '#EFECE3') : p.onPath ? '#B07D2B' : '#1D4E89'}
                  fillOpacity={l31Math.n <= 8 ? 0.96 : p.onPath ? 0.95 : 0.55}
                  stroke={p.onPath ? '#B07D2B' : '#1D4E89'}
                  strokeOpacity={p.onPath ? 0.95 : 0.45}
                  strokeWidth={l31Math.n <= 8 ? (p.onPath ? 2.2 : 1.2) : 0}
                />
                {l31Math.n <= 8 && (
                  <text
                    x={p.x}
                    y={p.y + 4}
                    textAnchor="middle"
                    fill={p.onPath ? '#8A5E18' : '#4C5A6B'}
                    fontSize={p.val >= 100 ? '9.5' : '11'}
                    fontWeight="700"
                  >
                    {p.val}
                  </text>
                )}
              </g>
            ))}
          </g>
          <g data-id="pascal-bars">
            <rect x="940" y="170" width="910" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="990" y1={l31Math.baseY} x2="1800" y2={l31Math.baseY} stroke="#8C857B" strokeWidth="2.2" />
            {l31Math.bars.map((b) => (
              <g key={`pb-${b.idx}`}>
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  rx="2"
                  fill={b.idx === l31Math.k ? '#B07D2B' : '#1D4E89'}
                  fillOpacity={b.idx === l31Math.k ? 0.88 : 0.52}
                  stroke={b.idx === l31Math.k ? '#8A5E18' : '#1D4E89'}
                  strokeWidth="1.5"
                />
                <text
                  x={b.x + b.w / 2}
                  y={b.y - 8}
                  textAnchor="middle"
                  fill={b.idx === l31Math.k ? '#8A5E18' : '#5E5A52'}
                  fontSize={l31Math.n > 9 ? '11.5' : '13.5'}
                  fontWeight="700"
                >
                  {b.count}
                </text>
                <text
                  x={b.x + b.w / 2}
                  y={l31Math.baseY + 20}
                  textAnchor="middle"
                  fill={b.idx === l31Math.k ? '#8A5E18' : '#6B655D'}
                  fontSize="13.5"
                  fontWeight={b.idx === l31Math.k ? '700' : '600'}
                >
                  {b.idx}
                </text>
              </g>
            ))}
            <rect x="975" y="740" width="840" height="106" rx="5" fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="998" y="768" fill="#5E5A52" fontSize="13.5" fontWeight="700" letterSpacing="0.06em">
              WHY BIN k = {l31Math.k} HAS {l31Math.activeCount} PATHS ({l31Math.k} RIGHTS + {l31Math.n - l31Math.k} LEFTS)
            </text>
            <text x="998" y="804" fill="#1D4E89" fontSize="18" fontWeight="700">
              C({l31Math.n}, {l31Math.k}) = {l31Math.n}! / ({l31Math.k}! · {l31Math.n - l31Math.k}!) = {l31Math.nFact.toLocaleString()} / ({l31Math.kFact.toLocaleString()} × {l31Math.nkFact.toLocaleString()}) ={' '}
              <tspan fill="#B07D2B">{l31Math.activeCount}</tspan>
            </text>
            <text x="998" y="832" fill="#5E5A52" fontSize="14.5" fontWeight="600">
              Out of 2^{l31Math.n} = {l31Math.total.toLocaleString()} equally likely pegboard routes → {(l31Math.activeProb * 100).toFixed(2)}% probability
            </text>
          </g>
          <g data-id="pascal-active">
            {l31Math.bars
              .filter((b) => b.idx === l31Math.k)
              .map((b) => (
                <rect
                  key="pa-hi"
                  x={b.x - 2}
                  y={b.y - 2}
                  width={b.w + 4}
                  height={b.h + 4}
                  rx="3"
                  fill="none"
                  stroke="#B07D2B"
                  strokeWidth="3.5"
                />
              ))}
          </g>
        </>
      )}

      {levelNumber === 32 && (
        <>
          <g data-id="bell-stage">
            <rect x="90" y="170" width="1140" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            {l32Math.xTicks.map((t) => (
              <g key={`l32-xt-${t.v}`}>
                <line x1={t.x} y1="240" x2={t.x} y2={l32Math.baseY} stroke="#D8D2C5" strokeOpacity={t.v === 0 ? '0.95' : '0.55'} strokeWidth={t.v === 0 ? '1.8' : '1.1'} strokeDasharray={t.v === 0 ? '5 5' : undefined} />
                <text x={t.x} y={l32Math.baseY + 24} textAnchor="middle" fill="#6B655D" fontSize="14.5" fontWeight="600">
                  {t.v > 0 ? `+${t.v}` : t.v}
                </text>
              </g>
            ))}
            <line x1="150" y1={l32Math.baseY} x2="1170" y2={l32Math.baseY} stroke="#8C857B" strokeWidth="2.2" />
            <text x="660" y={l32Math.baseY + 52} textAnchor="middle" fill="#5E5A52" fontSize="14.5" fontWeight="700">
              Standardized position x = (k − n/2) / √(n/2) · Bar width Δx = {l32Math.dxWidth.toFixed(3)}
            </text>
          </g>
          <g data-id="bell-bars">
            {l32Math.bars.map((b, i) => (
              <rect
                key={`bb-${i}`}
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                fill="#1D4E89"
                fillOpacity="0.28"
                stroke="#1D4E89"
                strokeOpacity="0.68"
                strokeWidth="1.2"
              />
            ))}
          </g>
          <g data-id="bell-error-panel">
            <rect x="1270" y="170" width="580" height="740" rx="6" fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="2.5" />
            <rect x="1310" y="248" width="500" height="126" rx="5" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="1.5" />
            <text x="1330" y="276" fill="#5E5A52" fontSize="13.5" fontWeight="700" letterSpacing="0.06em">STANDARDIZATION RECIPE (n = {l32Math.n})</text>
            <text x="1330" y="310" fill="#1D4E89" fontSize="16" fontWeight="700">1. Center mean: k − {(l32Math.n / 2).toFixed(1)}</text>
            <text x="1330" y="338" fill="#1D4E89" fontSize="16" fontWeight="700">2. Rescale width: ÷ √(n/2) = {l32Math.scale.toFixed(2)}</text>
            <text x="1330" y="364" fill="#5E5A52" fontSize="13.5" fontWeight="600">Each bar width shrinks as Δx = √(2/n) = {l32Math.dxWidth.toFixed(3)}</text>

            <rect x="1310" y="458" width="500" height="24" rx="4" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="1.5" />
            <rect
              x="1310"
              y="458"
              width={Math.max(12, Math.min(500, (1 - Math.min(1, l32Math.maxErr * 8)) * 500))}
              height="24"
              rx="4"
              fill="#2D6A4F"
              fillOpacity="0.82"
            />

            <rect x="1310" y="618" width="500" height="236" rx="5" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="1.5" />
            <text x="1330" y="646" fill="#5E5A52" fontSize="13.5" fontWeight="700" letterSpacing="0.06em">MAX BAR ERROR DECAY — O(1/n)</text>
            <line x1={l32Math.errLeft} y1={l32Math.errBase} x2={l32Math.errLeft + l32Math.errW} y2={l32Math.errBase} stroke="#8C857B" strokeWidth="1.6" />
            <path d={l32Math.errCurvePath} fill="none" stroke="#2D6A4F" strokeWidth="3.2" />
            <circle cx={l32Math.errDot.x} cy={l32Math.errDot.y} r="7" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2.2" />
            <text x={l32Math.errLeft} y={l32Math.errBase + 22} fill="#6B655D" fontSize="13" fontWeight="600">n = 4</text>
            <text x={l32Math.errLeft + l32Math.errW / 2} y={l32Math.errBase + 22} textAnchor="middle" fill="#6B655D" fontSize="13" fontWeight="600">n = 26</text>
            <text x={l32Math.errLeft + l32Math.errW} y={l32Math.errBase + 22} textAnchor="end" fill="#6B655D" fontSize="13" fontWeight="600">n = 48</text>
          </g>
        </>
      )}

      {levelNumber === 33 && (
        <>
          <defs>
            <clipPath id="l33-dome-clip">
              <rect x="614" y="226" width="592" height="632" rx="4" />
            </clipPath>
          </defs>
          <g data-id="polar-slice-panel">
            <rect x="60" y="170" width="520" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            {[-2, -1, 0, 1, 2].map((xv) => {
              const gx = l33Math.lLeft + ((xv + 2.6) / 5.2) * l33Math.lW;
              return (
                <g key={`l33-sx-${xv}`}>
                  <line x1={gx} y1="250" x2={gx} y2={l33Math.lBase} stroke="#D8D2C5" strokeOpacity={xv === 0 ? '0.9' : '0.5'} strokeWidth="1.2" strokeDasharray={xv === 0 ? '4 4' : undefined} />
                  <text x={gx} y={l33Math.lBase + 22} textAnchor="middle" fill="#6B655D" fontSize="13.5" fontWeight="600">{xv}</text>
                </g>
              );
            })}
            <line x1="95" y1={l33Math.lBase} x2="545" y2={l33Math.lBase} stroke="#8C857B" strokeWidth="2" />
            <path d={l33Math.sliceFillPath} fill="#1D4E89" fillOpacity="0.18" />
            <line x1={l33Math.sliceLeftR} y1="310" x2={l33Math.sliceLeftR} y2={l33Math.lBase} stroke="#B07D2B" strokeWidth="1.8" strokeDasharray="4 4" />
            <line x1={l33Math.sliceRightR} y1="310" x2={l33Math.sliceRightR} y2={l33Math.lBase} stroke="#B07D2B" strokeWidth="1.8" strokeDasharray="4 4" />
            <text x={l33Math.sliceRightR + 6} y="326" fill="#B07D2B" fontSize="13" fontWeight="700">+R</text>
            <text x={l33Math.sliceLeftR - 6} y="326" textAnchor="end" fill="#B07D2B" fontSize="13" fontWeight="700">−R</text>
            <path d={l33Math.slicePath} fill="none" stroke="#1D4E89" strokeWidth="3.8" />
            <text x="320" y={l33Math.lBase + 52} textAnchor="middle" fill="#5E5A52" fontSize="14" fontWeight="700">
              1D slice on [−R, +R] · Area² = 2D Dome Volume
            </text>
          </g>
          <g
            data-id="polar-dome"
            style={{ cursor: 'grab' }}
            onPointerDown={on3DPointerDown}
            onPointerMove={on3DPointerMove}
            onPointerUp={on3DPointerUp}
            onPointerCancel={on3DPointerUp}
          >
            <rect x="610" y="170" width="600" height="740" rx="6" fill="#FCFBF7" stroke="#1D4E89" strokeOpacity="0.55" strokeWidth="2.5" />
            <g clipPath="url(#l33-dome-clip)">
              <path d={l33Math.dome.floorPath} fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
              <path d={l33Math.dome.shellFloorPath} fill="#B07D2B" fillOpacity="0.12" stroke="#B07D2B" strokeWidth="2.2" strokeDasharray="5 4" />
              {l33Math.dome.quads.map((q, i) => (
                <path
                  key={`l33-dq-${i}`}
                  d={q.d}
                  fill={q.inside ? '#1D4E89' : '#8C867B'}
                  fillOpacity={q.inside ? 0.14 + q.avgH * 0.28 : 0.08}
                  stroke={q.inside ? '#1D4E89' : '#8C867B'}
                  strokeOpacity="0.34"
                  strokeWidth="1.05"
                />
              ))}
              <path d={l33Math.dome.shellTopPath} fill="none" stroke="#B07D2B" strokeWidth="4" />
            </g>
          </g>
          <g data-id="polar-shell-panel">
            <rect x="1240" y="170" width="620" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            {[0, 1, 2].map((rv) => {
              const gx = l33Math.pxLeft + (rv / 2.6) * l33Math.pxW;
              return (
                <g key={`l33-rx-${rv}`}>
                  <line x1={gx} y1="260" x2={gx} y2={l33Math.pyBase} stroke="#E4DFD4" strokeWidth="1.2" />
                  <text x={gx} y={l33Math.pyBase + 22} textAnchor="middle" fill="#6B655D" fontSize="13.5" fontWeight="600">r = {rv}</text>
                </g>
              );
            })}
            <line x1={l33Math.pxLeft} y1={l33Math.pyBase} x2={l33Math.pxLeft + l33Math.pxW} y2={l33Math.pyBase} stroke="#8C857B" strokeWidth="2" />
            <path d={l33Math.shellFillPath} fill="#2D6A4F" fillOpacity="0.18" />
            <line x1={l33Math.rMarkX} y1="260" x2={l33Math.rMarkX} y2={l33Math.pyBase} stroke="#B07D2B" strokeWidth="2.5" strokeDasharray="6 4" />
            <circle cx={l33Math.rMarkX} cy={l33Math.rMarkY} r="6.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2" />
            <rect x="1268" y="736" width="564" height="106" rx="5" fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.5" />
            <text x="1288" y="764" fill="#5E5A52" fontSize="13" fontWeight="700" letterSpacing="0.06em">
              UNROLLED SHELL AT r = {l33Math.R.toFixed(2)} (THE EXTRA FACTOR r!)
            </text>
            <text x="1288" y="798" fill="#2D6A4F" fontSize="17" fontWeight="700">
              2πR ({l33Math.shellCircumference.toFixed(2)}) × e^(−R²) ({l33Math.shellH.toFixed(3)}) = {l33Math.shellDensity.toFixed(3)}
            </text>
            <text x="1288" y="826" fill="#5E5A52" fontSize="13.5" fontWeight="600">
              Antiderivative −π·e^(−r²) is elementary → V(∞) = π!
            </text>
          </g>
        </>
      )}

      {levelNumber === 34 && (
        <>
          <defs>
            <clipPath id="l34-factors-clip">
              <rect x={l34Math.fLeft - 2} y={l34Math.fTop} width={l34Math.fW + 6} height={l34Math.fH + 4} />
            </clipPath>
            <clipPath id="l34-cube-clip">
              <rect x="624" y="226" width="562" height="500" rx="4" />
            </clipPath>
            <clipPath id="l34-pulse-clip">
              <rect x={l34Math.pLeft - 2} y={l34Math.pTop} width={l34Math.pW + 6} height={l34Math.pH + 4} />
            </clipPath>
          </defs>

          {/* Column 1: Growth t^(s-1) vs Decay e^(-t) */}
          <g data-id="wait-factors-panel">
            <rect x="60" y="160" width="540" height="758" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            {[2, 4, 6, 8, 10].map((tv) => {
              const gx = l34Math.fLeft + (tv / 10) * l34Math.fW;
              return (
                <g key={`l34-fg-${tv}`}>
                  <line x1={gx} y1={l34Math.fTop} x2={gx} y2={l34Math.fBase} stroke="#D8D2C5" strokeOpacity="0.7" strokeWidth="1.2" />
                  <text x={gx} y={l34Math.fBase + 22} textAnchor="middle" fill="#6B655D" fontSize="13.5" fontWeight="600">{tv}</text>
                </g>
              );
            })}
            {[1, 2, 3].map((yv) => {
              const gy = l34Math.fBase - (yv / l34Math.fYMax) * l34Math.fH;
              return (
                <g key={`l34-fy-${yv}`}>
                  <line x1={l34Math.fLeft} y1={gy} x2={l34Math.fLeft + l34Math.fW} y2={gy} stroke="#D8D2C5" strokeOpacity="0.65" strokeWidth="1.2" />
                  <text x={l34Math.fLeft - 10} y={gy + 5} textAnchor="end" fill="#6B655D" fontSize="13" fontWeight="600">{yv}</text>
                </g>
              );
            })}
            <text x={l34Math.fLeft} y={l34Math.fBase + 22} textAnchor="middle" fill="#6B655D" fontSize="13.5" fontWeight="600">0</text>
            <line x1={l34Math.fLeft} y1={l34Math.fBase} x2={l34Math.fLeft + l34Math.fW} y2={l34Math.fBase} stroke="#8C857B" strokeWidth="2" />
            <line x1={l34Math.fLeft} y1={l34Math.fTop} x2={l34Math.fLeft} y2={l34Math.fBase} stroke="#8C857B" strokeWidth="1.8" />

            <line
              x1={l34Math.probeFX}
              y1={l34Math.fTop}
              x2={l34Math.probeFX}
              y2={l34Math.fBase}
              stroke="#B07D2B"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            {l34Math.probeGrowthOffScale ? (
              <path
                d={`M ${l34Math.probeFX - 6} ${l34Math.fTop + 14} L ${l34Math.probeFX} ${l34Math.fTop + 4} L ${l34Math.probeFX + 6} ${l34Math.fTop + 14}`}
                fill="none"
                stroke="#1D4E89"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <circle cx={l34Math.probeFX} cy={l34Math.probeGrowthY} r="6" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2" />
            )}
            <circle cx={l34Math.probeFX} cy={l34Math.probeDecayY} r="6" fill="#C0392B" stroke="#FCFBF7" strokeWidth="2" />

            {l34Math.exitX !== null && (
              <text
                x={Math.min(l34Math.fLeft + l34Math.fW - 92, l34Math.exitX + 8)}
                y={l34Math.fTop + 20}
                fill="#1D4E89"
                fontSize="13"
                fontWeight="700"
              >
                ↑ climbs to ∞
              </text>
            )}
            {l34Math.regime === 'spike' && (
              <text x={l34Math.fLeft + 12} y={l34Math.fTop + 20} fill="#2D6A4F" fontSize="13" fontWeight="700">
                ↑ blows up at t = 0 (finite area!)
              </text>
            )}

            {/* Pointwise product readout card */}
            <rect x="82" y="724" width="496" height="122" rx="5" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="100" y="752" fill="#5E5A52" fontSize="12.5" fontWeight="700" letterSpacing="0.05em">
              POINTWISE PRODUCT AT t = {l34Math.probeT.toFixed(2)}
            </text>
            <text x="100" y="788" fill="#1D4E89" fontSize="18.5" fontWeight="700">
              {l34Math.probeGrowth >= 100 ? l34Math.probeGrowth.toFixed(1) : l34Math.probeGrowth.toFixed(2)}
              <tspan fill="#6B655D" fontSize="15"> × </tspan>
              <tspan fill="#C0392B">{l34Math.probeDecay < 0.001 ? l34Math.probeDecay.toExponential(2) : l34Math.probeDecay.toFixed(4)}</tspan>
              <tspan fill="#6B655D" fontSize="15"> = </tspan>
              <tspan fill="#B07D2B">{l34Math.probeProd.toFixed(4)}</tspan>
            </text>
            <text x="100" y="824" fill="#5E5A52" fontSize="13.5" fontWeight="600">
              {l34Math.probeNote}
            </text>
          </g>

          {/* Column 2: Interactive 3D Ordering Cube [0, t]^3 dissected into 3! = 6 tetrahedra */}
          <g
            data-id="wait-cube-3d"
            style={{ cursor: 'grab' }}
            onPointerDown={on3DPointerDown}
            onPointerMove={on3DPointerMove}
            onPointerUp={on3DPointerUp}
            onPointerCancel={on3DPointerUp}
          >
            <rect x="620" y="160" width="570" height="758" rx="6" fill="#FCFBF7" stroke="#2D6A4F" strokeOpacity="0.65" strokeWidth="2.5" />
            <g clipPath="url(#l34-cube-clip)">
              {l34Math.cube3D.cubeEdges.map((e, i) => (
                <line
                  key={`l34-ce-${i}`}
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke="#B07D2B"
                  strokeOpacity="0.55"
                  strokeWidth="1.8"
                />
              ))}
              <line
                x1={l34Math.cube3D.diagStart.x}
                y1={l34Math.cube3D.diagStart.y}
                x2={l34Math.cube3D.diagEnd.x}
                y2={l34Math.cube3D.diagEnd.y}
                stroke="#1D4E89"
                strokeOpacity="0.65"
                strokeWidth="2.2"
                strokeDasharray="5 4"
              />
              {l34Math.cube3D.cubeFaces.map((f, i) => (
                <path
                  key={`l34-cf-${i}`}
                  d={f.d}
                  fill={f.isOrdered ? '#2D6A4F' : '#B07D2B'}
                  fillOpacity={f.isOrdered ? 0.24 : 0.06}
                  stroke={f.isOrdered ? '#2D6A4F' : '#B07D2B'}
                  strokeOpacity={f.isOrdered ? 0.85 : 0.28}
                  strokeWidth={f.isOrdered ? 2.2 : 1.1}
                />
              ))}
              {l34Math.cube3D.permDots.map((d, i) => (
                <circle
                  key={`l34-pd-${i}`}
                  cx={d.x}
                  cy={d.y}
                  r={d.isOrdered ? 7.5 : 5.2}
                  fill={d.isOrdered ? '#2D6A4F' : '#B07D2B'}
                  fillOpacity={d.isOrdered ? 1 : 0.82}
                  stroke="#FCFBF7"
                  strokeWidth="2"
                />
              ))}
              <text x={l34Math.cube3D.axisT1.x} y={l34Math.cube3D.axisT1.y} textAnchor="middle" fill="#1D4E89" fontSize="14.5" fontWeight="700">t₁</text>
              <text x={l34Math.cube3D.axisT2.x} y={l34Math.cube3D.axisT2.y} textAnchor="middle" fill="#1D4E89" fontSize="14.5" fontWeight="700">t₂</text>
              <text x={l34Math.cube3D.axisT3.x} y={l34Math.cube3D.axisT3.y} textAnchor="middle" fill="#1D4E89" fontSize="14.5" fontWeight="700">t₃</text>
            </g>

            {/* Bottom 3D Cube Explanation Card */}
            <rect x="644" y="724" width="522" height="122" rx="5" fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="662" y="750" fill="#2D6A4F" fontSize="12.5" fontWeight="700" letterSpacing="0.05em">
              WHY n = 4 CLICKS OVERCOUNTS BY 3! = 6
            </text>
            <text x="662" y="782" fill="#1A1917" fontSize="14.5" fontWeight="700">
              <tspan fill="#2D6A4F">1 green wedge</tspan> (t₁ &lt; t₂ &lt; t₃) has volume t³ / 3! = t³ / 6
            </text>
            <text x="662" y="808" fill="#5E5A52" fontSize="13.5" fontWeight="600">
              All 6 dots = the 6 shuffles of the SAME 3 clicks!
            </text>
            <text x="662" y="832" fill="#B07D2B" fontSize="13.5" fontWeight="700">
              Whole cube t³ = 6 wedges → Euler area = 6 × 1 = 3!
            </text>
          </g>

          {/* Column 3: Raindrop stopwatch + True Prob vs Euler Pulse + Factorial Landmarks */}
          <g data-id="gamma-area-panel">
            <rect x="1210" y="160" width="650" height="758" rx="6" fill="#FCFBF7" stroke="#B07D2B" strokeWidth="2.5" />

            <rect x="1234" y="226" width="602" height="106" rx="5" fill="#EFECE3" fillOpacity="0.6" stroke="#D8D2C5" strokeWidth="1.4" />
            <text x="1248" y="246" fill="#5E5A52" fontSize="12" fontWeight="700" letterSpacing="0.03em">
              STOPWATCH WAIT T UNTIL CLICK #{l34Math.kDrop} (AVG 1/s · RANDOM BURSTS &amp; GAPS)
            </text>
            {l34Math.rainTrials.map((tr, ri) => (
              <g key={`l34-rt-${ri}`}>
                <line x1={l34Math.pLeft} y1={tr.y + 14} x2={l34Math.pLeft + l34Math.pW} y2={tr.y + 14} stroke="#D8D2C5" strokeWidth="1.3" />
                {tr.drops.map((d, di) => (
                  <circle
                    key={`l34-rd-${ri}-${di}`}
                    cx={d.x}
                    cy={tr.y + 14}
                    r={d.isTarget ? 5.5 : 3}
                    fill={d.isTarget ? '#B07D2B' : d.isBefore ? '#1D4E89' : '#A9A296'}
                    fillOpacity={d.isTarget ? 1 : d.isBefore ? 0.72 : 0.45}
                    stroke={d.isTarget ? '#FCFBF7' : 'none'}
                    strokeWidth={d.isTarget ? 1.4 : 0}
                  />
                ))}
              </g>
            ))}

            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((tv) => {
              const gx = l34Math.pLeft + (tv / 10) * l34Math.pW;
              return (
                <g key={`l34-pg-${tv}`}>
                  <line x1={gx} y1={l34Math.pTop} x2={gx} y2={l34Math.pBase} stroke="#E4DFD4" strokeWidth={tv % 2 === 0 ? '1.3' : '0.9'} />
                  {tv % 2 === 0 && (
                    <text x={gx} y={l34Math.pBase + 22} textAnchor="middle" fill="#6B655D" fontSize="13.5" fontWeight="600">{tv}</text>
                  )}
                </g>
              );
            })}
            <text x={l34Math.pLeft} y={l34Math.pBase + 22} textAnchor="middle" fill="#6B655D" fontSize="13.5" fontWeight="600">0</text>
            {l34Math.yTicks.map((yt, yi) => (
              <g key={`l34-py-${yi}`}>
                <line x1={l34Math.pLeft} y1={yt.y} x2={l34Math.pLeft + l34Math.pW} y2={yt.y} stroke="#E4DFD4" strokeWidth="1.2" />
                <text x={l34Math.pLeft - 8} y={yt.y + 5} textAnchor="end" fill="#6B655D" fontSize="12.5" fontWeight="600">
                  {yt.val < 1 ? yt.val.toFixed(2) : yt.val.toFixed(0)}
                </text>
              </g>
            ))}

            <g clipPath="url(#l34-pulse-clip)">
              {l34Math.histBars.map((hb, hi) => (
                <rect
                  key={`l34-hb-${hi}`}
                  x={hb.x}
                  y={hb.y}
                  width={hb.w}
                  height={hb.h}
                  fill="#1D4E89"
                  fillOpacity="0.14"
                  stroke="#1D4E89"
                  strokeOpacity="0.24"
                  strokeWidth="0.9"
                />
              ))}
              <path d={l34Math.pulseFill} fill="#B07D2B" fillOpacity="0.18" />
              <path d={l34Math.probPath} fill="none" stroke="#2D6A4F" strokeWidth="2.8" strokeDasharray="6 4" />
            </g>

            <line x1={l34Math.pLeft} y1={l34Math.pBase} x2={l34Math.pLeft + l34Math.pW} y2={l34Math.pBase} stroke="#8C857B" strokeWidth="2" />
            <line x1={l34Math.pLeft} y1={l34Math.pTop} x2={l34Math.pLeft} y2={l34Math.pBase} stroke="#8C857B" strokeWidth="1.8" />

            <rect x="1518" y="358" width="312" height="56" rx="4" fill="#FCFBF7" fillOpacity="0.94" stroke="#D8D2C5" strokeWidth="1.3" />
            <text x="1530" y="378" fill="#2D6A4F" fontSize="12" fontWeight="700">
              --- True prob + 900 waits: Area = 1.00
            </text>
            <text x="1530" y="400" fill="#B07D2B" fontSize="12" fontWeight="700">
              — Brass Euler: ×{l34Math.gVal.toFixed(2)} → Area = {l34Math.gVal.toFixed(2)}
            </text>

            {l34Math.s > 1.05 && (
              <>
                <line
                  x1={l34Math.peakX}
                  y1={l34Math.pTop + 8}
                  x2={l34Math.peakX}
                  y2={l34Math.pBase}
                  stroke="#2D6A4F"
                  strokeOpacity="0.45"
                  strokeWidth="1.6"
                  strokeDasharray="4 4"
                />
                <text x={l34Math.peakX + 6} y={l34Math.pTop + 20} fill="#2D6A4F" fontSize="12.5" fontWeight="700">
                  peak {(l34Math.s - 1).toFixed(1)}
                </text>
              </>
            )}

            <line
              x1={l34Math.probePX}
              y1={l34Math.pTop}
              x2={l34Math.probePX}
              y2={l34Math.pBase}
              stroke="#B07D2B"
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
            <circle cx={l34Math.probePX} cy={l34Math.probePY} r="6.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2" />

            {/* Compact Factorial Landmark Strip */}
            <rect x="1234" y="724" width="602" height="122" rx="5" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="1250" y="748" fill="#5E5A52" fontSize="12.5" fontWeight="700" letterSpacing="0.05em">
              FACTORIAL AREA EXPLOSION — Γ(n) = (n − 1)!
            </text>
            {l34Math.landmarks.map((lm, idx) => {
              const tx = 1248 + idx * 116;
              const isActive = Math.abs(l34Math.s - lm.n) < 0.14;
              const barH = Math.max(6, (lm.val / 24) * 44);
              return (
                <g key={`l34-lm-${lm.n}`}>
                  <rect
                    x={tx}
                    y="758"
                    width="108"
                    height="76"
                    rx="4"
                    fill={isActive ? '#B07D2B' : '#FCFBF7'}
                    fillOpacity={isActive ? '0.16' : '1'}
                    stroke={isActive ? '#B07D2B' : '#D8D2C5'}
                    strokeWidth={isActive ? '2.2' : '1.3'}
                  />
                  <rect
                    x={tx + 8}
                    y={824 - barH}
                    width="12"
                    height={barH}
                    rx="2"
                    fill={isActive ? '#B07D2B' : '#1D4E89'}
                    fillOpacity={isActive ? '0.9' : '0.45'}
                  />
                  <text x={tx + 28} y="788" fill={isActive ? '#8C5E14' : '#1D4E89'} fontSize="13.5" fontWeight="700">
                    Γ({lm.n})={lm.val}
                  </text>
                  <text x={tx + 28} y="814" fill="#5E5A52" fontSize="12.5" fontWeight="600">
                    {lm.fact}
                  </text>
                </g>
              );
            })}
          </g>
        </>
      )}

      {levelNumber === 35 && (
        <>
          <defs>
            <clipPath id="l35-left-clip">
              <rect x={l35Math.pLeft - 2} y={l35Math.pTop} width={l35Math.pW + 6} height={l35Math.pBase - l35Math.pTop + 4} />
            </clipPath>
            <clipPath id="l35-stairs-clip">
              <rect x={l35Math.sLeft - 2} y={l35Math.sTop} width={l35Math.sW + 6} height={l35Math.sBase - l35Math.sTop + 4} />
            </clipPath>
          </defs>
          <g data-id="ibp-left-panel">
            <rect x="70" y="170" width="820" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            {[0, 2, 4, 6, 8, 10].map((tv) => {
              const gx = l35Math.pLeft + (tv / 10) * l35Math.pW;
              return (
                <g key={`l35-tx-${tv}`}>
                  <line x1={gx} y1={l35Math.pTop} x2={gx} y2={l35Math.pBase} stroke="#D8D2C5" strokeOpacity="0.6" strokeWidth="1.1" />
                  <text x={gx} y={l35Math.pBase + 22} textAnchor="middle" fill="#6B655D" fontSize="13.5" fontWeight="600">{tv}</text>
                </g>
              );
            })}
            <g clipPath="url(#l35-left-clip)">
              <path d={l35Math.fillScaled} fill="#1D4E89" fillOpacity="0.14" />
              <path d={l35Math.fillNext} fill="#B07D2B" fillOpacity="0.16" />
            </g>
            <line x1="120" y1={l35Math.pBase} x2="835" y2={l35Math.pBase} stroke="#8C857B" strokeWidth="2" />
            <line x1={l35Math.crossX} y1={l35Math.pTop + 8} x2={l35Math.crossX} y2={l35Math.pBase} stroke="#2D6A4F" strokeOpacity="0.55" strokeWidth="1.8" strokeDasharray="5 4" />
            <circle cx={l35Math.crossX} cy={l35Math.crossY} r="5.5" fill="#2D6A4F" stroke="#FCFBF7" strokeWidth="1.8" />
            <text x={l35Math.crossX + 8} y={l35Math.pTop + 22} fill="#2D6A4F" fontSize="13.5" fontWeight="700">
              curves cross at t = s = {l35Math.s.toFixed(2)}
            </text>
            <rect x="100" y="730" width="760" height="114" rx="5" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="122" y="758" fill="#5E5A52" fontSize="13.5" fontWeight="700" letterSpacing="0.06em">
              WHY BOTH AREAS ARE IDENTICAL (EXACT LOBE CANCELLATION)
            </text>
            <text x="122" y="794" fill="#1D4E89" fontSize="17" fontWeight="700">
              Left blue excess (+{l35Math.lobeArea.toFixed(3)}) +{' '}
              <tspan fill="#B07D2B">Right brass excess (−{l35Math.lobeArea.toFixed(3)})</tspan> ={' '}
              <tspan fill="#2D6A4F">0.000!</tspan>
            </text>
            <text x="122" y="824" fill="#5E5A52" fontSize="14" fontWeight="600">
              Boundary [−t^s e^(−t)]₀^∞ = 0 − 0 = 0 ⇒ ∫ t^s e^(−t) dt ≡ s · ∫ t^(s−1) e^(−t) dt
            </text>
          </g>
          <g data-id="ibp-stairs-panel">
            <rect x="940" y="170" width="910" height="740" rx="6" fill="#FCFBF7" stroke="#2D6A4F" strokeWidth="2.5" />
            {l35Math.sTicks.map((t) => (
              <g key={`l35-st-${t.v}`}>
                <line x1={t.x} y1={l35Math.sTop} x2={t.x} y2={l35Math.sBase} stroke="#E4DFD4" strokeWidth="1.2" />
                <text x={t.x} y={l35Math.sBase + 24} textAnchor="middle" fill="#6B655D" fontSize="14" fontWeight="600">s = {t.v}</text>
              </g>
            ))}
            <line x1="995" y1={l35Math.sBase} x2="1795" y2={l35Math.sBase} stroke="#8C857B" strokeWidth="2" />
            <g clipPath="url(#l35-stairs-clip)">
              <path d={l35Math.gammaCurvePath} fill="none" stroke="#1D4E89" strokeWidth="3.8" />
            </g>
            <circle cx={l35Math.p1.x} cy={l35Math.p1.y} r="7.5" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2" />
            <circle cx={l35Math.p2.x} cy={l35Math.p2.y} r="7.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2" />
            <text x={l35Math.p1.x - 10} y={l35Math.p1.y + 24} textAnchor="middle" fill="#1D4E89" fontSize="14.5" fontWeight="700">
              Γ({l35Math.s.toFixed(1)})={l35Math.gS.toFixed(2)}
            </text>
            <text x={Math.min(1760, l35Math.p2.x + 12)} y={Math.max(275, l35Math.p2.y - 12)} fill="#B07D2B" fontSize="14.5" fontWeight="700">
              Γ({(l35Math.s + 1).toFixed(1)})={l35Math.gS1.toFixed(2)}
            </text>
            <text x={l35Math.midX} y={l35Math.midY - 8} textAnchor="middle" fill="#2D6A4F" fontSize="15.5" fontWeight="700">
              × {l35Math.s.toFixed(2)}
            </text>
          </g>
        </>
      )}

      {levelNumber === 36 && (
        <>
          <defs>
            <clipPath id="l36-left-clip">
              <rect x={l36Math.lLeft - 2} y={l36Math.lTop} width={l36Math.lW + 6} height={l36Math.lBase - l36Math.lTop + 4} />
            </clipPath>
            <clipPath id="l36-right-clip">
              <rect x={l36Math.rLeft - 2} y={l36Math.rTop} width={l36Math.rW + 6} height={l36Math.rBase - l36Math.rTop + 4} />
            </clipPath>
          </defs>
          <g data-id="valley-sub-panel">
            <rect x="70" y="170" width="820" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            {[0, 1, 2, 3].map((u) => {
              const gx = l36Math.lLeft + (u / 3) * l36Math.lW;
              return (
                <g key={`l36-lx-${u}`}>
                  <line x1={gx} y1={l36Math.lTop} x2={gx} y2={l36Math.lBase} stroke="#D8D2C5" strokeOpacity="0.65" strokeWidth="1.2" />
                  <text x={gx} y={l36Math.lBase + 22} textAnchor="middle" fill="#6B655D" fontSize="14" fontWeight="600">{u}</text>
                </g>
              );
            })}
            <g clipPath="url(#l36-left-clip)">
              <path d={l36Math.bellFill} fill="#2D6A4F" fillOpacity="0.16" />
            </g>
            <line x1="120" y1={l36Math.lBase} x2="835" y2={l36Math.lBase} stroke="#8C857B" strokeWidth="2" />
            <text x={l36Math.lLeft + 18} y={l36Math.lTop + 20} fill="#1D4E89" fontSize="13.5" fontWeight="700">↑ 1/√t spike at t = 0</text>
            <rect x="100" y="730" width="760" height="114" rx="5" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="122" y="758" fill="#5E5A52" fontSize="13.5" fontWeight="700" letterSpacing="0.06em">
              HOW t = x² KILLS THE 1/√t SINGULARITY (JACOBIAN MAGIC)
            </text>
            <text x="122" y="794" fill="#2D6A4F" fontSize="17" fontWeight="700">
              t = x² ⇒ dt = 2x dx ⇒ (1/x)·e^(−x²)·(2x dx) = 2 e^(−x²) dx
            </text>
            <text x="122" y="824" fill="#5E5A52" fontSize="14" fontWeight="600">
              The 2x cancels 1/x cleanly — turning the blue spike into the smooth green bell of area √π!
            </text>
          </g>
          <g data-id="valley-curve-panel">
            <rect x="940" y="170" width="910" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            {l36Math.rTicks.map((t) => (
              <g key={`l36-rx-${t.v}`}>
                <line
                  x1={t.x}
                  y1={l36Math.rTop}
                  x2={t.x}
                  y2={l36Math.rBase}
                  stroke={t.v === 0 ? '#C0392B' : '#E4DFD4'}
                  strokeOpacity={t.v === 0 ? '0.45' : '1'}
                  strokeWidth={t.v === 0 ? '1.8' : '1.2'}
                  strokeDasharray={t.v === 0 ? '5 4' : undefined}
                />
                <text x={t.x} y={l36Math.rBase + 22} textAnchor="middle" fill={t.v === 0 ? '#C0392B' : '#6B655D'} fontSize="14" fontWeight="600">
                  {t.v === 0 ? '0 (pole)' : t.v}
                </text>
              </g>
            ))}
            <line x1="995" y1={l36Math.rBase} x2="1795" y2={l36Math.rBase} stroke="#8C857B" strokeWidth="2" />
            <g clipPath="url(#l36-right-clip)">
              <path d={l36Math.curvePath} fill="none" stroke="#1D4E89" strokeWidth="3.8" />
            </g>
            {l36Math.landmarks.map((m, i) => (
              <g key={`vl-${i}`}>
                <circle cx={m.x} cy={m.y} r="6.5" fill={m.color} stroke="#FCFBF7" strokeWidth="2" />
              </g>
            ))}
            <rect x="975" y="730" width="840" height="114" rx="5" fill="#EFECE3" fillOpacity="0.6" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="998" y="758" fill="#5E5A52" fontSize="13.5" fontWeight="700" letterSpacing="0.06em">
              HALF-INTEGER ANCHORS &amp; THE SMOOTH VALLEY
            </text>
            <text x="998" y="794" fill="#1D4E89" fontSize="17" fontWeight="700">
              Γ(½) = √π ≈ 1.7725 · <tspan fill="#B07D2B">(½)! = Γ(1.5) = ½√π ≈ 0.8862</tspan> · (3/2)! = ¾√π
            </text>
            <text x="998" y="824" fill="#5E5A52" fontSize="14" fontWeight="600">
              Because Γ(1) = Γ(2) = 1, the curve dips smoothly to a unique valley minimum 0.8856 at s ≈ 1.462.
            </text>
          </g>
          <g data-id="valley-probe">
            <circle cx={l36Math.probe.x} cy={l36Math.probe.y} r="9.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2.5" />
          </g>
        </>
      )}

      {levelNumber === 37 && (
        <>
          <defs>
            <clipPath id="l37-real-clip">
              <rect x="64" y="230" width="512" height="620" rx="4" />
            </clipPath>
            <clipPath id="l37-3d-clip">
              <rect x="614" y="226" width="592" height="632" rx="4" />
            </clipPath>
          </defs>
          <g data-id="walk-real-panel">
            <rect x="60" y="170" width="520" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="85" y1={l37Math.lMidY} x2="555" y2={l37Math.lMidY} stroke="#8C857B" strokeWidth="1.8" />
            {l37Math.poleXs.map((p) => (
              <line key={`wp-${p.p}`} x1={p.x} y1="236" x2={p.x} y2="835" stroke="#C0392B" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="6 4" />
            ))}
            {l37Math.sTicks.map((t) => (
              <g key={`l37-st-${t.v}`}>
                <line x1={t.x} y1={l37Math.lMidY - 5} x2={t.x} y2={l37Math.lMidY + 5} stroke={t.isPole ? '#C0392B' : '#6B655D'} strokeWidth="1.8" />
                <text x={t.x} y={l37Math.lMidY + 22} textAnchor="middle" fill={t.isPole ? '#C0392B' : '#5E5A52'} fontSize="13.5" fontWeight="700">
                  {t.v}
                </text>
              </g>
            ))}
          </g>
          <g
            data-id="walk-3d-poles"
            style={{ cursor: 'grab' }}
            onPointerDown={on3DPointerDown}
            onPointerMove={on3DPointerMove}
            onPointerUp={on3DPointerUp}
            onPointerCancel={on3DPointerUp}
          >
            <rect x="610" y="170" width="600" height="740" rx="6" fill="#FCFBF7" stroke="#C0392B" strokeOpacity="0.55" strokeWidth="2.5" />
            <g clipPath="url(#l37-3d-clip)">
              <path d={l37Math.surf3D.floorPath} fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
              {l37Math.surf3D.quads.map((q, i) => {
                const fill = q.isPole ? '#C0392B' : q.isLeft ? '#B07D2B' : '#1D4E89';
                return (
                  <path
                    key={`l37-q-${i}`}
                    d={q.d}
                    fill={fill}
                    fillOpacity={q.isPole ? 0.28 : 0.16}
                    stroke={fill}
                    strokeOpacity="0.38"
                    strokeWidth="1.05"
                  />
                );
              })}
              {l37Math.surf3D.poleTips.map((pt) => (
                <circle key={`l37-pt-${pt.p}`} cx={pt.pt.x} cy={pt.pt.y} r="6.5" fill="#C0392B" stroke="#FCFBF7" strokeWidth="2" />
              ))}
            </g>
          </g>
          <g data-id="walk-step-panel">
            <rect x="1240" y="170" width="620" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <rect x="1276" y="248" width="548" height="122" rx="4" fill="#EFECE3" stroke="#D8D2C5" strokeWidth="1.6" />
            <rect x="1276" y="392" width="548" height="156" rx="4" fill="#EFECE3" stroke="#B07D2B" strokeWidth="1.6" />
            {/* Shrinking Residue Table */}
            <rect x="1276" y="574" width="548" height="258" rx="4" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="1298" y="604" fill="#C0392B" fontSize="13.5" fontWeight="700" letterSpacing="0.06em">
              WHY THE 3D VOLCANOES SHRINK LEFTWARD (RESIDUES)
            </text>
            {[
              { p: 0, res: '+1', frac: '(−1)⁰ / 0! = +1.000', w: 220 },
              { p: -1, res: '−1', frac: '(−1)¹ / 1! = −1.000', w: 220 },
              { p: -2, res: '+½', frac: '(−1)² / 2! = +0.500', w: 110 },
              { p: -3, res: '−⅙', frac: '(−1)³ / 3! = −0.167', w: 38 },
            ].map((row, ri) => (
              <g key={`l37-res-${row.p}`}>
                <text x="1298" y={644 + ri * 46} fill="#1A1917" fontSize="15.5" fontWeight="700">s = {row.p}</text>
                <rect x="1376" y={628 + ri * 46} width={row.w} height="22" rx="3" fill="#C0392B" fillOpacity="0.22" stroke="#C0392B" strokeOpacity="0.6" strokeWidth="1.2" />
                <text x="1612" y={644 + ri * 46} fill="#5E5A52" fontSize="14.5" fontWeight="700">{row.frac}</text>
              </g>
            ))}
          </g>
        </>
      )}

      {levelNumber === 38 && (
        <>
          <defs>
            <clipPath id="l38-3d-clip">
              <rect x="614" y="226" width="592" height="632" rx="4" />
            </clipPath>
          </defs>
          <g data-id="beta-1d-panel">
            <rect x="60" y="170" width="520" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            {[0, 0.25, 0.5, 0.75, 1].map((xv) => {
              const gx = l38Math.lLeft + xv * l38Math.lW;
              return (
                <g key={`l38-x-${xv}`}>
                  <line x1={gx} y1="250" x2={gx} y2={l38Math.lBase} stroke="#D8D2C5" strokeOpacity="0.6" strokeWidth="1.1" />
                  <text x={gx} y={l38Math.lBase + 22} textAnchor="middle" fill="#6B655D" fontSize="13.5" fontWeight="600">{xv}</text>
                </g>
              );
            })}
            <line x1="95" y1={l38Math.lBase} x2="545" y2={l38Math.lBase} stroke="#8C857B" strokeWidth="2" />
            <path d={l38Math.fill1D} fill="#1D4E89" fillOpacity="0.18" />
            {l38Math.peakXFrac !== null && (
              <>
                <line
                  x1={l38Math.lLeft + l38Math.peakXFrac * l38Math.lW}
                  y1="265"
                  x2={l38Math.lLeft + l38Math.peakXFrac * l38Math.lW}
                  y2={l38Math.lBase}
                  stroke="#B07D2B"
                  strokeOpacity="0.65"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                />
                <text
                  x={l38Math.lLeft + l38Math.peakXFrac * l38Math.lW}
                  y="256"
                  textAnchor="middle"
                  fill="#B07D2B"
                  fontSize="13"
                  fontWeight="700"
                >
                  peak x = {l38Math.peakXFrac.toFixed(2)}
                </text>
              </>
            )}
          </g>
          <g
            data-id="beta-surface"
            style={{ cursor: 'grab' }}
            onPointerDown={on3DPointerDown}
            onPointerMove={on3DPointerMove}
            onPointerUp={on3DPointerUp}
            onPointerCancel={on3DPointerUp}
          >
            <rect x="610" y="170" width="600" height="740" rx="6" fill="#FCFBF7" stroke="#1D4E89" strokeOpacity="0.55" strokeWidth="2.5" />
            <g clipPath="url(#l38-3d-clip)">
              <path d={l38Math.surf3D.floorPath} fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
              <path d={l38Math.surf3D.sliceFloorPath} fill="none" stroke="#B07D2B" strokeWidth="2.2" strokeDasharray="5 4" />
              {l38Math.surf3D.quads.map((q, i) => (
                <path
                  key={`l38-q-${i}`}
                  d={q.d}
                  fill="#1D4E89"
                  fillOpacity={0.1 + q.avgH * 0.28}
                  stroke="#1D4E89"
                  strokeOpacity="0.34"
                  strokeWidth="1.05"
                />
              ))}
              <path d={l38Math.surf3D.slicePath} fill="none" stroke="#B07D2B" strokeWidth="4" />
            </g>
          </g>
          <g data-id="beta-ratio-panel">
            <rect x="1240" y="170" width="620" height="740" rx="6" fill="#FCFBF7" stroke="#2D6A4F" strokeWidth="2.5" />
            <rect x="1276" y="264" width="548" height="114" rx="4" fill="#EFECE3" stroke="#D8D2C5" strokeWidth="1.6" />
            <rect x="1276" y="404" width="548" height="134" rx="4" fill="#EFECE3" stroke="#2D6A4F" strokeWidth="1.8" />
            {/* Coordinate Substitution Card */}
            <rect x="1276" y="566" width="548" height="252" rx="4" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="1298" y="598" fill="#5E5A52" fontSize="13.5" fontWeight="700" letterSpacing="0.06em">
              WHY DIAGONAL SLICES FACTOR OUT Γ(a + b)
            </text>
            <text x="1298" y="636" fill="#1D4E89" fontSize="16" fontWeight="700">Substitute u = t·x,  v = t(1 − x)</text>
            <text x="1298" y="668" fill="#B07D2B" fontSize="16" fontWeight="700">Diagonal sum: u + v = t  ·  Jacobian: du dv = t dt dx</text>
            <text x="1298" y="704" fill="#2D6A4F" fontSize="16" fontWeight="700">Γ(a)·Γ(b) = [∫ t^(a+b−1) e^(−t) dt] · [∫ x^(a−1)(1−x)^(b−1) dx]</text>
            <text x="1298" y="742" fill="#5E5A52" fontSize="15" fontWeight="600">The 3D volume splits cleanly into Γ(a+b) × B(a, b)!</text>
            <text x="1298" y="786" fill="#8A5E18" fontSize="15" fontWeight="700">
              {Math.abs(l38Math.a - 0.5) < 0.08 && Math.abs(l38Math.b - 0.5) < 0.08
                ? '★ Special point: B(½, ½) = Γ(½)² / Γ(1) = π ≈ 3.1416!'
                : 'Tip: Set a = 0.50, b = 0.50 to see B(½, ½) = π!'}
            </text>
          </g>
        </>
      )}

      {levelNumber === 39 && (
        <>
          <defs>
            <clipPath id="l39-l-clip">
              <rect x="64" y="230" width="512" height="620" rx="4" />
            </clipPath>
            <clipPath id="l39-3d-clip">
              <rect x="614" y="226" width="592" height="632" rx="4" />
            </clipPath>
            <clipPath id="l39-r-clip">
              <rect x="1244" y="230" width="612" height="620" rx="4" />
            </clipPath>
          </defs>
          <g data-id="refl-poles-panel">
            <rect x="60" y="170" width="520" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="85" y1={l39Math.lMid} x2="555" y2={l39Math.lMid} stroke="#8C857B" strokeWidth="1.8" />
            {/* Forest Pine mirror axis at s = 1/2 */}
            <line x1={l39Math.mirrorX} y1="242" x2={l39Math.mirrorX} y2="835" stroke="#2D6A4F" strokeOpacity="0.65" strokeWidth="2" strokeDasharray="6 4" />
            <text x={l39Math.mirrorX + 6} y="258" fill="#2D6A4F" fontSize="13" fontWeight="700">mirror s = ½</text>
            {l39Math.lTicks.map((t) => (
              <g key={`l39-lt-${t.v}`}>
                <line x1={t.x} y1={l39Math.lMid - 4} x2={t.x} y2={l39Math.lMid + 4} stroke="#6B655D" strokeWidth="1.6" />
                <text x={t.x} y={l39Math.lMid + 20} textAnchor="middle" fill="#5E5A52" fontSize="13" fontWeight="700">{t.v}</text>
              </g>
            ))}
            <g clipPath="url(#l39-l-clip)">
              {l39Math.gBranches.map((d, i) => (
                <path key={`rg-${i}`} d={d} fill="none" stroke="#1D4E89" strokeWidth="3" />
              ))}
              {l39Math.mBranches.map((d, i) => (
                <path key={`rm-${i}`} d={d} fill="none" stroke="#B07D2B" strokeWidth="3" strokeDasharray="6 4" />
              ))}
              <circle cx={l39Math.probeLBlue.x} cy={l39Math.probeLBlue.y} r="6" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2" />
              <circle cx={l39Math.probeLBrass.x} cy={l39Math.probeLBrass.y} r="6" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2" />
            </g>
          </g>
          <g
            data-id="refl-3d-fence"
            style={{ cursor: 'grab' }}
            onPointerDown={on3DPointerDown}
            onPointerMove={on3DPointerMove}
            onPointerUp={on3DPointerUp}
            onPointerCancel={on3DPointerUp}
          >
            <rect x="610" y="170" width="600" height="740" rx="6" fill="#FCFBF7" stroke="#2D6A4F" strokeOpacity="0.65" strokeWidth="2.5" />
            <g clipPath="url(#l39-3d-clip)">
              <path d={l39Math.surf3D.floorPath} fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
              {l39Math.surf3D.quads.map((q, i) => (
                <path
                  key={`l39-q-${i}`}
                  d={q.d}
                  fill={q.isPole ? '#C0392B' : '#2D6A4F'}
                  fillOpacity={q.isPole ? 0.28 : 0.16}
                  stroke={q.isPole ? '#C0392B' : '#2D6A4F'}
                  strokeOpacity="0.38"
                  strokeWidth="1.05"
                />
              ))}
              {l39Math.surf3D.poleTips.map((pt) => (
                <circle key={`l39-pt-${pt.p}`} cx={pt.pt.x} cy={pt.pt.y} r="6.5" fill="#C0392B" stroke="#FCFBF7" strokeWidth="2" />
              ))}
            </g>
          </g>
          <g data-id="refl-sine-panel">
            <rect x="1240" y="170" width="620" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="1275" y1={l39Math.rMid} x2="1825" y2={l39Math.rMid} stroke="#8C857B" strokeWidth="1.8" />
            {/* Minimum positive arch floor y = pi */}
            <line x1="1275" y1={l39Math.piLineY} x2="1825" y2={l39Math.piLineY} stroke="#B07D2B" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="5 4" />
            <text x="1816" y={l39Math.piLineY - 7} textAnchor="end" fill="#B07D2B" fontSize="13" fontWeight="700">min = π ≈ 3.14</text>
            {l39Math.rTicks.map((t) => (
              <g key={`l39-rt-${t.v}`}>
                <line x1={t.x} y1={l39Math.rMid - 4} x2={t.x} y2={l39Math.rMid + 4} stroke="#C0392B" strokeWidth="1.6" />
                <text x={t.x} y={l39Math.rMid + 20} textAnchor="middle" fill="#C0392B" fontSize="13" fontWeight="700">{t.v}</text>
              </g>
            ))}
          </g>
        </>
      )}

      {levelNumber === 40 && (
        <>
          <g data-id="dup-fold-panel">
            <rect x="70" y="170" width="820" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="125" y1={l40Math.lBase} x2="835" y2={l40Math.lBase} stroke="#8C857B" strokeWidth="2" />
            <path d={l40Math.leftFill} fill="#1D4E89" fillOpacity="0.18" />
            <path d={l40Math.rightFill} fill="#B07D2B" fillOpacity="0.18" />
            <line x1={l40Math.midX} y1="250" x2={l40Math.midX} y2={l40Math.lBase} stroke="#2D6A4F" strokeWidth="2.6" strokeDasharray="6 4" />
            {/* Curved green fold arrow right -> left */}
            <path
              d={`M ${l40Math.midX + 125} 320 Q ${l40Math.midX} 262 ${l40Math.midX - 115} 320`}
              fill="none"
              stroke="#2D6A4F"
              strokeWidth="2.8"
              markerEnd="url(#arrow-pine)"
            />
            <text x={l40Math.midX} y="276" textAnchor="middle" fill="#2D6A4F" fontSize="14" fontWeight="700">
              fold symmetric right half onto left
            </text>
            <text x={l40Math.lLeft} y={l40Math.lBase + 24} textAnchor="middle" fill="#6B655D" fontSize="14" fontWeight="700">u = 0</text>
            <text x={l40Math.midX} y={l40Math.lBase + 24} textAnchor="middle" fill="#2D6A4F" fontSize="14" fontWeight="700">u = ½ (fold)</text>
            <text x={l40Math.lLeft + l40Math.lW} y={l40Math.lBase + 24} textAnchor="middle" fill="#6B655D" fontSize="14" fontWeight="700">u = 1</text>
          </g>
          <g data-id="dup-lock-panel">
            <rect x="940" y="170" width="910" height="740" rx="6" fill="#FCFBF7" stroke="#2D6A4F" strokeWidth="2.5" />
            {/* Riemann Functional Equation Bridge Card */}
            <rect x="980" y="246" width="830" height="162" rx="5" fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
            <text x="1004" y="276" fill="#2D6A4F" fontSize="13.5" fontWeight="700" letterSpacing="0.06em">
              WORLD 4 PAYOFF — THE EXACT BRIDGE TO RIEMANN&apos;S ζ(s) = ζ(1−s) MIRROR
            </text>
            <text x="1004" y="312" fill="#1D4E89" fontSize="16.5" fontWeight="700">
              1. Reflection (L39):  Γ(s/2)·Γ(1 − s/2) = π / sin(πs/2)
            </text>
            <text x="1004" y="344" fill="#B07D2B" fontSize="16.5" fontWeight="700">
              2. Duplication (L40): Γ(s/2)·Γ((s+1)/2) = 2^(1−s)·√π·Γ(s)
            </text>
            <text x="1004" y="382" fill="#2D6A4F" fontSize="16.5" fontWeight="700">
              Combine both ⇒ ζ(s) = 2^s π^(s−1) sin(πs/2) Γ(1−s) ζ(1−s)  (World 5!)
            </text>
            <line x1="1010" y1="680" x2="1780" y2="680" stroke="#8C857B" strokeWidth="2" />
          </g>
          <g data-id="dup-parity-bars">
            <rect x="1140" y={680 - l40Math.barH} width="190" height={l40Math.barH} rx="3" fill="#1D4E89" fillOpacity="0.78" stroke="#1D4E89" strokeWidth="2" />
            <rect x="1460" y={680 - l40Math.barH} width="190" height={l40Math.barH} rx="3" fill="#B07D2B" fillOpacity="0.78" stroke="#8A5E18" strokeWidth="2" />
          </g>
        </>
      )}
    </>
  );

  const flows = (
    <>
      {levelNumber === 31 && (
        <g data-id="galton-path">
          <path id="galton-path" d={l31Math.samplePath} fill="none" stroke="#B07D2B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {levelNumber === 32 && (
        <g data-id="bell-curve">
          <path id="bell-curve" d={l32Math.bellPath} fill="none" stroke="#B07D2B" strokeWidth="4.5" />
        </g>
      )}
      {levelNumber === 33 && (
        <g data-id="polar-shell-curve">
          <path id="polar-shell-curve" d={l33Math.shellPath} fill="none" stroke="#2D6A4F" strokeWidth="4" />
        </g>
      )}
      {levelNumber === 34 && (
        <>
          <g data-id="wait-growth" clipPath="url(#l34-factors-clip)">
            <path id="wait-growth" d={l34Math.growthPath} fill="none" stroke="#1D4E89" strokeWidth="3.8" />
          </g>
          <g data-id="wait-decay" clipPath="url(#l34-factors-clip)">
            <path id="wait-decay" d={l34Math.decayPath} fill="none" stroke="#C0392B" strokeWidth="3.8" />
          </g>
          <g data-id="gamma-integrand" clipPath="url(#l34-pulse-clip)">
            <path id="gamma-integrand" d={l34Math.pulsePath} fill="none" stroke="#B07D2B" strokeWidth="4.2" />
          </g>
        </>
      )}
      {levelNumber === 35 && (
        <>
          <g data-id="ibp-pulses" clipPath="url(#l35-left-clip)">
            <path id="ibp-pulses" d={l35Math.nextPath} fill="none" stroke="#B07D2B" strokeWidth="4" />
            <path d={l35Math.scaledPath} fill="none" stroke="#1D4E89" strokeWidth="3.6" strokeDasharray="6 4" />
          </g>
          <g data-id="ibp-step-arc">
            <path id="ibp-step-arc" d={l35Math.arcD} fill="none" stroke="#2D6A4F" strokeWidth="4" markerEnd="url(#arrow-pine)" />
          </g>
        </>
      )}
      {levelNumber === 36 && (
        <g data-id="valley-bridge" clipPath="url(#l36-left-clip)">
          <path id="valley-bridge" d={l36Math.spikePath} fill="none" stroke="#1D4E89" strokeWidth="3.6" strokeDasharray="6 4" />
          <path d={l36Math.bellPath} fill="none" stroke="#2D6A4F" strokeWidth="4" />
        </g>
      )}
      {levelNumber === 37 && (
        <g data-id="walk-real-curve" clipPath="url(#l37-real-clip)">
          {l37Math.branches.map((d, i) => (
            <path key={`wrc-${i}`} id={i === 4 ? 'walk-real-curve' : undefined} d={d} fill="none" stroke={i === 4 ? '#1D4E89' : '#B07D2B'} strokeWidth="3.5" />
          ))}
          {l37Math.probe2D && (
            <circle cx={l37Math.probe2D.x} cy={l37Math.probe2D.y} r="8" fill="#C0392B" stroke="#FCFBF7" strokeWidth="2.2" />
          )}
        </g>
      )}
      {levelNumber === 38 && (
        <g data-id="beta-1d-curve">
          <path id="beta-1d-curve" d={l38Math.curve1DPath} fill="none" stroke="#1D4E89" strokeWidth="4" />
        </g>
      )}
      {levelNumber === 39 && (
        <g data-id="refl-sine-curve" clipPath="url(#l39-r-clip)">
          {l39Math.sineBranches.map((d, i) => (
            <path key={`rsc-${i}`} id={i === 2 ? 'refl-sine-curve' : undefined} d={d} fill="none" stroke="#2D6A4F" strokeWidth="3.8" />
          ))}
          <circle cx={l39Math.probeR.x} cy={l39Math.probeR.y} r="8.5" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2.5" />
        </g>
      )}
      {levelNumber === 40 && (
        <g data-id="dup-fold-curve">
          <path id="dup-fold-curve" d={l40Math.fullArchPath} fill="none" stroke="#1D4E89" strokeWidth="4" />
        </g>
      )}
    </>
  );

  const annotations = (
    <>
      {levelNumber === 31 && (
        <>
          <text data-owner="galton-panel" x="100" y="216" fill="#5E5A52" fontSize="20" fontWeight="700">1 · GALTON PEGBOARD (n = {l31Math.n} ROWS)</text>
          <text data-owner="galton-path" x="100" y="878" fill="#B07D2B" fontSize="18" fontWeight="700">Paths to bin k = {l31Math.k}: C({l31Math.n},{l31Math.k}) = {l31Math.activeCount} / {l31Math.total}</text>
          <text data-owner="pascal-bars" x="975" y="216" fill="#5E5A52" fontSize="20" fontWeight="700">2 · BINOMIAL DISTRIBUTION C(n,k) / 2ⁿ</text>
          <text data-owner="pascal-active" x="975" y="878" fill="#1D4E89" fontSize="18" fontWeight="700">P(X = {l31Math.k}) = {(l31Math.activeProb * 100).toFixed(2)}% · n! = {Math.round(realGamma(l31Math.n + 1)).toLocaleString()}</text>
        </>
      )}

      {levelNumber === 32 && (
        <>
          <text data-owner="bell-stage" x="125" y="216" fill="#5E5A52" fontSize="20" fontWeight="700">STANDARDIZED PASCAL BARS (n = {l32Math.n}) vs. e^(-x²) / √π</text>
          <text data-owner="bell-curve" x="125" y="878" fill="#B07D2B" fontSize="18" fontWeight="700">Brass curve = (1/√π) e^(-x²) · Total Area = 1.000</text>
          <text data-owner="bell-error-panel" x="1310" y="216" fill="#5E5A52" fontSize="20" fontWeight="700">CONVERGENCE GAUGE</text>
          <text data-owner="bell-error-panel" x="1310" y="438" fill="#2D6A4F" fontSize="19" fontWeight="700">Max Bar Error = {l32Math.maxErr.toFixed(4)} (→ 0)</text>
          <text data-owner="bell-error-panel" x="1310" y="534" fill="#5E5A52" fontSize="15.5" fontWeight="600">Error shrinks like O(1/n) as bars</text>
          <text data-owner="bell-error-panel" x="1310" y="560" fill="#5E5A52" fontSize="15.5" fontWeight="600">melt into the continuous Gaussian bell.</text>
        </>
      )}

      {levelNumber === 33 && (
        <>
          <text data-owner="polar-slice-panel" x="84" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">1 · 1D SLICE e^(-x²) (AREA = I)</text>
          <text data-owner="polar-slice-panel" x="84" y="882" fill="#1D4E89" fontSize="17" fontWeight="700">√V(R) = {l33Math.sqrtVol.toFixed(4)} → √π ≈ 1.7725</text>

          <text data-owner="polar-dome" x="634" y="214" fill="#1D4E89" fontSize="18.5" fontWeight="700">2 · 3D GAUSSIAN DOME e^(-r²)</text>
          {renderPresetPills(1196, 194, 'polar-dome')}
          <text data-owner="polar-dome" x="634" y="882" fill="#5E5A52" fontSize="13.5" fontWeight="700">Drag to orbit · Brass ring = cylindrical shell at R = {l33Math.R.toFixed(2)}</text>

          <text data-owner="polar-shell-panel" x="1264" y="214" fill="#2D6A4F" fontSize="18.5" fontWeight="700">3 · POLAR SHELLS 2πr·e^(-r²)</text>
          <text data-owner="polar-shell-curve" x="1264" y="882" fill="#2D6A4F" fontSize="17" fontWeight="700">Volume V(R) = {l33Math.volume.toFixed(4)} → π ≈ 3.1416</text>
        </>
      )}

      {levelNumber === 34 && (
        <>
          <text data-owner="wait-factors-panel" x="82" y="208" fill="#5E5A52" fontSize="18" fontWeight="700">
            1 · {l34Math.regime === 'spike' ? 'SPIKE' : 'GROWTH'} t^(s−1) vs. e^(−t)
          </text>
          <text data-owner="wait-growth" x="82" y="886" fill="#1D4E89" fontSize="15" fontWeight="700">
            Blue = t^({(l34Math.s - 1).toFixed(2)}) · Red = e^(−t) · Scrub time t
          </text>

          <text data-owner="wait-cube-3d" x="644" y="208" fill="#2D6A4F" fontSize="17" fontWeight="700">
            2 · 3D CUBE [0,t]³ = 3! = 6 WEDGES
          </text>
          {renderPresetPills(1176, 188, 'wait-cube-3d')}
          <text data-owner="wait-cube-3d" x="644" y="886" fill="#5E5A52" fontSize="14" fontWeight="700">
            Drag to orbit · 6 dots = 6 shuffles of 1 event
          </text>

          <text data-owner="gamma-area-panel" x="1234" y="208" fill="#B07D2B" fontSize="18" fontWeight="700">
            3 · EULER INTEGRAL Γ({l34Math.s.toFixed(2)}) = {l34Math.gVal.toFixed(4)}
          </text>
          <text data-owner="gamma-integrand" x="1234" y="886" fill="#B07D2B" fontSize="14.5" fontWeight="700">
            Green dashed = true prob (Area 1) · Brass = ×Γ(s) taller
          </text>
        </>
      )}

      {levelNumber === 35 && (
        <>
          <text data-owner="ibp-left-panel" x="100" y="216" fill="#5E5A52" fontSize="19.5" fontWeight="700">1 · EQUAL AREAS: t^s e^(−t) vs. s·t^(s−1) e^(−t)</text>
          <text data-owner="ibp-pulses" x="100" y="878" fill="#B07D2B" fontSize="17.5" fontWeight="700">Brass Γ({(l35Math.s + 1).toFixed(2)}) = {l35Math.gS1.toFixed(4)} = {l35Math.s.toFixed(2)} × {l35Math.gS.toFixed(4)}</text>
          <text data-owner="ibp-stairs-panel" x="975" y="216" fill="#2D6A4F" fontSize="19.5" fontWeight="700">2 · GAMMA STAIRCASE (× s PER STEP)</text>
          <text data-owner="ibp-step-arc" x="975" y="878" fill="#2D6A4F" fontSize="18" fontWeight="700">Γ(s+1) / Γ(s) = {(l35Math.gS1 / l35Math.gS).toFixed(4)} = exact s!</text>
        </>
      )}

      {levelNumber === 36 && (
        <>
          <text data-owner="valley-sub-panel" x="100" y="216" fill="#5E5A52" fontSize="19.5" fontWeight="700">1 · SUBSTITUTION t = x² AT s = ½</text>
          <text data-owner="valley-bridge" x="100" y="878" fill="#2D6A4F" fontSize="17.5" fontWeight="700">Blue spike t^(−½)e^(−t) = Green bell 2e^(−x²) → √π</text>
          <text data-owner="valley-curve-panel" x="975" y="216" fill="#1D4E89" fontSize="19.5" fontWeight="700">2 · THE GAMMA VALLEY ON (0, 4.2]</text>
          {l36Math.landmarks.map((m, i) => (
            <text key={`vlt-${i}`} data-owner="valley-curve-panel" x={m.x + m.dx} y={m.y + m.dy} fill={m.color} fontSize="13.5" fontWeight="700">{m.label}</text>
          ))}
          <text data-owner="valley-probe" x="975" y="878" fill="#B07D2B" fontSize="18" fontWeight="700">Probe: Γ({l36Math.s.toFixed(2)}) = {l36Math.gVal.toFixed(4)} (Min ≈ 0.8856 at 1.462)</text>
        </>
      )}

      {levelNumber === 37 && (
        <>
          <text data-owner="walk-real-panel" x="84" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">1 · REAL Γ(s) (POLES AT 0, −1, −2, −3)</text>
          <text data-owner="walk-real-curve" x="84" y="882" fill="#B07D2B" fontSize="16.5" fontWeight="700">Γ({l37Math.s.toFixed(2)}) = {Number.isFinite(l37Math.gVal) ? l37Math.gVal.toFixed(3) : '±∞ (POLE!)'}</text>

          <text data-owner="walk-3d-poles" x="634" y="214" fill="#C0392B" fontSize="18.5" fontWeight="700">2 · 3D |Γ(s)| VOLCANIC POLE FENCE</text>
          {renderPresetPills(1196, 194, 'walk-3d-poles')}
          <text data-owner="walk-3d-poles" x="634" y="882" fill="#5E5A52" fontSize="13.5" fontWeight="700">Drag to orbit · Red chimneys at 0, −1, −2, −3 · Zero zeros!</text>

          <text data-owner="walk-step-panel" x="1264" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">3 · BACKWARD CONTINUATION LEDGER</text>
          <text data-owner="walk-step-panel" x="1298" y="294" fill="#1D4E89" fontSize="17.5" fontWeight="700">Target s = {l37Math.s.toFixed(2)} ({l37Math.stepsNeeded} backward {l37Math.stepsNeeded === 1 ? 'step' : 'steps'})</text>
          <text data-owner="walk-step-panel" x="1298" y="336" fill="#2D6A4F" fontSize="16.5" fontWeight="700">Safe seed: Γ({l37Math.shiftedS.toFixed(2)}) = {l37Math.shiftedG.toFixed(4)}</text>
          <text data-owner="walk-step-panel" x="1298" y="432" fill="#B07D2B" fontSize="16.5" fontWeight="700">Divisor factors:</text>
          <text data-owner="walk-step-panel" x="1298" y="468" fill="#1A1917" fontSize="15.5" fontWeight="700">
            {l37Math.factors.length === 0
              ? 'None (already in Re(s) > 0)'
              : l37Math.factors.map((f) => `(${f.toFixed(2)})`).join(' × ')}
          </text>
          <text data-owner="walk-step-panel" x="1298" y="514" fill="#C0392B" fontSize="16.5" fontWeight="700">
            Result: {l37Math.shiftedG.toFixed(3)} ÷ {l37Math.divisorProd.toFixed(3)} = {Number.isFinite(l37Math.gVal) ? l37Math.gVal.toFixed(3) : '±∞'}
          </text>
          <text data-owner="walk-step-panel" x="1264" y="882" fill="#C0392B" fontSize="17" fontWeight="700">Residue at s = −n equals (−1)ⁿ / n!</text>
        </>
      )}

      {levelNumber === 38 && (
        <>
          <text data-owner="beta-1d-panel" x="84" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">1 · 1D BETA ARCH x^(a−1)(1−x)^(b−1)</text>
          <text data-owner="beta-1d-curve" x="84" y="882" fill="#1D4E89" fontSize="17" fontWeight="700">Area B({l38Math.a.toFixed(2)}, {l38Math.b.toFixed(2)}) = {l38Math.betaVal.toFixed(4)}</text>

          <text data-owner="beta-surface" x="634" y="214" fill="#1D4E89" fontSize="18.5" fontWeight="700">2 · 3D PRODUCT Γ(a)·Γ(b)</text>
          {renderPresetPills(1196, 194, 'beta-surface')}
          <text data-owner="beta-surface" x="634" y="882" fill="#5E5A52" fontSize="13.5" fontWeight="700">Drag to orbit · Brass diagonal slice factors out Γ(a+b)</text>

          <text data-owner="beta-ratio-panel" x="1264" y="214" fill="#2D6A4F" fontSize="18.5" fontWeight="700">3 · EXACT BETA–GAMMA PARITY</text>
          <text data-owner="beta-ratio-panel" x="1298" y="308" fill="#1D4E89" fontSize="17.5" fontWeight="700">Γ({l38Math.a.toFixed(2)}) = {l38Math.gA.toFixed(4)} · Γ({l38Math.b.toFixed(2)}) = {l38Math.gB.toFixed(4)}</text>
          <text data-owner="beta-ratio-panel" x="1298" y="348" fill="#B07D2B" fontSize="17.5" fontWeight="700">Γ(a+b) = Γ({(l38Math.a + l38Math.b).toFixed(2)}) = {l38Math.gAB.toFixed(4)}</text>
          <text data-owner="beta-ratio-panel" x="1298" y="458" fill="#2D6A4F" fontSize="19.5" fontWeight="700">Γ(a)·Γ(b) / Γ(a+b) = {l38Math.betaVal.toFixed(5)}</text>
          <text data-owner="beta-ratio-panel" x="1298" y="502" fill="#5E5A52" fontSize="15.5" fontWeight="700">Exact match to 1D integral B(a, b)!</text>
          <text data-owner="beta-ratio-panel" x="1264" y="882" fill="#2D6A4F" fontSize="17" fontWeight="700">Try a = 0.50, b = 0.50 → B(½, ½) = π!</text>
        </>
      )}

      {levelNumber === 39 && (
        <>
          <text data-owner="refl-poles-panel" x="84" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">1 · Γ(s) BLUE vs. Γ(1−s) BRASS</text>
          <text data-owner="refl-poles-panel" x="84" y="882" fill="#1D4E89" fontSize="16.5" fontWeight="700">Γ({l39Math.s.toFixed(2)})={l39Math.gS.toFixed(2)} · Γ({(1 - l39Math.s).toFixed(2)})={l39Math.g1mS.toFixed(2)}</text>

          <text data-owner="refl-3d-fence" x="634" y="214" fill="#2D6A4F" fontSize="18.5" fontWeight="700">2 · 3D |π / sin(πs)| POLE FENCE</text>
          {renderPresetPills(1196, 194, 'refl-3d-fence')}
          <text data-owner="refl-3d-fence" x="634" y="882" fill="#5E5A52" fontSize="13.5" fontWeight="700">Drag to orbit · Poles at EVERY integer Z = …,−1,0,1,…</text>

          <text data-owner="refl-sine-panel" x="1264" y="214" fill="#2D6A4F" fontSize="18.5" fontWeight="700">3 · PRODUCT = π / sin(πs)</text>
          <text data-owner="refl-sine-curve" x="1264" y="882" fill="#2D6A4F" fontSize="17" fontWeight="700">Γ(s)Γ(1−s) = {l39Math.prod.toFixed(4)} = π/sin(πs) = {l39Math.piOverSin.toFixed(4)}</text>
        </>
      )}

      {levelNumber === 40 && (
        <>
          <text data-owner="dup-fold-panel" x="100" y="216" fill="#5E5A52" fontSize="19.5" fontWeight="700">1 · SYMMETRIC FOLD OF [u(1−u)]^(s−1) AT u = ½</text>
          <text data-owner="dup-fold-curve" x="100" y="878" fill="#1D4E89" fontSize="17.5" fontWeight="700">Folding at u = ½ pulls out 2^(1−2s) · B(s, ½)</text>

          <text data-owner="dup-lock-panel" x="975" y="216" fill="#2D6A4F" fontSize="19.5" fontWeight="700">2 · LEGENDRE DUPLICATION PARITY (s = {l40Math.s.toFixed(2)})</text>
          <text data-owner="dup-parity-bars" x="1235" y="722" textAnchor="middle" fill="#1D4E89" fontSize="16.5" fontWeight="700">Γ(s/2)·Γ((s+1)/2)</text>
          <text data-owner="dup-parity-bars" x="1235" y="750" textAnchor="middle" fill="#1D4E89" fontSize="18" fontWeight="700">{l40Math.lhs.toFixed(6)}</text>
          <text data-owner="dup-parity-bars" x="1555" y="722" textAnchor="middle" fill="#B07D2B" fontSize="16.5" fontWeight="700">2^(1−s)·√π·Γ(s)</text>
          <text data-owner="dup-parity-bars" x="1555" y="750" textAnchor="middle" fill="#B07D2B" fontSize="18" fontWeight="700">{l40Math.rhs.toFixed(6)}</text>
          <text data-owner="dup-lock-panel" x="975" y="878" fill="#2D6A4F" fontSize="18" fontWeight="700">Relative Error = {l40Math.relErr.toExponential(1)} · World 4 Complete!</text>
        </>
      )}
    </>
  );

  return (
    <ObservatoryStage
      engineId="E4"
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
