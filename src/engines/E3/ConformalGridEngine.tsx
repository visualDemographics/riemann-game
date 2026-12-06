import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { c, mul } from '../../math/complex.ts';
import { zeta } from '../../math/zeta.ts';
import { ObservatoryStage } from '../ObservatoryStage.tsx';
import type { EngineStageProps } from '../types.ts';

type SaddlePreset = '3d' | 'top' | 'side';

const SADDLE_PRESETS: Record<SaddlePreset, { yaw: number; pitch: number; label: string }> = {
  '3d': { yaw: 26, pitch: 32, label: '3D' },
  top: { yaw: 0, pitch: 88, label: 'Top' },
  side: { yaw: 34, pitch: 14, label: 'Side' },
};

function project3D(
  x: number,
  y: number,
  z: number,
  yawDeg: number,
  pitchDeg: number,
  cx: number,
  cy: number,
  scaleXY: number,
  scaleZ: number,
) {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  const cyaw = Math.cos(yaw);
  const syaw = Math.sin(yaw);
  const cpitch = Math.cos(pitch);
  const spitch = Math.sin(pitch);
  const xr = x * cyaw - y * syaw;
  const yr = x * syaw + y * cyaw;
  return {
    x: cx + xr * scaleXY,
    y: cy - yr * spitch * scaleXY - z * cpitch * scaleZ,
    depth: -yr * cpitch + z * spitch,
  };
}

const HUD_TEXT: Record<number, { header: string; badge: string; footer: string }> = {
  21: {
    header: 'LEVEL 21 // GRIDS INTO FABRICS (w = z²)',
    badge: 'WORLD 3 · ENGINE E3 · CONFORMAL MAP',
    footer: 'Interactive Mode: Scrub warp r (0 → 1), cell x₀, and shear ghost s to compare conformal vs. sheared warps.',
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
  onOpenDeepDive,
}: EngineStageProps) {
  const hud = HUD_TEXT[levelNumber] ?? HUD_TEXT[21];

  // Shared 3D Saddle Orbit Camera (L21 & L22): drag-to-orbit + one-shot intro glide + 3 presets
  const [saddleCam, setSaddleCam] = useState<{ yaw: number; pitch: number }>({
    yaw: SADDLE_PRESETS['3d'].yaw,
    pitch: SADDLE_PRESETS['3d'].pitch,
  });
  const [activePreset, setActivePreset] = useState<SaddlePreset | 'custom'>('3d');
  const [l30View, setL30View] = useState<'2d' | '3d'>('2d');
  const saddleCamRef = useRef(saddleCam);
  saddleCamRef.current = saddleCam;
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const camRafRef = useRef<number | null>(null);

  const stopCamTween = useCallback(() => {
    if (camRafRef.current !== null) {
      cancelAnimationFrame(camRafRef.current);
      camRafRef.current = null;
    }
  }, []);

  const tweenSaddleCam = useCallback(
    (
      from: { yaw: number; pitch: number },
      to: { yaw: number; pitch: number },
      preset: SaddlePreset | 'custom',
      durationMs = 680,
    ) => {
      stopCamTween();
      setActivePreset(preset);
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced || durationMs <= 0) {
        setSaddleCam(to);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const raw = Math.min(1, (now - start) / durationMs);
        const ease = 1 - (1 - raw) ** 3;
        setSaddleCam({
          yaw: from.yaw + (to.yaw - from.yaw) * ease,
          pitch: from.pitch + (to.pitch - from.pitch) * ease,
        });
        if (raw < 1) {
          camRafRef.current = requestAnimationFrame(tick);
        } else {
          camRafRef.current = null;
        }
      };
      camRafRef.current = requestAnimationFrame(tick);
    },
    [stopCamTween],
  );

  // One-shot gentle intro glide (Top-Down -> 3D) when entering L21 Step 3, L22 Step 1, or L26–L29 Step 1
  useEffect(() => {
    if (
      (levelNumber === 21 && stepIndex === 2) ||
      (levelNumber === 22 && stepIndex === 0) ||
      (levelNumber >= 26 && levelNumber <= 29 && stepIndex === 0)
    ) {
      tweenSaddleCam({ yaw: 0, pitch: 82 }, SADDLE_PRESETS['3d'], '3d', 1050);
    }
    return () => {
      stopCamTween();
    };
  }, [levelNumber, stepIndex, tweenSaddleCam, stopCamTween]);

  const handleSaddlePointerDown = useCallback(
    (e: ReactPointerEvent<SVGGElement>) => {
      stopCamTween();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        x: e.clientX,
        y: e.clientY,
        yaw: saddleCamRef.current.yaw,
        pitch: saddleCamRef.current.pitch,
      };
    },
    [stopCamTween],
  );

  const handleSaddlePointerMove = useCallback((e: ReactPointerEvent<SVGGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    const nextYaw = dragRef.current.yaw + dx * 0.45;
    const nextPitch = Math.max(8, Math.min(88, dragRef.current.pitch + dy * 0.38));
    setActivePreset('custom');
    setSaddleCam({ yaw: nextYaw, pitch: nextPitch });
  }, []);

  const handleSaddlePointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  const renderPresetPills = (rightX: number, topY: number, ownerId: string) => {
    const order: SaddlePreset[] = ['3d', 'top', 'side'];
    const pillW = 46;
    const gap = 6;
    const totalW = order.length * pillW + (order.length - 1) * gap;
    const startX = rightX - totalW;
    return (
      <g data-owner={ownerId}>
        {order.map((key, idx) => {
          const px = startX + idx * (pillW + gap);
          const isAct = activePreset === key;
          return (
            <g
              key={`pill-${ownerId}-${key}`}
              style={{ cursor: 'pointer' }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => tweenSaddleCam(saddleCamRef.current, SADDLE_PRESETS[key], key, 620)}
            >
              <rect
                x={px}
                y={topY}
                width={pillW}
                height={24}
                rx={4}
                fill={isAct ? '#1D4E89' : '#EFECE3'}
                stroke={isAct ? '#1D4E89' : '#C8C1B2'}
                strokeWidth="1.2"
              />
              <text
                x={px + pillW / 2}
                y={topY + 16}
                textAnchor="middle"
                fill={isAct ? '#FCFBF7' : '#5E5A52'}
                fontSize="12"
                fontWeight="700"
              >
                {SADDLE_PRESETS[key].label}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  // L21: Conformal morph w = (1-r)*z + r*z^2 + landmarks + tangent 90° corner + non-conformal shear ghost
  const l21Math = useMemo(() => {
    const warp = Math.max(0, Math.min(1, params.r));
    const cellX = Math.max(-1.0, Math.min(1.0, params.k));
    const shearContrast = Math.max(0, Math.min(0.85, params.p));
    const cellY = 0.25;
    const cellS = 0.4;
    const zcx = 310;
    const zcy = 540;
    const zScale = 148;
    const wcx = 930;
    const wcy = 540;
    const wScale = 86;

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

    const traceCellLoop = (shearAmt: number) => {
      const pts: Array<{ x: number; y: number }> = [];
      const seg = 16;
      const mapPt = (lx: number, ly: number) => {
        const sx = lx + shearAmt * (ly - cellY);
        const w = morph(sx, ly);
        return { x: wcx + w.re * wScale, y: wcy - w.im * wScale };
      };
      for (let i = 0; i <= seg; i++) pts.push(mapPt(cellX + (i / seg) * cellS, cellY));
      for (let i = 0; i <= seg; i++) pts.push(mapPt(cellX + cellS, cellY + (i / seg) * cellS));
      for (let i = 0; i <= seg; i++) pts.push(mapPt(cellX + cellS - (i / seg) * cellS, cellY + cellS));
      for (let i = 0; i <= seg; i++) pts.push(mapPt(cellX, cellY + cellS - (i / seg) * cellS));
      return pointsToPath(pts, true);
    };

    const wCellPath = traceCellLoop(0);
    const shearCellPath = traceCellLoop(shearContrast);

    // Explicit 90° tangent corner frame at w(cellX, cellY)
    const zCorner = c(cellX, cellY);
    const wCorner = morph(cellX, cellY);
    const fPrime = c(1 - warp + 2 * warp * zCorner.re, 2 * warp * zCorner.im);
    const vh = fPrime;
    const vv = mul(fPrime, c(0, 1));
    const vhLen = Math.hypot(vh.re, vh.im) || 1;
    const vvLen = Math.hypot(vv.re, vv.im) || 1;
    const uh = { x: vh.re / vhLen, y: -vh.im / vhLen };
    const uv = { x: vv.re / vvLen, y: -vv.im / vvLen };
    const cornerPx = { x: wcx + wCorner.re * wScale, y: wcy - wCorner.im * wScale };
    const rayLen = 46;
    const boxSz = 16;
    const cornerBoxD = `M ${(cornerPx.x + uh.x * boxSz).toFixed(1)} ${(cornerPx.y + uh.y * boxSz).toFixed(1)} L ${(cornerPx.x + (uh.x + uv.x) * boxSz).toFixed(1)} ${(cornerPx.y + (uh.y + uv.y) * boxSz).toFixed(1)} L ${(cornerPx.x + uv.x * boxSz).toFixed(1)} ${(cornerPx.y + uv.y * boxSz).toFixed(1)}`;
    const conformalDeg =
      (Math.acos(Math.max(-1, Math.min(1, (vh.re * vv.re + vh.im * vv.im) / (vhLen * vvLen)))) * 180) / Math.PI;
    const shearedDeg = 90 - (Math.atan(shearContrast) * 180) / Math.PI;

    // Matching landmarks: +1 -> +1, +i -> (1-r)i - r, z0 -> w(z0)
    const wOne = morph(1, 0);
    const wI = morph(0, 1);
    const landmarks = {
      zOne: { x: zcx + 1 * zScale, y: zcy },
      wOne: { x: wcx + wOne.re * wScale, y: wcy - wOne.im * wScale },
      zI: { x: zcx, y: zcy - 1 * zScale },
      wI: { x: wcx + wI.re * wScale, y: wcy - wI.im * wScale },
      zCorner: { x: zcx + cellX * zScale, y: zcy - cellY * zScale },
      wCorner: cornerPx,
    };

    // 3D Isometric Saddle Surfaces for u(x,y) = Re(w) and v(x,y) = Im(w)
    const buildSaddle = (
      cx: number,
      cy: number,
      evalH: (x: number, y: number) => number,
      isU: boolean,
    ) => {
      const proj = (x: number, y: number, z: number) =>
        project3D(x, y, z, saddleCam.yaw, saddleCam.pitch, cx, cy, 108, 56);
      const N = 8;
      const quads: Array<{ d: string; avgZ: number; depth: number }> = [];
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const x0 = -1 + (i / N) * 2;
          const x1 = -1 + ((i + 1) / N) * 2;
          const y0 = -1 + (j / N) * 2;
          const y1 = -1 + ((j + 1) / N) * 2;
          const z00 = evalH(x0, y0);
          const z10 = evalH(x1, y0);
          const z11 = evalH(x1, y1);
          const z01 = evalH(x0, y1);
          const p00 = proj(x0, y0, z00);
          const p10 = proj(x1, y0, z10);
          const p11 = proj(x1, y1, z11);
          const p01 = proj(x0, y1, z01);
          quads.push({
            d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
            avgZ: (z00 + z10 + z11 + z01) / 4,
            depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
          });
        }
      }
      quads.sort((a, b) => a.depth - b.depth);
      // Floor shadow boundary + projected level-set contour curves at z = -1.22
      const floorZ = -1.22;
      const f00 = proj(-1, -1, floorZ);
      const f10 = proj(1, -1, floorZ);
      const f11 = proj(1, 1, floorZ);
      const f01 = proj(-1, 1, floorZ);
      const floorPath = `M ${f00.x.toFixed(1)} ${f00.y.toFixed(1)} L ${f10.x.toFixed(1)} ${f10.y.toFixed(1)} L ${f11.x.toFixed(1)} ${f11.y.toFixed(1)} L ${f01.x.toFixed(1)} ${f01.y.toFixed(1)} Z`;

      const floorContours: string[] = [];
      if (isU) {
        // Hyperbolas x^2 - y^2 = c projected on floor
        for (const cv of [-0.45, 0, 0.45]) {
          for (const sgn of [-1, 1]) {
            const pts: Array<{ x: number; y: number }> = [];
            for (let k = 0; k <= 20; k++) {
              const t = -1 + (k / 20) * 2;
              if (cv >= 0) {
                const x = sgn * Math.sqrt(cv + t * t);
                if (Math.abs(x) <= 1.02) pts.push(proj(x, t, floorZ));
              } else {
                const y = sgn * Math.sqrt(-cv + t * t);
                if (Math.abs(y) <= 1.02) pts.push(proj(t, y, floorZ));
              }
            }
            if (pts.length > 1) floorContours.push(pointsToPath(pts));
          }
        }
      } else {
        // Hyperbolas x*y = c projected on floor
        for (const cv of [-0.35, 0.35]) {
          for (const sgn of [-1, 1]) {
            const pts: Array<{ x: number; y: number }> = [];
            for (let k = 0; k <= 20; k++) {
              const x = sgn * (0.35 + (k / 20) * 0.65);
              const y = cv / x;
              if (Math.abs(y) <= 1.02) pts.push(proj(x, y, floorZ));
            }
            if (pts.length > 1) floorContours.push(pointsToPath(pts));
          }
        }
      }

      const pinH = evalH(cellX, cellY);
      const pinTop = proj(cellX, cellY, pinH);
      const pinFloor = proj(cellX, cellY, floorZ);
      const highPt = isU ? proj(0.95, 0, evalH(0.95, 0)) : proj(-0.88, -0.88, evalH(-0.88, -0.88));
      const lowPt = isU ? proj(0, 0.95, evalH(0, 0.95)) : proj(-0.85, 0.85, evalH(-0.85, 0.85));

      return { quads, floorPath, floorContours, pinTop, pinFloor, highPt, lowPt };
    };

    const saddleU = buildSaddle(
      1568,
      362,
      (x, y) => (1 - warp) * x * 0.85 + warp * (x * x - y * y),
      true,
    );
    const saddleV = buildSaddle(
      1568,
      740,
      (x, y) => (1 - warp) * y * 0.85 + warp * (1.15 * x * y),
      false,
    );

    return {
      warp,
      cellX,
      shearContrast,
      zGridLines: gridVals,
      zcx,
      zcy,
      zScale,
      wcx,
      wcy,
      hPaths,
      vPaths,
      zCellRect,
      wCellPath,
      shearCellPath,
      cornerPx,
      uhEnd: { x: cornerPx.x + uh.x * rayLen, y: cornerPx.y + uh.y * rayLen },
      uvEnd: { x: cornerPx.x + uv.x * rayLen, y: cornerPx.y + uv.y * rayLen },
      cornerBoxD,
      conformalDeg,
      shearedDeg,
      landmarks,
      saddleU,
      saddleV,
    };
  }, [params.r, params.k, params.p, saddleCam]);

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
    const slopeFor = (phi: number, pVal: number) => {
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      const dfRe = x0 * cp - pVal * y0 * sp;
      const dfIm = y0 * cp + x0 * sp;
      return {
        re: dfRe * cp + dfIm * sp,
        im: dfIm * cp - dfRe * sp,
      };
    };
    const slopeAt = (phi: number) => slopeFor(phi, shear);

    const locusPts: Array<{ x: number; y: number }> = [];
    const ghostPts: Array<{ x: number; y: number }> = [];
    const lcx = 330;
    const lcy = 535;
    const wcx = 1495;
    const wcy = 540;
    const wScale = 180;
    for (let i = 0; i <= 72; i++) {
      const phi = (i / 72) * Math.PI * 2;
      const d = slopeAt(phi);
      locusPts.push({ x: wcx + d.re * wScale, y: wcy - d.im * wScale });
      const dg = slopeFor(phi, 1.6);
      ghostPts.push({ x: wcx + dg.re * wScale, y: wcy - dg.im * wScale });
    }
    const curSlope = slopeAt(theta);
    const eastSlope = slopeAt(0);
    const northSlope = slopeAt(Math.PI / 2);
    const eastPt = { x: wcx + eastSlope.re * wScale, y: wcy - eastSlope.im * wScale };
    const northPt = { x: wcx + northSlope.re * wScale, y: wcy - northSlope.im * wScale };
    const ghostEast = slopeFor(0, 1.6);
    const ghostNorth = slopeFor(Math.PI / 2, 1.6);
    const ghostEastPt = { x: wcx + ghostEast.re * wScale, y: wcy - ghostEast.im * wScale };
    const ghostNorthPt = { x: wcx + ghostNorth.re * wScale, y: wcy - ghostNorth.im * wScale };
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
    const gScale = 104;
    const guEnd = { x: lcx + gu.x * gScale, y: lcy - gu.y * gScale };
    const gvEnd = { x: lcx + gv.x * gScale, y: lcy - gv.y * gScale };
    const rGradArc = 38;
    const guUnit = { x: gu.x / guLen, y: -gu.y / guLen };
    const gvUnit = { x: gv.x / gvLen, y: -gv.y / gvLen };
    const gradArcD = `M ${(lcx + guUnit.x * rGradArc).toFixed(1)} ${(lcy + guUnit.y * rGradArc).toFixed(1)} A ${rGradArc} ${rGradArc} 0 0 0 ${(lcx + gvUnit.x * rGradArc).toFixed(1)} ${(lcy + gvUnit.y * rGradArc).toFixed(1)}`;

    // Exact local contour lines of u(x,y) = 0.5*(x^2 - p*y^2) and v(x,y) = x*y around z0 = (x0, y0)
    const cScale = 200; // px per unit around z0 at (lcx, lcy)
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
        pts.push({ x: lcx + (x - x0) * cScale, y: lcy - (y - y0) * cScale });
      }
      if (pts.length > 1) uContours.push(pointsToPath(pts));
    }

    for (const dv of offsets) {
      const targetV = v0 + dv;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 36; i++) {
        const x = Math.max(0.12, x0 - 1.0 + (i / 36) * 2.2);
        const y = targetV / x;
        pts.push({ x: lcx + (x - x0) * cScale, y: lcy - (y - y0) * cScale });
      }
      if (pts.length > 1) vContours.push(pointsToPath(pts));
    }

    // Live 3D Isometric Saddles for u(x,y) = 0.5*(x^2 - p*y^2) and v(x,y) = x*y
    const buildL22Saddle = (
      cx: number,
      cy: number,
      evalH: (x: number, y: number) => number,
      isU: boolean,
    ) => {
      // Interactive 3D projection driven by saddleCam (yaw, pitch)
      const proj = (x: number, y: number, z: number) =>
        project3D(x, y, z, saddleCam.yaw, saddleCam.pitch, cx, cy, 94, 64);
      const N = 8;
      const quads: Array<{ d: string; avgZ: number; depth: number }> = [];
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const ax0 = -1 + (i / N) * 2;
          const ax1 = -1 + ((i + 1) / N) * 2;
          const ay0 = -1 + (j / N) * 2;
          const ay1 = -1 + ((j + 1) / N) * 2;
          const z00 = evalH(ax0, ay0);
          const z10 = evalH(ax1, ay0);
          const z11 = evalH(ax1, ay1);
          const z01 = evalH(ax0, ay1);
          const p00 = proj(ax0, ay0, z00);
          const p10 = proj(ax1, ay0, z10);
          const p11 = proj(ax1, ay1, z11);
          const p01 = proj(ax0, ay1, z01);
          quads.push({
            d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
            avgZ: (z00 + z10 + z11 + z01) / 4,
            depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
          });
        }
      }
      quads.sort((a, b) => a.depth - b.depth);
      const floorZ = -0.95;
      const f00 = proj(-1, -1, floorZ);
      const f10 = proj(1, -1, floorZ);
      const f11 = proj(1, 1, floorZ);
      const f01 = proj(-1, 1, floorZ);
      const floorPath = `M ${f00.x.toFixed(1)} ${f00.y.toFixed(1)} L ${f10.x.toFixed(1)} ${f10.y.toFixed(1)} L ${f11.x.toFixed(1)} ${f11.y.toFixed(1)} L ${f01.x.toFixed(1)} ${f01.y.toFixed(1)} Z`;

      const pinX = 0.44;
      const pinY = 0.40;
      const pinH = evalH(pinX, pinY);
      const pinTop = proj(pinX, pinY, pinH);
      const pinFloor = proj(pinX, pinY, floorZ);
      // 3D uphill gradient arrow climbing along the saddle surface from (pinX, pinY)
      const gxRaw = isU ? pinX : pinY;
      const gyRaw = isU ? -shear * pinY : pinX;
      const gNorm = Math.hypot(gxRaw, gyRaw) || 1;
      const gStep = 0.56;
      const gxEnd = Math.max(-0.98, Math.min(0.98, pinX + (gxRaw / gNorm) * gStep));
      const gyEnd = Math.max(-0.98, Math.min(0.98, pinY + (gyRaw / gNorm) * gStep));
      const gradTopEnd = proj(gxEnd, gyEnd, evalH(gxEnd, gyEnd));
      const gradFloorEnd = proj(gxEnd, gyEnd, floorZ);
      const highPt = isU ? proj(-0.95, 0, evalH(-0.95, 0)) : proj(-0.88, -0.88, evalH(-0.88, -0.88));
      const lowPt = isU ? proj(0, 0.95, evalH(0, 0.95)) : proj(-0.88, 0.88, evalH(-0.88, 0.88));
      return { quads, floorPath, pinTop, pinFloor, gradTopEnd, gradFloorEnd, highPt, lowPt };
    };

    const saddleU = buildL22Saddle(
      860,
      362,
      (x, y) => Math.max(-0.95, Math.min(0.95, 0.65 * (x * x - shear * y * y))),
      true,
    );
    const saddleV = buildL22Saddle(860, 742, (x, y) => 0.78 * x * y, false);

    const probeEnd = { x: lcx + 148 * Math.cos(theta), y: lcy - 148 * Math.sin(theta) };

    return {
      theta,
      shear,
      isAnalytic,
      curSlope,
      eastSlope,
      northSlope,
      eastPt,
      northPt,
      ghostEastPt,
      ghostNorthPt,
      lcx,
      lcy,
      probeEnd,
      locusPath: pointsToPath(locusPts, true),
      ghostLocusPath: pointsToPath(ghostPts, true),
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
      saddleU,
      saddleV,
    };
  }, [params.thetaDeg, params.p, saddleCam]);

  // L23: The Amplitwist (local scale & rotation of infinitesimal square)
  const l23Math = useMemo(() => {
    const z0 = c(params.sigma, params.t);
    const eps = Math.max(0.04, Math.min(0.32, params.r));
    const p = Math.max(1.0, Math.min(1.6, params.p));
    const isAnalytic = Math.abs(p - 1.0) < 0.015;
    const deriv = c(2 * z0.re, 2 * z0.im);
    const scaleMag = Math.hypot(deriv.re, deriv.im);
    const twistRad = Math.atan2(deriv.im, deriv.re);
    const twistDeg = (twistRad * 180) / Math.PI;

    const evalMap = (x: number, y: number, shearP: number) => ({
      re: shearP * (x * x - y * y),
      im: 2 * x * y,
    });
    const evalLin = (dx: number, dy: number, shearP: number) => ({
      re: 2 * shearP * z0.re * dx - 2 * shearP * z0.im * dy,
      im: 2 * z0.im * dx + 2 * z0.re * dy,
    });

    const zcx = 315;
    const zcy = 530;
    const zScale = 135;
    const wcx = 935;
    const wcy = 530;
    const wScale = 95;
    const lcx = 1570;
    const lcy = 510;
    // Auto-zoom loupe so the dashed input square always stays ~84px wide;
    // shrinking ε zooms in and makes the curved exact z² image snap onto the linear square!
    const loupeScale = 42 / eps;

    // Faint background L21 grid (z-plane) and mapped parabola fabric (w-plane)
    const gridVals = [-1.5, -1.0, -0.5, 0.0, 0.5, 1.0, 1.5];
    const zGridH = gridVals.map((yv) =>
      pointsToPath([
        { x: zcx - 1.8 * zScale, y: zcy - yv * zScale },
        { x: zcx + 1.8 * zScale, y: zcy - yv * zScale },
      ]),
    );
    const zGridV = gridVals.map((xv) =>
      pointsToPath([
        { x: zcx + xv * zScale, y: zcy - 2.2 * zScale },
        { x: zcx + xv * zScale, y: zcy + 2.2 * zScale },
      ]),
    );
    const wGridH = gridVals.map((yv) => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 28; i++) {
        const xv = -1.8 + (3.6 * i) / 28;
        const w = evalMap(xv, yv, p);
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      return pointsToPath(pts);
    });
    const wGridV = gridVals.map((xv) => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 28; i++) {
        const yv = -1.8 + (3.6 * i) / 28;
        const w = evalMap(xv, yv, p);
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      return pointsToPath(pts);
    });

    const rawCorners = [
      c(-eps, -eps),
      c(eps, -eps),
      c(eps, eps),
      c(-eps, eps),
    ];
    const zSqPts = rawCorners.map((d) => ({
      x: zcx + (z0.re + d.re) * zScale,
      y: zcy - (z0.im + d.im) * zScale,
    }));

    const w0 = evalMap(z0.re, z0.im, p);
    const sampleExactBoundary = (
      cx: number,
      cy: number,
      pxScale: number,
      shearP: number,
      centered: boolean,
    ) => {
      const pts: Array<{ x: number; y: number }> = [];
      const segs = 10;
      const wCenter = evalMap(z0.re, z0.im, shearP);
      for (let edge = 0; edge < 4; edge++) {
        const a = rawCorners[edge];
        const b = rawCorners[(edge + 1) % 4];
        for (let s = 0; s < segs; s++) {
          const u = s / segs;
          const dx = a.re + (b.re - a.re) * u;
          const dy = a.im + (b.im - a.im) * u;
          const w = evalMap(z0.re + dx, z0.im + dy, shearP);
          const re = centered ? w.re - wCenter.re : w.re;
          const im = centered ? w.im - wCenter.im : w.im;
          pts.push({ x: cx + re * pxScale, y: cy - im * pxScale });
        }
      }
      return pointsToPath(pts, true);
    };

    const wSqPts = rawCorners.map((d) => {
      const w = evalMap(z0.re + d.re, z0.im + d.im, p);
      return { x: wcx + w.re * wScale, y: wcy - w.im * wScale };
    });

    // Centered dashed blue input reference square inside the loupe
    const loupeRefPts = rawCorners.map((d) => ({
      x: lcx + d.re * loupeScale,
      y: lcy - d.im * loupeScale,
    }));

    // Linear Amplitwist (or sheared Jacobian when p > 1) centered in the loupe
    const loupeLinPts = rawCorners.map((d) => {
      const w = evalLin(d.re, d.im, p);
      return { x: lcx + w.re * loupeScale, y: lcy - w.im * loupeScale };
    });

    // Shear contrast ghost (p = 1.50) shown faintly when analytic
    const loupeShearGhostPts = rawCorners.map((d) => {
      const w = evalLin(d.re, d.im, 1.5);
      return { x: lcx + w.re * loupeScale, y: lcy - w.im * loupeScale };
    });

    // Twist arc from 0° to arg(2z₀) inside the loupe
    const arcR = 64;
    const arcPts: Array<{ x: number; y: number }> = [];
    const arcSteps = 20;
    for (let i = 0; i <= arcSteps; i++) {
      const a = (twistRad * i) / arcSteps;
      arcPts.push({ x: lcx + arcR * Math.cos(a), y: lcy - arcR * Math.sin(a) });
    }
    const midAngle = twistRad * 0.5;
    const twistLabelPos = {
      x: lcx + (arcR + 24) * Math.cos(midAngle),
      y: lcy - (arcR + 24) * Math.sin(midAngle),
    };

    // Basis arrows from center of loupe: Δx (Prussian Blue) and iΔy (Forest Pine)
    const dxVec = evalLin(eps, 0, p);
    const dyVec = evalLin(0, eps, p);
    const loupeDxEnd = { x: lcx + dxVec.re * loupeScale, y: lcy - dxVec.im * loupeScale };
    const loupeDyEnd = { x: lcx + dyVec.re * loupeScale, y: lcy - dyVec.im * loupeScale };

    return {
      z0,
      w0,
      eps,
      p,
      isAnalytic,
      scaleMag,
      twistDeg,
      zGridH,
      zGridV,
      wGridH,
      wGridV,
      zSqPts,
      wSqPts,
      zSqPath: pointsToPath(zSqPts, true),
      wSqPath: sampleExactBoundary(wcx, wcy, wScale, p, false),
      zDot: { x: zcx + z0.re * zScale, y: zcy - z0.im * zScale },
      wDot: { x: wcx + w0.re * wScale, y: wcy - w0.im * wScale },
      loupeRefPts,
      loupeLinPts,
      loupePath: pointsToPath(loupeLinPts, true),
      loupeExactPath: sampleExactBoundary(lcx, lcy, loupeScale, p, true),
      loupeRefPath: pointsToPath(loupeRefPts, true),
      loupeShearGhostPath: pointsToPath(loupeShearGhostPts, true),
      twistArcPath: pointsToPath(arcPts),
      twistLabelPos,
      loupeDxEnd,
      loupeDyEnd,
    };
  }, [params.sigma, params.t, params.r, params.p]);

  // L24: 90° Protractor on w = z^2 (with crossing parabolas & Shear p contrast)
  const l24Math = useMemo(() => {
    const theta = (params.thetaDeg * Math.PI) / 180;
    const r = Math.max(0.4, Math.min(1.6, params.r));
    const p = Math.max(1.0, Math.min(1.6, params.p));
    const isAnalytic = Math.abs(p - 1.0) < 0.015;
    const z0 = c(r * Math.cos(theta), r * Math.sin(theta));
    const evalMap = (x: number, y: number) => ({
      re: p * (x * x - y * y),
      im: 2 * x * y,
    });
    const w0 = evalMap(z0.re, z0.im);
    // Tangent vectors of horizontal (1) and vertical (i) curves under Jacobian of f_p
    const v1 = c(2 * p * z0.re, 2 * z0.im);
    const v2 = c(-2 * p * z0.im, 2 * z0.re);
    const len1 = Math.hypot(v1.re, v1.im) || 1;
    const len2 = Math.hypot(v2.re, v2.im) || 1;
    const dot = v1.re * v2.re + v1.im * v2.im;
    const angleDeg = (Math.acos(Math.max(-1, Math.min(1, dot / (len1 * len2)))) * 180) / Math.PI;
    const isRightAngle = Math.abs(angleDeg - 90) < 0.25;

    const zcx = 430;
    const zcy = 550;
    const zScale = 150;
    const zx = zcx + z0.re * zScale;
    const zy = zcy - z0.im * zScale;

    const wcx = 1390;
    const wcy = 530;
    const wScale = 82;
    const wx = wcx + w0.re * wScale;
    const wy = wcy - w0.im * wScale;
    const armLen = 128;
    const u1 = { x: v1.re / len1, y: -v1.im / len1 };
    const u2 = { x: v2.re / len2, y: -v2.im / len2 };

    // Faint background grid (z-plane) and mapped parabola fabric (w-plane)
    const gridVals = [-1.5, -1.0, -0.5, 0.0, 0.5, 1.0, 1.5];
    const zGridH = gridVals.map((yv) =>
      pointsToPath([
        { x: zcx - 2.1 * zScale, y: zcy - yv * zScale },
        { x: zcx + 2.1 * zScale, y: zcy - yv * zScale },
      ]),
    );
    const zGridV = gridVals.map((xv) =>
      pointsToPath([
        { x: zcx + xv * zScale, y: zcy - 2.1 * zScale },
        { x: zcx + xv * zScale, y: zcy + 2.1 * zScale },
      ]),
    );
    const wGridH = gridVals.map((yv) => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 28; i++) {
        const xv = -1.9 + (3.8 * i) / 28;
        const w = evalMap(xv, yv);
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      return pointsToPath(pts);
    });
    const wGridV = gridVals.map((xv) => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 28; i++) {
        const yv = -1.9 + (3.8 * i) / 28;
        const w = evalMap(xv, yv);
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      return pointsToPath(pts);
    });

    // Active crossing curves through z0 and their exact mapped parabolas through w0
    const activeWCurveH = (() => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 36; i++) {
        const xv = z0.re - 1.4 + (2.8 * i) / 36;
        const w = evalMap(xv, z0.im);
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      return pointsToPath(pts);
    })();
    const activeWCurveV = (() => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 36; i++) {
        const yv = z0.im - 1.4 + (2.8 * i) / 36;
        const w = evalMap(z0.re, yv);
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      return pointsToPath(pts);
    })();

    // Protractor arc & rotated right-angle corner square
    const rArc = 46;
    const arcD = `M ${(wx + u1.x * rArc).toFixed(1)} ${(wy + u1.y * rArc).toFixed(1)} A ${rArc} ${rArc} 0 0 0 ${(wx + u2.x * rArc).toFixed(1)} ${(wy + u2.y * rArc).toFixed(1)}`;
    const sq = 22;
    const rightCornerD = `M ${(wx + u1.x * sq).toFixed(1)} ${(wy + u1.y * sq).toFixed(1)} L ${(wx + (u1.x + u2.x) * sq).toFixed(1)} ${(wy + (u1.y + u2.y) * sq).toFixed(1)} L ${(wx + u2.x * sq).toFixed(1)} ${(wy + u2.y * sq).toFixed(1)}`;

    return {
      r,
      p,
      isAnalytic,
      isRightAngle,
      z0,
      w0,
      angleDeg,
      zx,
      zy,
      wx,
      wy,
      zGridH,
      zGridV,
      wGridH,
      wGridV,
      activeWCurveH,
      activeWCurveV,
      wArm1: { x: wx + u1.x * armLen, y: wy + u1.y * armLen },
      wArm2: { x: wx + u2.x * armLen, y: wy + u2.y * armLen },
      arcD,
      rightCornerD,
    };
  }, [params.r, params.thetaDeg, params.p]);

  // L25: Where Angles Break (Branch point z = 0)
  const l25Math = useMemo(() => {
    const dist = Math.max(0, Math.min(1.2, params.r));
    const alphaDeg = Math.max(30, Math.min(120, params.thetaDeg));
    const alpha = (alphaDeg * Math.PI) / 180;
    const zcx = 430;
    const zcy = 550;
    const zScale = 160;
    const wcx = 1390;
    const wcy = 550;
    const wScale = 115;

    const z0 = c(dist, 0);
    const w0 = mul(z0, z0);

    // Faint L21 Cartesian grid (z-plane) & mapped parabola fabric (w-plane)
    const gridVals = [-1.5, -1.0, -0.5, 0.0, 0.5, 1.0, 1.5];
    const zGridH = gridVals.map((yv) =>
      pointsToPath([
        { x: zcx - 2.1 * zScale, y: zcy - yv * zScale },
        { x: zcx + 2.1 * zScale, y: zcy - yv * zScale },
      ]),
    );
    const zGridV = gridVals.map((xv) =>
      pointsToPath([
        { x: zcx + xv * zScale, y: zcy - 2.1 * zScale },
        { x: zcx + xv * zScale, y: zcy + 2.1 * zScale },
      ]),
    );
    const wGridH = gridVals.map((yv) => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 28; i++) {
        const xv = -1.9 + (3.8 * i) / 28;
        const w = mul(c(xv, yv), c(xv, yv));
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      return pointsToPath(pts);
    });
    const wGridV = gridVals.map((xv) => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 28; i++) {
        const yv = -1.9 + (3.8 * i) / 28;
        const w = mul(c(xv, yv), c(xv, yv));
        pts.push({ x: wcx + w.re * wScale, y: wcy - w.im * wScale });
      }
      return pointsToPath(pts);
    });

    const rayZ1: Array<{ x: number; y: number }> = [];
    const rayZ2: Array<{ x: number; y: number }> = [];
    const rayW1: Array<{ x: number; y: number }> = [];
    const rayW2: Array<{ x: number; y: number }> = [];
    const steps = 32;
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

    // Shaded wedge fills in z and w
    const zWedgeFill = pointsToPath([...rayZ1, ...[...rayZ2].reverse()], true);
    const wWedgeFill = pointsToPath([...rayW1, ...[...rayW2].reverse()], true);

    const isBroken = dist < 0.03;
    const mappedAngleDeg = isBroken ? 2 * alphaDeg : alphaDeg;
    const mappedRad = (mappedAngleDeg * Math.PI) / 180;
    const zx0 = zcx + z0.re * zScale;
    const zy0 = zcy - z0.im * zScale;
    const ox = wcx + w0.re * wScale;
    const oy = wcy - w0.im * wScale;

    const rzArc = 44;
    const zArcD = `M ${(zx0 + rzArc).toFixed(1)} ${zy0.toFixed(1)} A ${rzArc} ${rzArc} 0 0 0 ${(zx0 + rzArc * Math.cos(alpha)).toFixed(1)} ${(zy0 - rzArc * Math.sin(alpha)).toFixed(1)}`;
    const rArc = 58;
    const arcD = `M ${(ox + rArc).toFixed(1)} ${oy.toFixed(1)} A ${rArc} ${rArc} 0 ${mappedAngleDeg > 180 ? 1 : 0} 0 ${(ox + rArc * Math.cos(mappedRad)).toFixed(1)} ${(oy - rArc * Math.sin(mappedRad)).toFixed(1)}`;

    return {
      dist,
      alphaDeg,
      isBroken,
      mappedAngleDeg,
      zx0,
      zy0,
      ox,
      oy,
      zGridH,
      zGridV,
      wGridH,
      wGridV,
      zWedgeFill,
      wWedgeFill,
      zArcD,
      rayZ1Path: pointsToPath(rayZ1),
      rayZ2Path: pointsToPath(rayZ2),
      rayW1Path: pointsToPath(rayW1),
      rayW2Path: pointsToPath(rayW2),
      arcD,
    };
  }, [params.r, params.thetaDeg]);

  // L26: No Mountain Peaks (Harmonic Mean Value Property on u(x,y) = x^2 - y^2 + interactive 3D Saddle)
  const l26Math = useMemo(() => {
    const x0 = Math.max(-1.0, Math.min(1.0, params.sigma));
    const y0 = 0.25;
    const rad = Math.max(0.2, Math.min(0.95, params.r));
    const uVal = (x: number, y: number) => x * x - y * y;
    const uCenter = uVal(x0, y0);

    // Column 1: 2D Contour Map
    const zcx = 320;
    const zcy = 540;
    const zScale = 140;

    // Exact hyperbola level curves of u(x,y) = x^2 - y^2
    const buildHyperbola = (cVal: number, sign: 1 | -1) => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 32; i++) {
        const s = -1.65 + (3.3 * i) / 32;
        if (cVal > 0) {
          const x = sign * Math.sqrt(cVal + s * s);
          pts.push({ x: zcx + x * zScale, y: zcy - s * zScale });
        } else {
          const y = sign * Math.sqrt(-cVal + s * s);
          pts.push({ x: zcx + s * zScale, y: zcy - y * zScale });
        }
      }
      return pointsToPath(pts);
    };
    const posContours = [0.35, 0.9, 1.6].flatMap((cv) => [buildHyperbola(cv, 1), buildHyperbola(cv, -1)]);
    const negContours = [-0.35, -0.9, -1.6].flatMap((cv) => [buildHyperbola(cv, 1), buildHyperbola(cv, -1)]);

    // Column 2: Interactive 3D Harmonic Saddle u(x,y) = x^2 - y^2
    const scx = 910;
    const scy = 532;
    const domMax = 1.65;
    const hScale = 0.42;
    const proj = (x: number, y: number, z: number) =>
      project3D(x / domMax, y / domMax, z, saddleCam.yaw, saddleCam.pitch, scx, scy, 178, 86);
    const evalH = (x: number, y: number) => hScale * (x * x - y * y);

    const N = 10;
    const quads: Array<{ d: string; avgZ: number; depth: number }> = [];
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const ax0 = -domMax + (i / N) * (2 * domMax);
        const ax1 = -domMax + ((i + 1) / N) * (2 * domMax);
        const ay0 = -domMax + (j / N) * (2 * domMax);
        const ay1 = -domMax + ((j + 1) / N) * (2 * domMax);
        const z00 = evalH(ax0, ay0);
        const z10 = evalH(ax1, ay0);
        const z11 = evalH(ax1, ay1);
        const z01 = evalH(ax0, ay1);
        const p00 = proj(ax0, ay0, z00);
        const p10 = proj(ax1, ay0, z10);
        const p11 = proj(ax1, ay1, z11);
        const p01 = proj(ax0, ay1, z01);
        quads.push({
          d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
          avgZ: (z00 + z10 + z11 + z01) / 4,
          depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
        });
      }
    }
    quads.sort((a, b) => a.depth - b.depth);

    const floorZ = -1.25;
    const f00 = proj(-domMax, -domMax, floorZ);
    const f10 = proj(domMax, -domMax, floorZ);
    const f11 = proj(domMax, domMax, floorZ);
    const f01 = proj(-domMax, domMax, floorZ);
    const floorPath = `M ${f00.x.toFixed(1)} ${f00.y.toFixed(1)} L ${f10.x.toFixed(1)} ${f10.y.toFixed(1)} L ${f11.x.toFixed(1)} ${f11.y.toFixed(1)} L ${f01.x.toFixed(1)} ${f01.y.toFixed(1)} Z`;

    const centerH = evalH(x0, y0);
    const pinTop = proj(x0, y0, centerH);
    const pinFloor = proj(x0, y0, floorZ);

    // 3D floor ring shadow, constant mean-height ring, and surface-lifted ring segments
    const ringSegs = 64;
    const floorRingPts: Array<{ x: number; y: number }> = [];
    const meanRingPts: Array<{ x: number; y: number }> = [];
    const surfSegs: Array<{ x1: number; y1: number; x2: number; y2: number; above: boolean }> = [];
    let prevSurf: { x: number; y: number; val: number } | null = null;
    for (let i = 0; i <= ringSegs; i++) {
      const phi = (i / ringSegs) * Math.PI * 2;
      const rx = x0 + rad * Math.cos(phi);
      const ry = y0 + rad * Math.sin(phi);
      const val = uVal(rx, ry);
      floorRingPts.push(proj(rx, ry, floorZ));
      meanRingPts.push(proj(rx, ry, centerH));
      const sp = proj(rx, ry, evalH(rx, ry));
      if (prevSurf) {
        surfSegs.push({
          x1: prevSurf.x,
          y1: prevSurf.y,
          x2: sp.x,
          y2: sp.y,
          above: (prevSurf.val + val) * 0.5 >= uCenter,
        });
      }
      prevSurf = { x: sp.x, y: sp.y, val };
    }
    const cardinalDrops = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((phi) => {
      const rx = x0 + rad * Math.cos(phi);
      const ry = y0 + rad * Math.sin(phi);
      const val = uVal(rx, ry);
      const pMean = proj(rx, ry, centerH);
      const pSurf = proj(rx, ry, evalH(rx, ry));
      return { x1: pMean.x, y1: pMean.y, x2: pSurf.x, y2: pSurf.y, above: val >= uCenter };
    });
    const highPt = proj(1.45, 0, evalH(1.45, 0));
    const lowPt = proj(0, 1.45, evalH(0, 1.45));

    // Column 3: Unwrapped Ring Values Wave
    const samples = 96;
    const wavePts: Array<{ x: number; y: number; val: number }> = [];
    const pxLeft = 1295;
    const pxW = 510;
    const pyMid = 540;
    const pyScale = 110;

    for (let i = 0; i <= samples; i++) {
      const phi = (i / samples) * Math.PI * 2;
      const val = uVal(x0 + rad * Math.cos(phi), y0 + rad * Math.sin(phi));
      wavePts.push({
        x: pxLeft + (i / samples) * pxW,
        y: pyMid - val * pyScale,
        val,
      });
    }
    const meanY = pyMid - uCenter * pyScale;

    // Split positive (above mean) and negative (below mean) lobe fill areas
    const posLobePts = wavePts.map((pt) => ({ x: pt.x, y: Math.min(pt.y, meanY) }));
    const negLobePts = wavePts.map((pt) => ({ x: pt.x, y: Math.max(pt.y, meanY) }));
    const posLobePath =
      `M ${pxLeft} ${meanY.toFixed(1)} ` +
      posLobePts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ` L ${pxLeft + pxW} ${meanY.toFixed(1)} Z`;
    const negLobePath =
      `M ${pxLeft} ${meanY.toFixed(1)} ` +
      negLobePts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ` L ${pxLeft + pxW} ${meanY.toFixed(1)} Z`;

    return {
      x0,
      y0,
      rad,
      uCenter,
      zcx,
      zcy,
      posContours,
      negContours,
      ringCx: zcx + x0 * zScale,
      ringCy: zcy - y0 * zScale,
      ringR: rad * zScale,
      saddle: {
        quads,
        floorPath,
        floorRingPath: pointsToPath(floorRingPts, true),
        meanRingPath: pointsToPath(meanRingPts, true),
        surfSegs,
        cardinalDrops,
        pinTop,
        pinFloor,
        highPt,
        lowPt,
      },
      pxLeft,
      pxW,
      wavePath: pointsToPath(wavePts),
      posLobePath,
      negLobePath,
      meanY,
    };
  }, [params.sigma, params.r, saddleCam]);

  // L27: Bowls vs. Saddles (Maximum Modulus Principle on |z^2 + k| + interactive 3D Modulus Surface)
  const l27Math = useMemo(() => {
    const kShift = Math.max(0, Math.min(1.4, params.k));
    const theta = (params.thetaDeg * Math.PI) / 180;
    const zcx = 320;
    const zcy = 540;
    const zScale = 148;
    const maxR = 1.35;

    const modVal = (x: number, y: number) => {
      const z = c(x, y);
      const w = mul(z, z);
      return Math.hypot(w.re + kShift, w.im);
    };

    // True Cassini oval level curves of |z^2 + k| = L via exact polar formula
    const contourLevels = [0.55, 1.0, 1.5, 2.05];
    const cassiniPaths: Array<{ d: string; level: number }> = [];
    for (const L of contourLevels) {
      if (L >= kShift) {
        const pts: Array<{ x: number; y: number }> = [];
        for (let i = 0; i <= 96; i++) {
          const phi = (i / 96) * Math.PI * 2;
          const c2 = Math.cos(2 * phi);
          const s2 = Math.sin(2 * phi);
          const disc = L * L - kShift * kShift * s2 * s2;
          if (disc < 0) continue;
          const r2 = -kShift * c2 + Math.sqrt(disc);
          if (r2 < 0) continue;
          const rr = Math.sqrt(r2);
          pts.push({ x: zcx + rr * Math.cos(phi) * zScale, y: zcy - rr * Math.sin(phi) * zScale });
        }
        if (pts.length > 2) cassiniPaths.push({ d: pointsToPath(pts, true), level: L });
      } else {
        for (const centerSign of [1, -1]) {
          const pts: Array<{ x: number; y: number }> = [];
          const halfSpan = 0.5 * Math.asin(Math.min(1, L / Math.max(1e-6, kShift)));
          const basePhi = centerSign > 0 ? Math.PI / 2 : (3 * Math.PI) / 2;
          for (let i = 0; i <= 24; i++) {
            const phi = basePhi - halfSpan + (2 * halfSpan * i) / 24;
            const c2 = Math.cos(2 * phi);
            const s2 = Math.sin(2 * phi);
            const disc = Math.max(0, L * L - kShift * kShift * s2 * s2);
            const r2 = Math.max(0, -kShift * c2 + Math.sqrt(disc));
            const rr = Math.sqrt(r2);
            pts.push({ x: zcx + rr * Math.cos(phi) * zScale, y: zcy - rr * Math.sin(phi) * zScale });
          }
          for (let i = 24; i >= 0; i--) {
            const phi = basePhi - halfSpan + (2 * halfSpan * i) / 24;
            const c2 = Math.cos(2 * phi);
            const s2 = Math.sin(2 * phi);
            const disc = Math.max(0, L * L - kShift * kShift * s2 * s2);
            const r2 = Math.max(0, -kShift * c2 - Math.sqrt(disc));
            const rr = Math.sqrt(r2);
            pts.push({ x: zcx + rr * Math.cos(phi) * zScale, y: zcy - rr * Math.sin(phi) * zScale });
          }
          if (pts.length > 2) cassiniPaths.push({ d: pointsToPath(pts, true), level: L });
        }
      }
    }

    const zeroR = Math.sqrt(kShift);
    const zeros = kShift > 0.02
      ? [
          { x: zcx, y: zcy - zeroR * zScale },
          { x: zcx, y: zcy + zeroR * zScale },
        ]
      : [{ x: zcx, y: zcy }];

    // Column 2: Interactive 3D Modulus Surface |z^2 + k| over circular disk |z| <= 1.35
    const scx = 910;
    const scy = 635;
    const hScale = 0.62;
    const floorZ = 0;
    const proj = (x: number, y: number, z: number) =>
      project3D(x / maxR, y / maxR, z, saddleCam.yaw, saddleCam.pitch, scx, scy, 185, 110);
    const evalH = (x: number, y: number) => hScale * modVal(x, y);

    // Polar-ring mesh so the disk boundary is a crisp circular rim
    const nr = 7;
    const nPhi = 24;
    const quads: Array<{ d: string; avgH: number; depth: number }> = [];
    for (let ir = 0; ir < nr; ir++) {
      const r0 = (ir / nr) * maxR;
      const r1 = ((ir + 1) / nr) * maxR;
      for (let ip = 0; ip < nPhi; ip++) {
        const a0 = (ip / nPhi) * Math.PI * 2;
        const a1 = ((ip + 1) / nPhi) * Math.PI * 2;
        const x00 = r0 * Math.cos(a0);
        const y00 = r0 * Math.sin(a0);
        const x10 = r1 * Math.cos(a0);
        const y10 = r1 * Math.sin(a0);
        const x11 = r1 * Math.cos(a1);
        const y11 = r1 * Math.sin(a1);
        const x01 = r0 * Math.cos(a1);
        const y01 = r0 * Math.sin(a1);
        const z00 = evalH(x00, y00);
        const z10 = evalH(x10, y10);
        const z11 = evalH(x11, y11);
        const z01 = evalH(x01, y01);
        const p00 = proj(x00, y00, z00);
        const p10 = proj(x10, y10, z10);
        const p11 = proj(x11, y11, z11);
        const p01 = proj(x01, y01, z01);
        quads.push({
          d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
          avgH: (z00 + z10 + z11 + z01) / 4,
          depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
        });
      }
    }
    quads.sort((a, b) => a.depth - b.depth);

    // Circular floor shadow & elevated outer rim curve
    const floorDiskPts: Array<{ x: number; y: number }> = [];
    const rimCurvePts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 64; i++) {
      const phi = (i / 64) * Math.PI * 2;
      const rx = maxR * Math.cos(phi);
      const ry = maxR * Math.sin(phi);
      floorDiskPts.push(proj(rx, ry, floorZ));
      rimCurvePts.push(proj(rx, ry, evalH(rx, ry)));
    }

    // 3D radial slice along θ (matching the right-hand Radial Height Profile)
    const slicePts: Array<{ x: number; y: number }> = [];
    const sliceFloorPts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 32; i++) {
      const rr = (i / 32) * maxR;
      const rx = rr * Math.cos(theta);
      const ry = rr * Math.sin(theta);
      slicePts.push(proj(rx, ry, evalH(rx, ry)));
      sliceFloorPts.push(proj(rx, ry, floorZ));
    }
    const rimPeakPt = slicePts[slicePts.length - 1];
    const rimFloorPt = sliceFloorPts[sliceFloorPts.length - 1];
    const centerTopPt = proj(0, 0, evalH(0, 0));
    const centerFloorPt = proj(0, 0, floorZ);
    const zeros3D = kShift > 0.02
      ? [proj(0, zeroR, 0), proj(0, -zeroR, 0)]
      : [proj(0, 0, 0)];

    // Column 3: Radial Height Profile
    const profilePts: Array<{ x: number; y: number }> = [];
    const pxLeft = 1295;
    const pxW = 510;
    const pyBase = 780;
    const pyScale = 148;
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
    const profileFillPath =
      `M ${pxLeft} ${pyBase} ` +
      profilePts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ` L ${pxLeft + pxW} ${pyBase} Z`;
    const interiorVal = modVal(0, 0);

    return {
      kShift,
      theta,
      zcx,
      zcy,
      diskR: maxR * zScale,
      cassiniPaths,
      zeros,
      rayEnd: {
        x: zcx + maxR * zScale * Math.cos(theta),
        y: zcy - maxR * zScale * Math.sin(theta),
      },
      surface: {
        quads,
        floorDiskPath: pointsToPath(floorDiskPts, true),
        rimCurvePath: pointsToPath(rimCurvePts, true),
        slicePath: pointsToPath(slicePts),
        sliceFloorPath: pointsToPath(sliceFloorPts),
        rimPeakPt,
        rimFloorPt,
        centerTopPt,
        centerFloorPt,
        zeros3D,
      },
      pxLeft,
      pxW,
      profilePath: pointsToPath(profilePts),
      profileFillPath,
      boundaryY: pyBase - boundaryVal * pyScale,
      interiorY: pyBase - interiorVal * pyScale,
      boundaryVal,
      interiorVal,
    };
  }, [params.k, params.thetaDeg, saddleCam]);

  // L28: Volcanic Poles & Lighthouse Winding on w = 1/(z - 1) + interactive 3D Volcanic Pole
  const l28Math = useMemo(() => {
    const walkDeg = Math.max(0, Math.min(360, params.thetaDeg));
    const walkRad = (walkDeg * Math.PI) / 180;
    const r = Math.max(0.25, Math.min(1.1, params.r));

    // Column 1: 2D z-plane walk
    const zcx = 320;
    const zcy = 540;
    const zScale = 165;
    // Column 3: 2D w-plane beacon
    const wcx = 1550;
    const wcy = 540;
    const wScale = 82;

    // z(phi) = 1 + r*e^{i*phi} => w(phi) = 1/(z - 1) = (1/r)*e^{-i*phi}
    const walkArcPts: Array<{ x: number; y: number }> = [];
    const orbitPts: Array<{ x: number; y: number }> = [];
    const steps = 64;
    const mag = 1 / r;
    for (let i = 0; i <= steps; i++) {
      const phi = (i / steps) * walkRad;
      walkArcPts.push({
        x: zcx + r * Math.cos(phi) * zScale,
        y: zcy - r * Math.sin(phi) * zScale,
      });
      orbitPts.push({
        x: wcx + mag * Math.cos(-phi) * wScale,
        y: wcy - mag * Math.sin(-phi) * wScale,
      });
    }
    const wx = wcx + mag * Math.cos(-walkRad) * wScale;
    const wy = wcy - mag * Math.sin(-walkRad) * wScale;

    const walkerX = zcx + r * zScale * Math.cos(walkRad);
    const walkerY = zcy - r * zScale * Math.sin(walkRad);
    const ccwTanEnd = {
      x: walkerX - Math.sin(walkRad) * 32,
      y: walkerY - Math.cos(walkRad) * 32,
    };
    const cwTanEnd = {
      x: wx + Math.sin(-walkRad) * 32,
      y: wy + Math.cos(-walkRad) * 32,
    };

    // Column 2: Interactive 3D Volcanic Pole Surface |1/(z - 1)| = 1/r
    const scx = 910;
    const scy = 665;
    const maxR = 1.25;
    const minR = 0.22;
    const proj = (x: number, y: number, z: number) =>
      project3D(x / maxR, y / maxR, z, saddleCam.yaw, saddleCam.pitch, scx, scy, 185, 92);
    // Smooth capped 1/r height so caldera flares dramatically up to z = 2.65
    const evalH = (rr: number) => Math.min(2.65, 0.58 / Math.max(minR, rr));

    const nr = 9;
    const nPhi = 24;
    const quads: Array<{ d: string; avgH: number; depth: number }> = [];
    for (let ir = 0; ir < nr; ir++) {
      // Cluster rings tighter near the steep volcanic chimney
      const t0 = ir / nr;
      const t1 = (ir + 1) / nr;
      const r0 = minR + (maxR - minR) * (t0 * t0);
      const r1 = minR + (maxR - minR) * (t1 * t1);
      const z0 = evalH(r0);
      const z1 = evalH(r1);
      for (let ip = 0; ip < nPhi; ip++) {
        const a0 = (ip / nPhi) * Math.PI * 2;
        const a1 = ((ip + 1) / nPhi) * Math.PI * 2;
        const p00 = proj(r0 * Math.cos(a0), r0 * Math.sin(a0), z0);
        const p10 = proj(r1 * Math.cos(a0), r1 * Math.sin(a0), z1);
        const p11 = proj(r1 * Math.cos(a1), r1 * Math.sin(a1), z1);
        const p01 = proj(r0 * Math.cos(a1), r0 * Math.sin(a1), z0);
        quads.push({
          d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
          avgH: (z0 + z1) * 0.5,
          depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
        });
      }
    }
    quads.sort((a, b) => a.depth - b.depth);

    // Circular floor, glowing caldera rim, lifted walk ring at height 1/r, and walker bead
    const floorPts: Array<{ x: number; y: number }> = [];
    const calderaPts: Array<{ x: number; y: number }> = [];
    const walkRing3DPts: Array<{ x: number; y: number }> = [];
    const walkFloor3DPts: Array<{ x: number; y: number }> = [];
    const walkH = evalH(r);
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      floorPts.push(proj(maxR * Math.cos(a), maxR * Math.sin(a), 0));
      calderaPts.push(proj(minR * Math.cos(a), minR * Math.sin(a), evalH(minR)));
      walkRing3DPts.push(proj(r * Math.cos(a), r * Math.sin(a), walkH));
      walkFloor3DPts.push(proj(r * Math.cos(a), r * Math.sin(a), 0));
    }
    const walker3D = proj(r * Math.cos(walkRad), r * Math.sin(walkRad), walkH);
    const walkerFloor3D = proj(r * Math.cos(walkRad), r * Math.sin(walkRad), 0);

    return {
      walkDeg,
      r,
      mag,
      zcx,
      zcy,
      loopR: r * zScale,
      unitWR: wScale,
      walkerX,
      walkerY,
      ccwTanEnd,
      cwTanEnd,
      walkArcPath: pointsToPath(walkArcPts),
      volcano: {
        quads,
        floorPath: pointsToPath(floorPts, true),
        calderaPath: pointsToPath(calderaPts, true),
        walkRing3DPath: pointsToPath(walkRing3DPts, true),
        walkFloor3DPath: pointsToPath(walkFloor3DPts, true),
        walker3D,
        walkerFloor3D,
      },
      wcx,
      wcy,
      wx,
      wy,
      orbitPath: pointsToPath(orbitPts),
      turns: -walkDeg,
    };
  }, [params.thetaDeg, params.r, saddleCam]);

  // L29: Crystal Lock (Identity Theorem + interactive 3D Analytic Crystal Sheet)
  const l29Math = useMemo(() => {
    const tweak = Math.max(0, Math.min(0.6, params.k));
    const shift = Math.max(0.3, Math.min(1.0, params.sigma));
    const locked = tweak < 0.015;

    // Column 3: Seam cross-section plot
    const seamPtsAnalytic: Array<{ x: number; y: number }> = [];
    const seamPtsTweak: Array<{ x: number; y: number }> = [];
    const pxLeft = 1295;
    const pxW = 510;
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
    const mismatchRibbonPath = pointsToPath(
      [...seamPtsAnalytic, ...[...seamPtsTweak].reverse()],
      true,
    );

    // Column 2: Interactive 3D Analytic Crystal Sheet (D1 blue left + D2 brass/red right)
    const scx = 910;
    const scy = 545;
    const proj = (x: number, y: number, z: number) =>
      project3D(x, y, z, saddleCam.yaw, saddleCam.pitch, scx, scy, 172, 95);
    const evalBase = (x: number, y: number) => 0.45 * (x * x - y * y) + 0.25 * Math.cos(x * 1.1);
    const seamX = (shift - 0.65) * 0.6; // overlap seam shifts with σ
    const evalExt = (x: number, y: number) =>
      evalBase(x, y) + tweak * Math.sin(y * 4.2) * (0.45 + Math.max(0, x - seamX) * 0.8);

    const nx = 10;
    const ny = 10;
    const quads: Array<{ d: string; isExt: boolean; isOverlap: boolean; depth: number }> = [];
    for (let ix = 0; ix < nx; ix++) {
      const x0 = -1.05 + (ix / nx) * 2.1;
      const x1 = -1.05 + ((ix + 1) / nx) * 2.1;
      const xMid = (x0 + x1) * 0.5;
      const isExt = xMid > seamX;
      const isOverlap = Math.abs(xMid - seamX) < 0.24;
      const fn = isExt ? evalExt : evalBase;
      for (let iy = 0; iy < ny; iy++) {
        const y0 = -1.0 + (iy / ny) * 2.0;
        const y1 = -1.0 + ((iy + 1) / ny) * 2.0;
        const p00 = proj(x0, y0, fn(x0, y0));
        const p10 = proj(x1, y0, fn(x1, y0));
        const p11 = proj(x1, y1, fn(x1, y1));
        const p01 = proj(x0, y1, fn(x0, y1));
        quads.push({
          d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
          isExt,
          isOverlap,
          depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
        });
      }
    }
    quads.sort((a, b) => a.depth - b.depth);

    const floorZ = -1.1;
    const f00 = proj(-1.05, -1.0, floorZ);
    const f10 = proj(1.05, -1.0, floorZ);
    const f11 = proj(1.05, 1.0, floorZ);
    const f01 = proj(-1.05, 1.0, floorZ);
    const floorPath = `M ${f00.x.toFixed(1)} ${f00.y.toFixed(1)} L ${f10.x.toFixed(1)} ${f10.y.toFixed(1)} L ${f11.x.toFixed(1)} ${f11.y.toFixed(1)} L ${f01.x.toFixed(1)} ${f01.y.toFixed(1)} Z`;

    // Seam curves along x = seamX on both sheets + vertical red tear ribbon when k > 0
    const seamBase3D: Array<{ x: number; y: number }> = [];
    const seamExt3D: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 28; i++) {
      const y = -1.0 + (i / 28) * 2.0;
      seamBase3D.push(proj(seamX, y, evalBase(seamX, y)));
      seamExt3D.push(proj(seamX, y, evalExt(seamX, y)));
    }
    const tearWall3DPath = pointsToPath([...seamBase3D, ...[...seamExt3D].reverse()], true);

    return {
      tweak,
      shift,
      locked,
      d1Cx: 235,
      d2Cx: 235 + shift * 145,
      diskR: 138,
      pxLeft,
      pxW,
      analyticPath: pointsToPath(seamPtsAnalytic),
      tweakPath: pointsToPath(seamPtsTweak),
      mismatchRibbonPath,
      crystal: {
        quads,
        floorPath,
        seamBase3DPath: pointsToPath(seamBase3D),
        seamExt3DPath: pointsToPath(seamExt3D),
        tearWall3DPath,
      },
    };
  }, [params.k, params.sigma, saddleCam]);

  // L30: True Continuation of zeta(s) + 2D Fabric / 3D |zeta(s)| Toggle + Seam Magnifier Loupe
  const l30Math = useMemo(() => {
    const sigmaMin = Math.max(-0.8, Math.min(1.15, params.contMin));
    const seamT = Math.max(1.5, Math.min(8.0, params.t));
    const tLow = 1.5;
    const tHigh = 8.0;

    // Left s-plane coordinate mapping (real axis t = 0 near bottom so t ∈ [1.5, 8.0] never hits title)
    const sOriginX = 225;
    const sScaleX = 122;
    const sZeroY = 808;
    const sScaleY = 66;
    const toSx = (s: number) => sOriginX + s * sScaleX;
    const toSy = (t: number) => sZeroY - t * sScaleY;

    // Left s-plane input grid lines (Prussian Blue for σ >= 1, Burnished Brass for σ < 1)
    const sGridBase: string[] = [];
    const sGridExt: string[] = [];
    for (let s = 1.0; s <= 2.26; s += 0.25) {
      sGridBase.push(`M ${toSx(s).toFixed(1)} ${toSy(tLow).toFixed(1)} L ${toSx(s).toFixed(1)} ${toSy(tHigh).toFixed(1)}`);
    }
    for (let t = tLow; t <= tHigh + 0.01; t += 0.65) {
      sGridBase.push(`M ${toSx(1.0).toFixed(1)} ${toSy(t).toFixed(1)} L ${toSx(2.25).toFixed(1)} ${toSy(t).toFixed(1)}`);
    }
    if (sigmaMin < 1.0) {
      for (let s = sigmaMin; s <= 1.0 + 1e-6; s += 0.25) {
        sGridExt.push(`M ${toSx(s).toFixed(1)} ${toSy(tLow).toFixed(1)} L ${toSx(s).toFixed(1)} ${toSy(tHigh).toFixed(1)}`);
      }
      for (let t = tLow; t <= tHigh + 0.01; t += 0.65) {
        sGridExt.push(`M ${toSx(sigmaMin).toFixed(1)} ${toSy(t).toFixed(1)} L ${toSx(1.0).toFixed(1)} ${toSy(t).toFixed(1)}`);
      }
    }
    const sZoomBox = {
      x: toSx(0.65),
      y: toSy(seamT + 0.35),
      w: (1.35 - 0.65) * sScaleX,
      h: 0.7 * sScaleY,
    };

    // Center 2D w = zeta(s) conformal fabric (scaled up to fill the panel nicely!)
    const wcx = 875;
    const wcy = 535;
    const wScale = 215;

    const buildGrid = (sMin: number, sMax: number, tMin: number, tMax: number, cx: number, cy: number, sc: number) => {
      const paths: string[] = [];
      const sigmas: number[] = [];
      for (let s = sMin; s <= sMax + 1e-6; s += 0.25) sigmas.push(Number(s.toFixed(2)));
      const ts: number[] = [];
      for (let t = tMin; t <= tMax + 1e-6; t += 0.65) ts.push(Number(t.toFixed(2)));

      for (const sVal of sigmas) {
        let seg: Array<{ x: number; y: number }> = [];
        for (let i = 0; i <= 44; i++) {
          const tVal = tMin + (i / 44) * (tMax - tMin);
          if (Math.hypot(sVal - 1, tVal) < 0.14) {
            if (seg.length > 1) paths.push(pointsToPath(seg));
            seg = [];
            continue;
          }
          const w = zeta(c(sVal, tVal));
          if (!Number.isFinite(w.re) || !Number.isFinite(w.im) || Math.hypot(w.re, w.im) > 4.2) {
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
          if (!Number.isFinite(w.re) || !Number.isFinite(w.im) || Math.hypot(w.re, w.im) > 4.2) {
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

    const basePaths = buildGrid(1.0, 2.25, tLow, tHigh, wcx, wcy, wScale);
    const extPaths = sigmaMin < 1.0 ? buildGrid(sigmaMin, 1.0, tLow, tHigh, wcx, wcy, wScale) : [];

    // Mapped Critical Line ζ(1/2 + it) in Forest Pine when σ_min <= 0.5
    let critLinePath = '';
    if (sigmaMin <= 0.5) {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 54; i++) {
        const tVal = tLow + (i / 54) * (tHigh - tLow);
        const w = zeta(c(0.5, tVal));
        if (Number.isFinite(w.re) && Number.isFinite(w.im)) {
          pts.push({ x: wcx + w.re * wScale, y: cyClamp(wcy - w.im * wScale) });
        }
      }
      critLinePath = pointsToPath(pts);
    }

    // Center 3D |ζ(s)| Landscape (when toggled to '3d')
    const surf3D = (() => {
      const scx = 935;
      const scy = 635;
      const sLo = Math.min(0.2, sigmaMin);
      const sHi = 2.2;
      const tLo3 = -0.4;
      const tHi3 = 4.6;
      const proj = (s: number, t: number, z: number) =>
        project3D(
          ((s - (sLo + sHi) / 2) / ((sHi - sLo) / 2)) * 1.05,
          ((t - (tLo3 + tHi3) / 2) / ((tHi3 - tLo3) / 2)) * 1.05,
          z,
          saddleCam.yaw,
          saddleCam.pitch,
          scx,
          scy,
          178,
          82,
        );
      const evalH = (s: number, t: number) => {
        const dPole = Math.hypot(s - 1, t);
        if (dPole < 0.24) return 2.55;
        const w = zeta(c(s, t));
        const m = Number.isFinite(w.re) && Number.isFinite(w.im) ? Math.hypot(w.re, w.im) : 2.55;
        return Math.min(2.55, m * 0.72);
      };
      const nx = 11;
      const nt = 11;
      const quads: Array<{ d: string; isBase: boolean; isPole: boolean; depth: number }> = [];
      for (let ix = 0; ix < nx; ix++) {
        const s0 = sLo + (ix / nx) * (sHi - sLo);
        const s1 = sLo + ((ix + 1) / nx) * (sHi - sLo);
        const sMid = (s0 + s1) * 0.5;
        if (sMid < sigmaMin - 0.05) continue;
        for (let it = 0; it < nt; it++) {
          const t0 = tLo3 + (it / nt) * (tHi3 - tLo3);
          const t1 = tLo3 + ((it + 1) / nt) * (tHi3 - tLo3);
          const tMid = (t0 + t1) * 0.5;
          const p00 = proj(s0, t0, evalH(s0, t0));
          const p10 = proj(s1, t0, evalH(s1, t0));
          const p11 = proj(s1, t1, evalH(s1, t1));
          const p01 = proj(s0, t1, evalH(s0, t1));
          quads.push({
            d: `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`,
            isBase: sMid >= 1.0,
            isPole: Math.hypot(sMid - 1, tMid) < 0.42,
            depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
          });
        }
      }
      quads.sort((a, b) => a.depth - b.depth);
      const f00 = proj(sLo, tLo3, 0);
      const f10 = proj(sHi, tLo3, 0);
      const f11 = proj(sHi, tHi3, 0);
      const f01 = proj(sLo, tHi3, 0);
      const floorPath = `M ${f00.x.toFixed(1)} ${f00.y.toFixed(1)} L ${f10.x.toFixed(1)} ${f10.y.toFixed(1)} L ${f11.x.toFixed(1)} ${f11.y.toFixed(1)} L ${f01.x.toFixed(1)} ${f01.y.toFixed(1)} Z`;
      const seamPts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 24; i++) {
        const tv = 0.42 + (i / 24) * (tHi3 - 0.42);
        seamPts.push(proj(1.0, tv, evalH(1.0, tv)));
      }
      const poleTip = proj(1.0, 0, 2.55);
      return { quads, floorPath, seamPath: pointsToPath(seamPts), poleTip };
    })();

    // Right Seam Loupe centered on zeta(1 + i*seamT)
    const zSeam = zeta(c(1.0, seamT));
    const lcx = 1570;
    const lcy = 505;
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
    let loupeSeamLine = '';
    for (let ds = -0.35; ds <= 0.351; ds += 0.175) {
      const sVal = 1.0 + ds;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 20; i++) {
        const dt = -0.35 + (i / 20) * 0.7;
        const w = zeta(c(sVal, seamT + dt));
        pts.push({ x: lcx + (w.re - zSeam.re) * lScale, y: lcy - (w.im - zSeam.im) * lScale });
      }
      const pathD = pointsToPath(pts);
      if (Math.abs(ds) < 0.01) loupeSeamLine = pathD;
      else if (ds > 0) loupeBase.push(pathD);
      else loupeExt.push(pathD);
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

    // Live 90.0° right-angle corner proof at ζ(1 + i*seamT)
    const dh = 1e-4;
    const wDs = zeta(c(1.0 + dh, seamT));
    const wDt = zeta(c(1.0, seamT + dh));
    const d1 = { x: wDs.re - zSeam.re, y: -(wDs.im - zSeam.im) };
    const d2 = { x: wDt.re - zSeam.re, y: -(wDt.im - zSeam.im) };
    const l1 = Math.hypot(d1.x, d1.y) || 1;
    const l2 = Math.hypot(d2.x, d2.y) || 1;
    const u1 = { x: d1.x / l1, y: d1.y / l1 };
    const u2 = { x: d2.x / l2, y: d2.y / l2 };
    const seamAngleDeg = (Math.acos(Math.max(-1, Math.min(1, u1.x * u2.x + u1.y * u2.y))) * 180) / Math.PI;
    const sq = 22;
    const loupeCornerD = `M ${(lcx + u1.x * sq).toFixed(1)} ${(lcy + u1.y * sq).toFixed(1)} L ${(lcx + (u1.x + u2.x) * sq).toFixed(1)} ${(lcy + (u1.y + u2.y) * sq).toFixed(1)} L ${(lcx + u2.x * sq).toFixed(1)} ${(lcy + u2.y * sq).toFixed(1)}`;

    return {
      sigmaMin,
      seamT,
      zSeam,
      sGridBase,
      sGridExt,
      sZoomBox,
      basePaths,
      extPaths,
      critLinePath,
      surf3D,
      loupeBase,
      loupeExt,
      loupeSeamLine,
      loupeCornerD,
      seamAngleDeg,
      sWallX: toSx(1.0),
      sCritX: toSx(0.5),
      sZeroX: toSx(0),
      sMinX: toSx(sigmaMin),
      sZeroY,
      seamY: toSy(seamT),
      wcx,
      wcy,
      wSeamX: wcx + zSeam.re * wScale,
      wSeamY: wcy - zSeam.im * wScale,
    };
  }, [params.contMin, params.t, saddleCam]);

  function cyClamp(y: number): number {
    return Math.max(100, Math.min(980, y));
  }

  const topology = (
    <>
      {levelNumber === 21 && (
        <>
          <defs>
            <clipPath id="l21-w-clip">
              <rect x="636" y="232" width="588" height="572" rx="4" />
            </clipPath>
          </defs>
          <g data-id="z-grid-panel">
            <rect x="60" y="170" width="500" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            {l21Math.zGridLines.map((v) => (
              <g key={`l21-g-${v}`}>
                <line
                  x1={l21Math.zcx - 1.2 * l21Math.zScale}
                  y1={l21Math.zcy - v * l21Math.zScale}
                  x2={l21Math.zcx + 1.2 * l21Math.zScale}
                  y2={l21Math.zcy - v * l21Math.zScale}
                  stroke="#1D4E89"
                  strokeOpacity={v === 0 ? 0.72 : 0.34}
                  strokeWidth={v === 0 ? 2.6 : 1.7}
                />
                <line
                  x1={l21Math.zcx + v * l21Math.zScale}
                  y1={l21Math.zcy - 1.2 * l21Math.zScale}
                  x2={l21Math.zcx + v * l21Math.zScale}
                  y2={l21Math.zcy + 1.2 * l21Math.zScale}
                  stroke="#2D6A4F"
                  strokeOpacity={v === 0 ? 0.72 : 0.34}
                  strokeWidth={v === 0 ? 2.6 : 1.7}
                />
              </g>
            ))}
            <circle cx={l21Math.landmarks.zOne.x} cy={l21Math.landmarks.zOne.y} r="6.5" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2" />
            <circle cx={l21Math.landmarks.zI.x} cy={l21Math.landmarks.zI.y} r="6.5" fill="#2D6A4F" stroke="#FCFBF7" strokeWidth="2" />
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
            <rect
              x={l21Math.zCellRect.x}
              y={l21Math.zCellRect.y + l21Math.zCellRect.h - 14}
              width="14"
              height="14"
              fill="none"
              stroke="#B07D2B"
              strokeWidth="2"
            />
            <circle cx={l21Math.landmarks.zCorner.x} cy={l21Math.landmarks.zCorner.y} r="5.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="1.8" />
          </g>
          <g data-id="w-fabric-panel">
            <rect x="630" y="170" width="600" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="650" y1={l21Math.wcy} x2="1210" y2={l21Math.wcy} stroke="#E4DEC9" strokeWidth="1.5" />
            <line x1={l21Math.wcx} y1="230" x2={l21Math.wcx} y2="810" stroke="#E4DEC9" strokeWidth="1.5" />
            <circle cx={l21Math.landmarks.wOne.x} cy={l21Math.landmarks.wOne.y} r="6.5" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2" />
            <circle cx={l21Math.landmarks.wI.x} cy={l21Math.landmarks.wI.y} r="6.5" fill="#2D6A4F" stroke="#FCFBF7" strokeWidth="2" />
          </g>
          <g data-id="shear-ghost" clipPath="url(#l21-w-clip)">
            {l21Math.shearContrast > 0.01 && (
              <path
                d={l21Math.shearCellPath}
                fill="#C0392B"
                fillOpacity="0.11"
                stroke="#C0392B"
                strokeWidth="2.6"
                strokeDasharray="6 4"
              />
            )}
          </g>
          <g data-id="w-cell" clipPath="url(#l21-w-clip)">
            <path d={l21Math.wCellPath} fill="#B07D2B" fillOpacity="0.28" stroke="#B07D2B" strokeWidth="3.5" />
            <line x1={l21Math.cornerPx.x} y1={l21Math.cornerPx.y} x2={l21Math.uhEnd.x} y2={l21Math.uhEnd.y} stroke="#1D4E89" strokeWidth="3" />
            <line x1={l21Math.cornerPx.x} y1={l21Math.cornerPx.y} x2={l21Math.uvEnd.x} y2={l21Math.uvEnd.y} stroke="#2D6A4F" strokeWidth="3" />
            <path d={l21Math.cornerBoxD} fill="none" stroke="#B07D2B" strokeWidth="2.2" />
            <circle cx={l21Math.landmarks.wCorner.x} cy={l21Math.landmarks.wCorner.y} r="5.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="1.8" />
          </g>
          <g
            data-id="saddle-u-panel"
            style={{ cursor: 'grab', touchAction: 'none' }}
            onPointerDown={handleSaddlePointerDown}
            onPointerMove={handleSaddlePointerMove}
            onPointerUp={handleSaddlePointerUp}
            onPointerCancel={handleSaddlePointerUp}
          >
            <rect x="1275" y="170" width="585" height="356" rx="6" fill="#FCFBF7" stroke="#1D4E89" strokeOpacity="0.45" strokeWidth="2.2" />
            <path d={l21Math.saddleU.floorPath} fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="1.4" />
            {l21Math.saddleU.floorContours.map((d, idx) => (
              <path key={`su-fc-${idx}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="3 3" />
            ))}
            {l21Math.saddleU.quads.map((q, idx) => (
              <path
                key={`su-q-${idx}`}
                d={q.d}
                fill="#1D4E89"
                fillOpacity={q.avgZ >= 0 ? 0.14 + Math.min(0.22, q.avgZ * 0.2) : 0.08}
                stroke="#1D4E89"
                strokeOpacity="0.58"
                strokeWidth="1.15"
              />
            ))}
            <line x1={l21Math.saddleU.pinFloor.x} y1={l21Math.saddleU.pinFloor.y} x2={l21Math.saddleU.pinTop.x} y2={l21Math.saddleU.pinTop.y} stroke="#B07D2B" strokeWidth="2" strokeDasharray="3 2" />
            <circle cx={l21Math.saddleU.pinFloor.x} cy={l21Math.saddleU.pinFloor.y} r="4" fill="#B07D2B" fillOpacity="0.5" />
            <circle cx={l21Math.saddleU.pinTop.x} cy={l21Math.saddleU.pinTop.y} r="6" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="1.8" />
          </g>
          <g
            data-id="saddle-v-panel"
            style={{ cursor: 'grab', touchAction: 'none' }}
            onPointerDown={handleSaddlePointerDown}
            onPointerMove={handleSaddlePointerMove}
            onPointerUp={handleSaddlePointerUp}
            onPointerCancel={handleSaddlePointerUp}
          >
            <rect x="1275" y="544" width="585" height="366" rx="6" fill="#FCFBF7" stroke="#2D6A4F" strokeOpacity="0.45" strokeWidth="2.2" />
            <path d={l21Math.saddleV.floorPath} fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="1.4" />
            {l21Math.saddleV.floorContours.map((d, idx) => (
              <path key={`sv-fc-${idx}`} d={d} fill="none" stroke="#2D6A4F" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="3 3" />
            ))}
            {l21Math.saddleV.quads.map((q, idx) => (
              <path
                key={`sv-q-${idx}`}
                d={q.d}
                fill="#2D6A4F"
                fillOpacity={q.avgZ >= 0 ? 0.14 + Math.min(0.22, q.avgZ * 0.2) : 0.08}
                stroke="#2D6A4F"
                strokeOpacity="0.58"
                strokeWidth="1.15"
              />
            ))}
            <line x1={l21Math.saddleV.pinFloor.x} y1={l21Math.saddleV.pinFloor.y} x2={l21Math.saddleV.pinTop.x} y2={l21Math.saddleV.pinTop.y} stroke="#B07D2B" strokeWidth="2" strokeDasharray="3 2" />
            <circle cx={l21Math.saddleV.pinFloor.x} cy={l21Math.saddleV.pinFloor.y} r="4" fill="#B07D2B" fillOpacity="0.5" />
            <circle cx={l21Math.saddleV.pinTop.x} cy={l21Math.saddleV.pinTop.y} r="6" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="1.8" />
          </g>
        </>
      )}

      {levelNumber === 22 && (
        <>
          <defs>
            <clipPath id="l22-flow-clip">
              <rect x="61" y="232" width="538" height="568" rx="4" />
            </clipPath>
          </defs>
          <g data-id="flow-panel">
            <rect x="55" y="170" width="550" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <g clipPath="url(#l22-flow-clip)">
              {l22Math.uContours.map((d, i) => (
                <path key={`l22-uc-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity={i === 3 ? 0.62 : 0.30} strokeWidth={i === 3 ? 2.6 : 1.6} strokeDasharray={i === 3 ? undefined : '4 3'} />
              ))}
              {l22Math.vContours.map((d, i) => (
                <path key={`l22-vc-${i}`} d={d} fill="none" stroke="#2D6A4F" strokeOpacity={i === 3 ? 0.62 : 0.30} strokeWidth={i === 3 ? 2.6 : 1.6} strokeDasharray={i === 3 ? undefined : '4 3'} />
              ))}
            </g>
          </g>
          <g data-id="probe-ring">
            <circle cx={l22Math.lcx} cy={l22Math.lcy} r="148" fill="none" stroke="#5E5A52" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="6 4" />
            <circle cx={l22Math.lcx} cy={l22Math.lcy} r="7" fill="#1A1917" />
          </g>
          <g data-id="cart-steps" data-origin="330 535">
            {/* Explicit Cartesian East (Δx) and North (iΔy) infinitesimal basis steps */}
            <line x1={l22Math.lcx} y1={l22Math.lcy} x2={l22Math.lcx + 132} y2={l22Math.lcy} stroke="#1A1917" strokeWidth="3.4" strokeDasharray="5 3" />
            <circle cx={l22Math.lcx + 132} cy={l22Math.lcy} r="5.5" fill="#1A1917" stroke="#FCFBF7" strokeWidth="1.8" />
            <line x1={l22Math.lcx} y1={l22Math.lcy} x2={l22Math.lcx} y2={l22Math.lcy - 132} stroke="#1A1917" strokeWidth="3.4" strokeDasharray="5 3" />
            <circle cx={l22Math.lcx} cy={l22Math.lcy - 132} r="5.5" fill="#1A1917" stroke="#FCFBF7" strokeWidth="1.8" />
          </g>
          <g data-id="probe-ray" data-origin="330 535">
            {/* Polar approach step Δz = h·e^{iθ} with subtle Cartesian projection legs */}
            <line x1={l22Math.lcx} y1={l22Math.lcy} x2={l22Math.probeEnd.x} y2={l22Math.lcy} stroke="#7A7366" strokeOpacity="0.55" strokeWidth="1.8" strokeDasharray="3 3" />
            <line x1={l22Math.probeEnd.x} y1={l22Math.lcy} x2={l22Math.probeEnd.x} y2={l22Math.probeEnd.y} stroke="#7A7366" strokeOpacity="0.55" strokeWidth="1.8" strokeDasharray="3 3" />
            <line x1={l22Math.lcx} y1={l22Math.lcy} x2={l22Math.probeEnd.x} y2={l22Math.probeEnd.y} stroke="#B07D2B" strokeWidth="3.5" />
            <circle cx={l22Math.probeEnd.x} cy={l22Math.probeEnd.y} r="7" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2" />
          </g>
          <g data-id="grad-vectors" data-origin="330 535">
            <path d={l22Math.gradArcD} fill="none" stroke={l22Math.isAnalytic ? '#B07D2B' : '#C0392B'} strokeWidth="3.5" />
            <line x1={l22Math.lcx} y1={l22Math.lcy} x2={l22Math.guEnd.x} y2={l22Math.guEnd.y} stroke="#1D4E89" strokeWidth="5.5" markerEnd="url(#arrow-blue)" />
            <line x1={l22Math.lcx} y1={l22Math.lcy} x2={l22Math.gvEnd.x} y2={l22Math.gvEnd.y} stroke="#2D6A4F" strokeWidth="5.5" markerEnd="url(#arrow-pine)" />
            <circle cx={l22Math.guEnd.x} cy={l22Math.guEnd.y} r="6" fill="#1D4E89" />
            <circle cx={l22Math.gvEnd.x} cy={l22Math.gvEnd.y} r="6" fill="#2D6A4F" />
          </g>
          <g
            data-id="l22-saddle-u"
            style={{ cursor: 'grab', touchAction: 'none' }}
            onPointerDown={handleSaddlePointerDown}
            onPointerMove={handleSaddlePointerMove}
            onPointerUp={handleSaddlePointerUp}
            onPointerCancel={handleSaddlePointerUp}
          >
            <rect x="635" y="170" width="450" height="356" rx="6" fill="#FCFBF7" stroke={l22Math.isAnalytic ? '#1D4E89' : '#C0392B'} strokeOpacity="0.55" strokeWidth="2.2" />
            <path d={l22Math.saddleU.floorPath} fill="#EFECE3" fillOpacity="0.5" stroke="#D8D2C5" strokeWidth="1.3" />
            {l22Math.saddleU.quads.map((q, idx) => (
              <path
                key={`l22-su-${idx}`}
                d={q.d}
                fill={l22Math.isAnalytic ? '#1D4E89' : '#C0392B'}
                fillOpacity={q.avgZ >= 0 ? 0.14 + Math.min(0.22, q.avgZ * 0.22) : 0.08}
                stroke={l22Math.isAnalytic ? '#1D4E89' : '#C0392B'}
                strokeOpacity="0.58"
                strokeWidth="1.1"
              />
            ))}
            <line x1={l22Math.saddleU.pinFloor.x} y1={l22Math.saddleU.pinFloor.y} x2={l22Math.saddleU.pinTop.x} y2={l22Math.saddleU.pinTop.y} stroke="#B07D2B" strokeWidth="2" strokeDasharray="3 2" />
            <circle cx={l22Math.saddleU.pinTop.x} cy={l22Math.saddleU.pinTop.y} r="5.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="1.6" />
          </g>
          <g
            data-id="l22-saddle-v"
            style={{ cursor: 'grab', touchAction: 'none' }}
            onPointerDown={handleSaddlePointerDown}
            onPointerMove={handleSaddlePointerMove}
            onPointerUp={handleSaddlePointerUp}
            onPointerCancel={handleSaddlePointerUp}
          >
            <rect x="635" y="544" width="450" height="366" rx="6" fill="#FCFBF7" stroke="#2D6A4F" strokeOpacity="0.5" strokeWidth="2.2" />
            <path d={l22Math.saddleV.floorPath} fill="#EFECE3" fillOpacity="0.5" stroke="#D8D2C5" strokeWidth="1.3" />
            {l22Math.saddleV.quads.map((q, idx) => (
              <path
                key={`l22-sv-${idx}`}
                d={q.d}
                fill="#2D6A4F"
                fillOpacity={q.avgZ >= 0 ? 0.14 + Math.min(0.22, q.avgZ * 0.22) : 0.08}
                stroke="#2D6A4F"
                strokeOpacity="0.58"
                strokeWidth="1.1"
              />
            ))}
            <line x1={l22Math.saddleV.pinFloor.x} y1={l22Math.saddleV.pinFloor.y} x2={l22Math.saddleV.pinTop.x} y2={l22Math.saddleV.pinTop.y} stroke="#B07D2B" strokeWidth="2" strokeDasharray="3 2" />
            <circle cx={l22Math.saddleV.pinTop.x} cy={l22Math.saddleV.pinTop.y} r="5.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="1.6" />
          </g>
          <g data-id="saddle-grads">
            {/* 3D uphill gradient ∇u climbing along saddle u + white halo for crisp contrast */}
            <line x1={l22Math.saddleU.pinFloor.x} y1={l22Math.saddleU.pinFloor.y} x2={l22Math.saddleU.gradFloorEnd.x} y2={l22Math.saddleU.gradFloorEnd.y} stroke="#1D4E89" strokeOpacity="0.45" strokeWidth="2.6" strokeDasharray="4 3" />
            <line x1={l22Math.saddleU.pinTop.x} y1={l22Math.saddleU.pinTop.y} x2={l22Math.saddleU.gradTopEnd.x} y2={l22Math.saddleU.gradTopEnd.y} stroke="#FCFBF7" strokeWidth="8.5" strokeLinecap="round" />
            <line x1={l22Math.saddleU.pinTop.x} y1={l22Math.saddleU.pinTop.y} x2={l22Math.saddleU.gradTopEnd.x} y2={l22Math.saddleU.gradTopEnd.y} stroke="#1D4E89" strokeWidth="5" markerEnd="url(#arrow-blue)" />
            {/* 3D uphill gradient ∇v climbing along saddle v + white halo for crisp contrast */}
            <line x1={l22Math.saddleV.pinFloor.x} y1={l22Math.saddleV.pinFloor.y} x2={l22Math.saddleV.gradFloorEnd.x} y2={l22Math.saddleV.gradFloorEnd.y} stroke="#2D6A4F" strokeOpacity="0.45" strokeWidth="2.6" strokeDasharray="4 3" />
            <line x1={l22Math.saddleV.pinTop.x} y1={l22Math.saddleV.pinTop.y} x2={l22Math.saddleV.gradTopEnd.x} y2={l22Math.saddleV.gradTopEnd.y} stroke="#FCFBF7" strokeWidth="8.5" strokeLinecap="round" />
            <line x1={l22Math.saddleV.pinTop.x} y1={l22Math.saddleV.pinTop.y} x2={l22Math.saddleV.gradTopEnd.x} y2={l22Math.saddleV.gradTopEnd.y} stroke="#2D6A4F" strokeWidth="5" markerEnd="url(#arrow-pine)" />
          </g>
          <g data-id="deriv-panel">
            <rect x="1155" y="170" width="705" height="740" rx="6" fill="#FCFBF7" stroke={l22Math.isAnalytic ? '#2D6A4F' : '#C0392B'} strokeWidth="2.5" />
            <line x1="1185" y1="540" x2="1830" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1={l22Math.wcx} y1="210" x2={l22Math.wcx} y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="deriv-vec" data-origin="1495 540">
            <line x1={l22Math.wcx} y1={l22Math.wcy} x2={l22Math.derivEnd.x} y2={l22Math.derivEnd.y} stroke="#B07D2B" strokeWidth="5" markerEnd="url(#arrow-brass)" />
            <circle cx={l22Math.derivEnd.x} cy={l22Math.derivEnd.y} r="8" fill="#B07D2B" />
          </g>
        </>
      )}

      {levelNumber === 23 && (
        <>
          <defs>
            <clipPath id="l23-z-clip">
              <rect x="74" y="174" width="482" height="732" rx="4" />
            </clipPath>
            <clipPath id="l23-w-clip">
              <rect x="634" y="174" width="602" height="732" rx="4" />
            </clipPath>
            <clipPath id="l23-loupe-clip">
              <circle cx="1570" cy="510" r="203" />
            </clipPath>
          </defs>
          <g data-id="z-amp-panel">
            <rect x="70" y="170" width="490" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <g clipPath="url(#l23-z-clip)">
              {l23Math.zGridH.map((d, i) => (
                <path key={`l23-zh-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
              {l23Math.zGridV.map((d, i) => (
                <path key={`l23-zv-${i}`} d={d} fill="none" stroke="#2D6A4F" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
            </g>
            <line x1="95" y1="530" x2="535" y2="530" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="315" y1="210" x2="315" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="z-micro-sq">
            <path d={l23Math.zSqPath} fill="#1D4E89" fillOpacity="0.18" stroke="#8C867B" strokeWidth="2" />
            {/* Color-coded basis edges: Δx (Prussian Blue) and iΔy (Forest Pine) */}
            <line x1={l23Math.zSqPts[0].x} y1={l23Math.zSqPts[0].y} x2={l23Math.zSqPts[1].x} y2={l23Math.zSqPts[1].y} stroke="#1D4E89" strokeWidth="4" />
            <line x1={l23Math.zSqPts[0].x} y1={l23Math.zSqPts[0].y} x2={l23Math.zSqPts[3].x} y2={l23Math.zSqPts[3].y} stroke="#2D6A4F" strokeWidth="4" />
            <circle cx={l23Math.zDot.x} cy={l23Math.zDot.y} r="5.5" fill="#1D4E89" />
          </g>
          <g data-id="w-amp-panel">
            <rect x="630" y="170" width="610" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <g clipPath="url(#l23-w-clip)">
              {l23Math.wGridH.map((d, i) => (
                <path key={`l23-wh-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.18" strokeWidth="1.4" />
              ))}
              {l23Math.wGridV.map((d, i) => (
                <path key={`l23-wv-${i}`} d={d} fill="none" stroke="#2D6A4F" strokeOpacity="0.18" strokeWidth="1.4" />
              ))}
            </g>
            <line x1="660" y1="530" x2="1210" y2="530" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="935" y1="210" x2="935" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="w-micro-sq">
            <path d={l23Math.wSqPath} fill={l23Math.isAnalytic ? '#B07D2B' : '#C0392B'} fillOpacity="0.22" stroke={l23Math.isAnalytic ? '#B07D2B' : '#C0392B'} strokeWidth="2.5" />
            <line x1={l23Math.wSqPts[0].x} y1={l23Math.wSqPts[0].y} x2={l23Math.wSqPts[1].x} y2={l23Math.wSqPts[1].y} stroke="#1D4E89" strokeWidth="4" />
            <line x1={l23Math.wSqPts[0].x} y1={l23Math.wSqPts[0].y} x2={l23Math.wSqPts[3].x} y2={l23Math.wSqPts[3].y} stroke="#2D6A4F" strokeWidth="4" />
            <circle cx={l23Math.wDot.x} cy={l23Math.wDot.y} r="5.5" fill={l23Math.isAnalytic ? '#B07D2B' : '#C0392B'} />
          </g>
          <g data-id="amp-loupe">
            <rect x="1290" y="170" width="560" height="740" rx="6" fill="#FCFBF7" stroke={l23Math.isAnalytic ? '#B07D2B' : '#C0392B'} strokeWidth="2.5" />
            <circle cx="1570" cy="510" r="205" fill="#F7F4EC" stroke={l23Math.isAnalytic ? '#B07D2B' : '#C0392B'} strokeWidth="3.5" />
            <line x1="1365" y1="510" x2="1775" y2="510" stroke="#D8D2C5" strokeWidth="1.5" strokeDasharray="6 6" />
            <line x1="1570" y1="305" x2="1570" y2="715" stroke="#D8D2C5" strokeWidth="1.5" strokeDasharray="6 6" />
          </g>
        </>
      )}

      {levelNumber === 24 && (
        <>
          <defs>
            <clipPath id="l24-z-clip">
              <rect x="114" y="174" width="652" height="732" rx="4" />
            </clipPath>
            <clipPath id="l24-w-clip">
              <rect x="1014" y="174" width="772" height="608" rx="4" />
            </clipPath>
          </defs>
          <g data-id="prot-z-panel">
            <rect x="110" y="170" width="660" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <g clipPath="url(#l24-z-clip)">
              {l24Math.zGridH.map((d, i) => (
                <path key={`l24-zh-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
              {l24Math.zGridV.map((d, i) => (
                <path key={`l24-zv-${i}`} d={d} fill="none" stroke="#2D6A4F" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
              {/* Active orthogonal roads through z0 */}
              <line x1="120" y1={l24Math.zy} x2="760" y2={l24Math.zy} stroke="#1D4E89" strokeOpacity="0.45" strokeWidth="2.4" strokeDasharray="6 4" />
              <line x1={l24Math.zx} y1="180" x2={l24Math.zx} y2="900" stroke="#2D6A4F" strokeOpacity="0.45" strokeWidth="2.4" strokeDasharray="6 4" />
            </g>
            <line x1="150" y1="550" x2="730" y2="550" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="430" y1="210" x2="430" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="prot-z-arms">
            <line x1={l24Math.zx} y1={l24Math.zy} x2={l24Math.zx + 125} y2={l24Math.zy} stroke="#1D4E89" strokeWidth="5" markerEnd="url(#arrow-blue)" />
            <line x1={l24Math.zx} y1={l24Math.zy} x2={l24Math.zx} y2={l24Math.zy - 125} stroke="#2D6A4F" strokeWidth="5" markerEnd="url(#arrow-pine)" />
            <rect x={l24Math.zx} y={l24Math.zy - 24} width="24" height="24" fill="none" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx={l24Math.zx} cy={l24Math.zy} r="7" fill="#1A1917" />
          </g>
          <g data-id="prot-w-panel">
            <rect x="1010" y="170" width="780" height="740" rx="6" fill="#FCFBF7" stroke={l24Math.isRightAngle ? '#2D6A4F' : '#C0392B'} strokeWidth="2.5" />
            <g clipPath="url(#l24-w-clip)">
              {l24Math.wGridH.map((d, i) => (
                <path key={`l24-wh-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
              {l24Math.wGridV.map((d, i) => (
                <path key={`l24-wv-${i}`} d={d} fill="none" stroke="#2D6A4F" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
              {/* Exact mapped parabolas crossing at w0 */}
              <path d={l24Math.activeWCurveH} fill="none" stroke="#1D4E89" strokeOpacity="0.52" strokeWidth="2.6" strokeDasharray="6 4" />
              <path d={l24Math.activeWCurveV} fill="none" stroke="#2D6A4F" strokeOpacity="0.52" strokeWidth="2.6" strokeDasharray="6 4" />
            </g>
            <line x1="1050" y1="530" x2="1750" y2="530" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="1390" y1="210" x2="1390" y2="770" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="prot-w-arms">
            <line x1={l24Math.wx} y1={l24Math.wy} x2={l24Math.wArm1.x} y2={l24Math.wArm1.y} stroke="#1D4E89" strokeWidth="5" markerEnd="url(#arrow-blue)" />
            <line x1={l24Math.wx} y1={l24Math.wy} x2={l24Math.wArm2.x} y2={l24Math.wArm2.y} stroke="#2D6A4F" strokeWidth="5" markerEnd="url(#arrow-pine)" />
            <circle cx={l24Math.wx} cy={l24Math.wy} r="7" fill={l24Math.isRightAngle ? '#B07D2B' : '#C0392B'} />
          </g>
          <g data-id="prot-readout">
            <rect x="1060" y="790" width="680" height="84" rx="4" fill="#EFECE3" stroke={l24Math.isRightAngle ? '#2D6A4F' : '#C0392B'} strokeWidth="2" />
          </g>
        </>
      )}

      {levelNumber === 25 && (
        <>
          <defs>
            <clipPath id="l25-z-clip">
              <rect x="114" y="174" width="652" height="732" rx="4" />
            </clipPath>
            <clipPath id="l25-w-clip">
              <rect x="1014" y="174" width="772" height="732" rx="4" />
            </clipPath>
          </defs>
          <g data-id="branch-z-panel">
            <rect x="110" y="170" width="660" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <g clipPath="url(#l25-z-clip)">
              {l25Math.zGridH.map((d, i) => (
                <path key={`l25-zh-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
              {l25Math.zGridV.map((d, i) => (
                <path key={`l25-zv-${i}`} d={d} fill="none" stroke="#2D6A4F" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
            </g>
            <line x1="150" y1="550" x2="730" y2="550" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="430" y1="210" x2="430" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="branch-origin">
            <circle cx="430" cy="550" r="14" fill="#C0392B" fillOpacity="0.2" stroke="#C0392B" strokeWidth="3.5" />
            <circle cx={l25Math.zx0} cy={l25Math.zy0} r="7" fill="#1D4E89" />
          </g>
          <g data-id="branch-w-panel">
            <rect x="1010" y="170" width="780" height="740" rx="6" fill="#FCFBF7" stroke={l25Math.isBroken ? '#C0392B' : '#2D6A4F'} strokeWidth="2.5" />
            <g clipPath="url(#l25-w-clip)">
              {l25Math.wGridH.map((d, i) => (
                <path key={`l25-wh-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
              {l25Math.wGridV.map((d, i) => (
                <path key={`l25-wv-${i}`} d={d} fill="none" stroke="#2D6A4F" strokeOpacity="0.16" strokeWidth="1.4" />
              ))}
            </g>
            <line x1="1050" y1="550" x2="1750" y2="550" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="1390" y1="210" x2="1390" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
        </>
      )}

      {levelNumber === 26 && (
        <>
          <defs>
            <clipPath id="l26-map-clip">
              <rect x="64" y="174" width="512" height="732" rx="4" />
            </clipPath>
            <clipPath id="l26-saddle-clip">
              <rect x="614" y="226" width="592" height="632" rx="4" />
            </clipPath>
          </defs>
          <g data-id="harm-map">
            <rect x="60" y="170" width="520" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <g clipPath="url(#l26-map-clip)">
              {/* Diagonal zero-level asymptotes y = ±x */}
              <line x1="70" y1="290" x2="570" y2="790" stroke="#8C867B" strokeOpacity="0.35" strokeWidth="1.8" strokeDasharray="5 5" />
              <line x1="70" y1="790" x2="570" y2="290" stroke="#8C867B" strokeOpacity="0.35" strokeWidth="1.8" strokeDasharray="5 5" />
              {/* Exact hyperbola contours u = x^2 - y^2 > 0 (Prussian Blue) and u < 0 (Vermilion dashed) */}
              {l26Math.posContours.map((d, i) => (
                <path key={`l26-pos-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.32" strokeWidth="2" />
              ))}
              {l26Math.negContours.map((d, i) => (
                <path key={`l26-neg-${i}`} d={d} fill="none" stroke="#C0392B" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="5 4" />
              ))}
            </g>
            <line x1="85" y1="540" x2="555" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="320" y1="210" x2="320" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="harm-ring" clipPath="url(#l26-map-clip)">
            <circle cx={l26Math.ringCx} cy={l26Math.ringCy} r={l26Math.ringR} fill="#B07D2B" fillOpacity="0.12" stroke="#B07D2B" strokeWidth="3.5" />
          </g>
          <g data-id="harm-center">
            <circle cx={l26Math.ringCx} cy={l26Math.ringCy} r="8.5" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2.5" />
          </g>
          <g
            data-id="harm-saddle"
            style={{ cursor: 'grab' }}
            onPointerDown={handleSaddlePointerDown}
            onPointerMove={handleSaddlePointerMove}
            onPointerUp={handleSaddlePointerUp}
            onPointerCancel={handleSaddlePointerUp}
          >
            <rect x="610" y="170" width="600" height="740" rx="6" fill="#FCFBF7" stroke="#1D4E89" strokeOpacity="0.55" strokeWidth="2.5" />
            <g clipPath="url(#l26-saddle-clip)">
              {/* Projected floor boundary & sampling ring shadow */}
              <path d={l26Math.saddle.floorPath} fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
              <path d={l26Math.saddle.floorRingPath} fill="none" stroke="#B07D2B" strokeOpacity="0.45" strokeWidth="2.2" strokeDasharray="5 4" />
              {/* Painter's-sorted translucent 3D saddle mesh */}
              {l26Math.saddle.quads.map((q, i) => (
                <path
                  key={`l26-sq-${i}`}
                  d={q.d}
                  fill={q.avgZ >= 0 ? '#1D4E89' : '#C0392B'}
                  fillOpacity={q.avgZ >= 0 ? 0.1 + Math.min(0.24, Math.abs(q.avgZ) * 0.22) : 0.08 + Math.min(0.2, Math.abs(q.avgZ) * 0.18)}
                  stroke={q.avgZ >= 0 ? '#1D4E89' : '#C0392B'}
                  strokeOpacity="0.34"
                  strokeWidth="1.1"
                />
              ))}
              {/* Horizontal mean-height reference ring at z = u(z0) */}
              <path d={l26Math.saddle.meanRingPath} fill="#B07D2B" fillOpacity="0.08" stroke="#B07D2B" strokeWidth="2.6" strokeDasharray="6 4" />
              {/* Cardinal drop lines from surface ring to mean-height plane */}
              {l26Math.saddle.cardinalDrops.map((cd, i) => (
                <line
                  key={`l26-cd-${i}`}
                  x1={cd.x1}
                  y1={cd.y1}
                  x2={cd.x2}
                  y2={cd.y2}
                  stroke={cd.above ? '#1D4E89' : '#C0392B'}
                  strokeWidth="2.2"
                  strokeDasharray="3 2"
                />
              ))}
              {/* 3D lifted sampling ring riding directly on saddle surface */}
              {l26Math.saddle.surfSegs.map((s, i) => (
                <line
                  key={`l26-sr-${i}`}
                  x1={s.x1}
                  y1={s.y1}
                  x2={s.x2}
                  y2={s.y2}
                  stroke={s.above ? '#1D4E89' : '#C0392B'}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
              ))}
              {/* Center pin + vertical drop line to floor */}
              <line
                x1={l26Math.saddle.pinFloor.x}
                y1={l26Math.saddle.pinFloor.y}
                x2={l26Math.saddle.pinTop.x}
                y2={l26Math.saddle.pinTop.y}
                stroke="#B07D2B"
                strokeWidth="2.4"
                strokeDasharray="4 3"
              />
              <circle cx={l26Math.saddle.pinTop.x} cy={l26Math.saddle.pinTop.y} r="7.5" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2.2" />
            </g>
          </g>
          <g data-id="avg-panel">
            <rect x="1240" y="170" width="620" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => (
              <line key={`l26-tick-${frac}`} x1={l26Math.pxLeft + frac * l26Math.pxW} y1="250" x2={l26Math.pxLeft + frac * l26Math.pxW} y2="800" stroke="#D8D2C5" strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="4 4" />
            ))}
            <line x1={l26Math.pxLeft} y1="540" x2={l26Math.pxLeft + l26Math.pxW} y2="540" stroke="#8C857B" strokeWidth="1.8" />
          </g>
          <g data-id="avg-mean-line">
            <path d={l26Math.posLobePath} fill="#1D4E89" fillOpacity="0.14" />
            <path d={l26Math.negLobePath} fill="#C0392B" fillOpacity="0.14" />
            <line x1={l26Math.pxLeft} y1={l26Math.meanY} x2={l26Math.pxLeft + l26Math.pxW} y2={l26Math.meanY} stroke="#B07D2B" strokeWidth="3.5" strokeDasharray="8 5" />
          </g>
        </>
      )}

      {levelNumber === 27 && (
        <>
          <defs>
            <clipPath id="l27-disk-clip">
              <circle cx={l27Math.zcx} cy={l27Math.zcy} r={l27Math.diskR} />
            </clipPath>
            <clipPath id="l27-surf-clip">
              <rect x="614" y="226" width="592" height="632" rx="4" />
            </clipPath>
          </defs>
          <g data-id="mod-disk">
            <rect x="60" y="170" width="520" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="90" y1="540" x2="550" y2="540" stroke="#D8D2C5" strokeWidth="1.6" />
            <line x1="320" y1="210" x2="320" y2="870" stroke="#D8D2C5" strokeWidth="1.6" />
            <circle cx={l27Math.zcx} cy={l27Math.zcy} r={l27Math.diskR} fill="#1D4E89" fillOpacity="0.08" stroke="#1D4E89" strokeWidth="3.5" />
          </g>
          <g data-id="mod-contours" clipPath="url(#l27-disk-clip)">
            {/* True Cassini oval level contours of |z^2 + k| */}
            {l27Math.cassiniPaths.map((cp, i) => (
              <path key={`mc-${i}`} d={cp.d} fill="none" stroke="#B07D2B" strokeOpacity="0.55" strokeWidth="2.2" strokeDasharray="5 4" />
            ))}
            {/* Exact zeros ±i*sqrt(k) inside the disk */}
            {l27Math.zeros.map((pt, i) => (
              <circle key={`mz-${i}`} cx={pt.x} cy={pt.y} r="6.5" fill="#FCFBF7" stroke="#2D6A4F" strokeWidth="2.8" />
            ))}
          </g>
          <g data-id="mod-ascent">
            <line x1={l27Math.zcx} y1={l27Math.zcy} x2={l27Math.rayEnd.x} y2={l27Math.rayEnd.y} stroke="#C0392B" strokeWidth="4.5" markerEnd="url(#arrow-red)" />
            <circle cx={l27Math.rayEnd.x} cy={l27Math.rayEnd.y} r="6.5" fill="#C0392B" stroke="#FCFBF7" strokeWidth="2" />
          </g>
          <g
            data-id="mod-surface"
            style={{ cursor: 'grab' }}
            onPointerDown={handleSaddlePointerDown}
            onPointerMove={handleSaddlePointerMove}
            onPointerUp={handleSaddlePointerUp}
            onPointerCancel={handleSaddlePointerUp}
          >
            <rect x="610" y="170" width="600" height="740" rx="6" fill="#FCFBF7" stroke="#1D4E89" strokeOpacity="0.55" strokeWidth="2.5" />
            <g clipPath="url(#l27-surf-clip)">
              {/* Circular floor disk z = 0 + shadow of radial slice */}
              <path d={l27Math.surface.floorDiskPath} fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
              <path d={l27Math.surface.sliceFloorPath} fill="none" stroke="#C0392B" strokeOpacity="0.45" strokeWidth="2.2" strokeDasharray="5 4" />
              {/* Polar-ring painter's-sorted 3D modulus surface |z^2 + k| */}
              {l27Math.surface.quads.map((q, i) => {
                const isBowl = q.avgH < 0.36;
                return (
                  <path
                    key={`l27-sq-${i}`}
                    d={q.d}
                    fill={isBowl ? '#2D6A4F' : '#1D4E89'}
                    fillOpacity={isBowl ? 0.14 + (0.36 - q.avgH) * 0.45 : 0.08 + Math.min(0.28, q.avgH * 0.14)}
                    stroke={isBowl ? '#2D6A4F' : '#1D4E89'}
                    strokeOpacity="0.32"
                    strokeWidth="1.05"
                  />
                );
              })}
              {/* Elevated outer boundary rim |z| = 1.35 */}
              <path d={l27Math.surface.rimCurvePath} fill="none" stroke="#1D4E89" strokeOpacity="0.82" strokeWidth="2.6" />
              {/* Center saddle drop line + pin */}
              <line
                x1={l27Math.surface.centerFloorPt.x}
                y1={l27Math.surface.centerFloorPt.y}
                x2={l27Math.surface.centerTopPt.x}
                y2={l27Math.surface.centerTopPt.y}
                stroke="#B07D2B"
                strokeWidth="2.2"
                strokeDasharray="4 3"
              />
              <circle cx={l27Math.surface.centerTopPt.x} cy={l27Math.surface.centerTopPt.y} r="5.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="1.8" />
              {/* Exact zero-bowl pins touching floor z = 0 */}
              {l27Math.surface.zeros3D.map((zp, i) => (
                <circle key={`l27-z3d-${i}`} cx={zp.x} cy={zp.y} r="6.5" fill="#FCFBF7" stroke="#2D6A4F" strokeWidth="2.8" />
              ))}
              {/* 3D Vermilion radial ascent curve riding directly on surface to rim peak */}
              <line
                x1={l27Math.surface.rimFloorPt.x}
                y1={l27Math.surface.rimFloorPt.y}
                x2={l27Math.surface.rimPeakPt.x}
                y2={l27Math.surface.rimPeakPt.y}
                stroke="#C0392B"
                strokeOpacity="0.55"
                strokeWidth="2.2"
                strokeDasharray="4 3"
              />
              <path d={l27Math.surface.slicePath} fill="none" stroke="#C0392B" strokeWidth="4.2" strokeLinecap="round" />
              <circle cx={l27Math.surface.rimPeakPt.x} cy={l27Math.surface.rimPeakPt.y} r="7.5" fill="#C0392B" stroke="#FCFBF7" strokeWidth="2.2" />
            </g>
          </g>
          <g data-id="mod-profile-panel">
            <rect x="1240" y="170" width="620" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1={l27Math.pxLeft} y1="250" x2={l27Math.pxLeft} y2="780" stroke="#D8D2C5" strokeWidth="1.8" />
            <line x1={l27Math.pxLeft + l27Math.pxW} y1="250" x2={l27Math.pxLeft + l27Math.pxW} y2="780" stroke="#C0392B" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="5 4" />
            <line x1={l27Math.pxLeft} y1={l27Math.interiorY} x2={l27Math.pxLeft + l27Math.pxW} y2={l27Math.interiorY} stroke="#1D4E89" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 4" />
            <line x1={l27Math.pxLeft} y1="780" x2={l27Math.pxLeft + l27Math.pxW} y2="780" stroke="#8C857B" strokeWidth="2.5" />
          </g>
          <g data-id="mod-boundary-max">
            <path d={l27Math.profileFillPath} fill="#1D4E89" fillOpacity="0.1" />
            <line x1={l27Math.pxLeft} y1={l27Math.boundaryY} x2={l27Math.pxLeft + l27Math.pxW} y2={l27Math.boundaryY} stroke="#C0392B" strokeWidth="3" strokeDasharray="7 5" />
            <circle cx={l27Math.pxLeft + l27Math.pxW} cy={l27Math.boundaryY} r="9" fill="#C0392B" stroke="#FCFBF7" strokeWidth="2" />
          </g>
        </>
      )}

      {levelNumber === 28 && (
        <>
          <defs>
            <clipPath id="l28-volc-clip">
              <rect x="614" y="226" width="592" height="632" rx="4" />
            </clipPath>
            <clipPath id="l28-w-clip">
              <rect x="1244" y="174" width="612" height="732" rx="4" />
            </clipPath>
          </defs>
          <g data-id="pole-z-panel">
            <rect x="60" y="170" width="520" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            {[0.5, 1.0].map((rf) => (
              <circle key={`l28-zr-${rf}`} cx={l28Math.zcx} cy={l28Math.zcy} r={rf * 165} fill="none" stroke="#D8D2C5" strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="4 4" />
            ))}
            <line x1="90" y1="540" x2="550" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="320" y1="210" x2="320" y2="870" stroke="#D8D2C5" strokeWidth="2" />
            <circle cx={l28Math.zcx} cy={l28Math.zcy} r="13" fill="#C0392B" fillOpacity="0.25" stroke="#C0392B" strokeWidth="3.5" />
          </g>
          <g data-id="pole-loop">
            <circle cx={l28Math.zcx} cy={l28Math.zcy} r={l28Math.loopR} fill="none" stroke="#1D4E89" strokeOpacity="0.45" strokeWidth="2.5" strokeDasharray="6 4" />
            <path d={l28Math.walkArcPath} fill="none" stroke="#1D4E89" strokeWidth="4" />
          </g>
          <g data-id="pole-walker">
            <line x1={l28Math.walkerX} y1={l28Math.walkerY} x2={l28Math.ccwTanEnd.x} y2={l28Math.ccwTanEnd.y} stroke="#1D4E89" strokeWidth="3.5" markerEnd="url(#arrow-blue)" />
            <circle cx={l28Math.walkerX} cy={l28Math.walkerY} r="9.5" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2.8" />
          </g>
          <g
            data-id="pole-volcano"
            style={{ cursor: 'grab' }}
            onPointerDown={handleSaddlePointerDown}
            onPointerMove={handleSaddlePointerMove}
            onPointerUp={handleSaddlePointerUp}
            onPointerCancel={handleSaddlePointerUp}
          >
            <rect x="610" y="170" width="600" height="740" rx="6" fill="#FCFBF7" stroke="#C0392B" strokeOpacity="0.55" strokeWidth="2.5" />
            <g clipPath="url(#l28-volc-clip)">
              <path d={l28Math.volcano.floorPath} fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
              <path d={l28Math.volcano.walkFloor3DPath} fill="none" stroke="#1D4E89" strokeOpacity="0.45" strokeWidth="2.2" strokeDasharray="5 4" />
              {l28Math.volcano.quads.map((q, i) => {
                const isHot = q.avgH > 1.35;
                const isMid = q.avgH > 0.85;
                const fill = isHot ? '#C0392B' : isMid ? '#B07D2B' : '#1D4E89';
                return (
                  <path
                    key={`l28-vq-${i}`}
                    d={q.d}
                    fill={fill}
                    fillOpacity={isHot ? 0.24 : 0.14}
                    stroke={fill}
                    strokeOpacity="0.36"
                    strokeWidth="1.05"
                  />
                );
              })}
              {/* Glowing volcano caldera rim */}
              <path d={l28Math.volcano.calderaPath} fill="#C0392B" fillOpacity="0.22" stroke="#C0392B" strokeWidth="2.8" />
              {/* Lifted 3D walk ring at height 1/r + walker bead */}
              <path d={l28Math.volcano.walkRing3DPath} fill="none" stroke="#1D4E89" strokeWidth="3.8" />
              <line
                x1={l28Math.volcano.walkerFloor3D.x}
                y1={l28Math.volcano.walkerFloor3D.y}
                x2={l28Math.volcano.walker3D.x}
                y2={l28Math.volcano.walker3D.y}
                stroke="#B07D2B"
                strokeWidth="2.2"
                strokeDasharray="4 3"
              />
              <circle cx={l28Math.volcano.walker3D.x} cy={l28Math.volcano.walker3D.y} r="7.5" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2.2" />
            </g>
          </g>
          <g data-id="pole-w-panel">
            <rect x="1240" y="170" width="620" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            <circle cx={l28Math.wcx} cy={l28Math.wcy} r={l28Math.unitWR} fill="none" stroke="#8C867B" strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="5 4" />
            <line x1="1275" y1="540" x2="1825" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="1550" y1="210" x2="1550" y2="870" stroke="#D8D2C5" strokeWidth="2" />
          </g>
          <g data-id="pole-beacon" data-origin="1550 540" clipPath="url(#l28-w-clip)">
            <line x1={l28Math.wcx} y1={l28Math.wcy} x2={l28Math.wx} y2={l28Math.wy} stroke="#B07D2B" strokeWidth="5" markerEnd="url(#arrow-brass)" />
            <line x1={l28Math.wx} y1={l28Math.wy} x2={l28Math.cwTanEnd.x} y2={l28Math.cwTanEnd.y} stroke="#C0392B" strokeWidth="3.2" markerEnd="url(#arrow-red)" />
            <circle cx={l28Math.wx} cy={l28Math.wy} r="8" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2" />
          </g>
        </>
      )}

      {levelNumber === 29 && (
        <>
          <defs>
            <clipPath id="l29-d1-clip">
              <circle cx={l29Math.d1Cx} cy="540" r={l29Math.diskR - 1} />
            </clipPath>
            <clipPath id="l29-d2-clip">
              <circle cx={l29Math.d2Cx} cy="540" r={l29Math.diskR - 1} />
            </clipPath>
            <clipPath id="l29-cryst-clip">
              <rect x="614" y="226" width="592" height="632" rx="4" />
            </clipPath>
          </defs>
          <g data-id="disk-base">
            <rect x="60" y="170" width="520" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <circle cx={l29Math.d1Cx} cy="540" r={l29Math.diskR} fill="#1D4E89" fillOpacity="0.12" stroke="#1D4E89" strokeWidth="3.5" />
            <g clipPath="url(#l29-d1-clip)">
              {[-90, -45, 0, 45, 90].map((d) => (
                <g key={`l29-g1-${d}`}>
                  <line x1={l29Math.d1Cx - 145} y1={540 + d} x2={l29Math.d1Cx + 145} y2={540 + d} stroke="#1D4E89" strokeOpacity="0.22" strokeWidth="1.5" />
                  <line x1={l29Math.d1Cx + d} y1="395" x2={l29Math.d1Cx + d} y2="685" stroke="#1D4E89" strokeOpacity="0.22" strokeWidth="1.5" />
                </g>
              ))}
            </g>
          </g>
          <g data-id="disk-ext">
            <circle cx={l29Math.d2Cx} cy="540" r={l29Math.diskR} fill="#B07D2B" fillOpacity="0.12" stroke="#B07D2B" strokeWidth="3.5" />
            <g clipPath="url(#l29-d2-clip)">
              {[-90, -45, 0, 45, 90].map((d) => (
                <g key={`l29-g2-${d}`}>
                  <line
                    x1={l29Math.d2Cx - 145}
                    y1={540 + d + l29Math.tweak * 36}
                    x2={l29Math.d2Cx + 145}
                    y2={540 + d - l29Math.tweak * 36}
                    stroke={l29Math.locked ? '#B07D2B' : '#C0392B'}
                    strokeOpacity="0.26"
                    strokeWidth="1.5"
                  />
                  <line
                    x1={l29Math.d2Cx + d}
                    y1="395"
                    x2={l29Math.d2Cx + d + l29Math.tweak * 26}
                    y2="685"
                    stroke={l29Math.locked ? '#B07D2B' : '#C0392B'}
                    strokeOpacity="0.26"
                    strokeWidth="1.5"
                  />
                </g>
              ))}
            </g>
          </g>
          <g data-id="overlap-lens">
            <ellipse cx={(l29Math.d1Cx + l29Math.d2Cx) / 2} cy="540" rx="52" ry="102" fill="#2D6A4F" fillOpacity="0.16" stroke="#2D6A4F" strokeWidth="3" strokeDasharray="6 4" />
          </g>
          <g
            data-id="crystal-surface"
            style={{ cursor: 'grab' }}
            onPointerDown={handleSaddlePointerDown}
            onPointerMove={handleSaddlePointerMove}
            onPointerUp={handleSaddlePointerUp}
            onPointerCancel={handleSaddlePointerUp}
          >
            <rect x="610" y="170" width="600" height="740" rx="6" fill="#FCFBF7" stroke={l29Math.locked ? '#2D6A4F' : '#C0392B'} strokeWidth="2.5" />
            <g clipPath="url(#l29-cryst-clip)">
              <path d={l29Math.crystal.floorPath} fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
              {l29Math.crystal.quads.map((q, i) => {
                const fill = q.isExt
                  ? l29Math.locked
                    ? '#B07D2B'
                    : '#C0392B'
                  : '#1D4E89';
                return (
                  <path
                    key={`l29-cq-${i}`}
                    d={q.d}
                    fill={fill}
                    fillOpacity={q.isOverlap ? 0.24 : 0.14}
                    stroke={fill}
                    strokeOpacity="0.38"
                    strokeWidth="1.05"
                  />
                );
              })}
              {/* Overlap seam weld (Forest Pine when locked; Vermilion vertical tear wall when k > 0) */}
              {!l29Math.locked && (
                <path d={l29Math.crystal.tearWall3DPath} fill="#C0392B" fillOpacity="0.32" stroke="#C0392B" strokeWidth="1.5" />
              )}
              <path d={l29Math.crystal.seamBase3DPath} fill="none" stroke={l29Math.locked ? '#2D6A4F' : '#1D4E89'} strokeWidth="4" />
              {!l29Math.locked && (
                <path d={l29Math.crystal.seamExt3DPath} fill="none" stroke="#C0392B" strokeWidth="3.5" strokeDasharray="6 4" />
              )}
            </g>
          </g>
          <g data-id="seam-panel">
            <rect x="1240" y="170" width="620" height="740" rx="6" fill="#FCFBF7" stroke={l29Math.locked ? '#2D6A4F' : '#C0392B'} strokeWidth="2.5" />
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
              <line key={`l29-st-${f}`} x1={l29Math.pxLeft + f * l29Math.pxW} y1="260" x2={l29Math.pxLeft + f * l29Math.pxW} y2="800" stroke="#D8D2C5" strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="4 4" />
            ))}
            <line x1={l29Math.pxLeft} y1="540" x2={l29Math.pxLeft + l29Math.pxW} y2="540" stroke="#D8D2C5" strokeWidth="2" />
            {!l29Math.locked && (
              <path d={l29Math.mismatchRibbonPath} fill="#C0392B" fillOpacity="0.16" />
            )}
          </g>
        </>
      )}

      {levelNumber === 30 && (
        <>
          <defs>
            <clipPath id="l30-s-clip">
              <rect x="74" y="232" width="482" height="608" rx="4" />
            </clipPath>
            <clipPath id="l30-w-clip">
              <rect x="634" y="232" width="602" height="608" rx="4" />
            </clipPath>
            <clipPath id="l30-zoom-clip">
              <circle cx="1570" cy="505" r="203" />
            </clipPath>
          </defs>
          <g data-id="cont-s-panel">
            <rect x="70" y="170" width="490" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <g clipPath="url(#l30-s-clip)">
              <rect x={l30Math.sWallX} y="232" width={556 - l30Math.sWallX} height="608" fill="#1D4E89" fillOpacity="0.1" />
              <rect x={Math.max(74, l30Math.sMinX)} y="232" width={Math.max(0, l30Math.sWallX - Math.max(74, l30Math.sMinX))} height="608" fill="#B07D2B" fillOpacity="0.14" />
              {/* Actual mapped input grid cells */}
              {l30Math.sGridBase.map((d, i) => (
                <path key={`l30-sb-${i}`} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.28" strokeWidth="1.3" />
              ))}
              {l30Math.sGridExt.map((d, i) => (
                <path key={`l30-se-${i}`} d={d} fill="none" stroke="#B07D2B" strokeOpacity="0.32" strokeWidth="1.3" />
              ))}
              {/* Critical Line Re(s) = 1/2 reference when unlocked */}
              {l30Math.sigmaMin <= 0.5 && (
                <line x1={l30Math.sCritX} y1="232" x2={l30Math.sCritX} y2="840" stroke="#2D6A4F" strokeOpacity="0.82" strokeWidth="2.4" strokeDasharray="6 4" />
              )}
              {/* Axes: σ = 0 and real axis t = 0 */}
              <line x1={l30Math.sZeroX} y1="232" x2={l30Math.sZeroX} y2="840" stroke="#8C867B" strokeOpacity="0.5" strokeWidth="1.6" />
              <line x1="74" y1={l30Math.sZeroY} x2="556" y2={l30Math.sZeroY} stroke="#8C867B" strokeOpacity="0.6" strokeWidth="1.8" />
              {/* Zoom square matching right-hand Seam Loupe */}
              <rect
                x={l30Math.sZoomBox.x}
                y={l30Math.sZoomBox.y}
                width={l30Math.sZoomBox.w}
                height={l30Math.sZoomBox.h}
                fill="#B07D2B"
                fillOpacity="0.12"
                stroke="#B07D2B"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <circle cx={l30Math.sWallX} cy={l30Math.seamY} r="7.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2.2" />
            </g>
          </g>
          <g data-id="cont-wall">
            <line x1={l30Math.sWallX} y1="232" x2={l30Math.sWallX} y2="840" stroke="#C0392B" strokeWidth="3.5" strokeDasharray="8 5" />
            <circle cx={l30Math.sWallX} cy={l30Math.sZeroY} r="10.5" fill="#C0392B" fillOpacity="0.25" stroke="#C0392B" strokeWidth="3.2" />
          </g>
          <g
            data-id="cont-w-panel"
            style={l30View === '3d' ? { cursor: 'grab' } : undefined}
            onPointerDown={l30View === '3d' ? handleSaddlePointerDown : undefined}
            onPointerMove={l30View === '3d' ? handleSaddlePointerMove : undefined}
            onPointerUp={l30View === '3d' ? handleSaddlePointerUp : undefined}
            onPointerCancel={l30View === '3d' ? handleSaddlePointerUp : undefined}
          >
            <rect x="630" y="170" width="610" height="740" rx="6" fill="#FCFBF7" stroke="#D8D2C5" strokeWidth="2.5" />
            {l30View === '2d' ? (
              <>
                <line x1="650" y1={l30Math.wcy} x2="1220" y2={l30Math.wcy} stroke="#D8D2C5" strokeWidth="1.8" />
                <line x1={l30Math.wcx} y1="236" x2={l30Math.wcx} y2="840" stroke="#D8D2C5" strokeWidth="1.8" />
                <circle cx={l30Math.wcx} cy={l30Math.wcy} r="5" fill="#FCFBF7" stroke="#5E5A52" strokeWidth="2" />
              </>
            ) : (
              <g clipPath="url(#l30-w-clip)">
                <path d={l30Math.surf3D.floorPath} fill="#EFECE3" fillOpacity="0.65" stroke="#D8D2C5" strokeWidth="1.6" />
                {l30Math.surf3D.quads.map((q, i) => {
                  const fill = q.isPole ? '#C0392B' : q.isBase ? '#1D4E89' : '#B07D2B';
                  return (
                    <path
                      key={`l30-3q-${i}`}
                      d={q.d}
                      fill={fill}
                      fillOpacity={q.isPole ? 0.28 : 0.16}
                      stroke={fill}
                      strokeOpacity="0.38"
                      strokeWidth="1.05"
                    />
                  );
                })}
                <path d={l30Math.surf3D.seamPath} fill="none" stroke="#2D6A4F" strokeWidth="3.6" />
                <circle cx={l30Math.surf3D.poleTip.x} cy={l30Math.surf3D.poleTip.y} r="7" fill="#C0392B" stroke="#FCFBF7" strokeWidth="2" />
              </g>
            )}
          </g>
          <g data-id="cont-loupe">
            <rect x="1290" y="170" width="560" height="740" rx="6" fill="#FCFBF7" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx="1570" cy="505" r="205" fill="#F7F4EC" stroke="#B07D2B" strokeWidth="3.5" />
            <line x1="1365" y1="505" x2="1775" y2="505" stroke="#D8D2C5" strokeWidth="1.4" strokeDasharray="5 5" />
            <line x1="1570" y1="300" x2="1570" y2="710" stroke="#D8D2C5" strokeWidth="1.4" strokeDasharray="5 5" />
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
            <path id="map-bridge" d="M 560 540 L 630 540" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="w-curves-h" clipPath="url(#l21-w-clip)">
            {l21Math.hPaths.map((d, idx) => (
              <path key={`wh-${idx}`} id={idx === 3 ? 'w-curves-h' : undefined} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.72" strokeWidth={idx === 3 ? 3 : 2} />
            ))}
          </g>
          <g data-id="w-curves-v" clipPath="url(#l21-w-clip)">
            {l21Math.vPaths.map((d, idx) => (
              <path key={`wv-${idx}`} id={idx === 3 ? 'w-curves-v' : undefined} d={d} fill="none" stroke="#2D6A4F" strokeOpacity="0.72" strokeWidth={idx === 3 ? 3 : 2} />
            ))}
          </g>
        </>
      )}

      {levelNumber === 22 && (
        <>
          <g data-id="slope-bridge">
            <path id="slope-bridge" d="M 1085 540 L 1155 540" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="deriv-locus">
            {/* Dashed vermilion contrast ghost (p = 1.60) when analytic so reader sees the collapsed circle */}
            {l22Math.isAnalytic && (
              <>
                <path d={l22Math.ghostLocusPath} fill="#C0392B" fillOpacity="0.06" stroke="#C0392B" strokeOpacity="0.45" strokeWidth="2.4" strokeDasharray="6 4" />
                <circle cx={l22Math.ghostEastPt.x} cy={l22Math.ghostEastPt.y} r="5" fill="#C0392B" fillOpacity="0.55" />
                <circle cx={l22Math.ghostNorthPt.x} cy={l22Math.ghostNorthPt.y} r="5" fill="#C0392B" fillOpacity="0.55" />
              </>
            )}
            <path id="deriv-locus" d={l22Math.locusPath} fill="none" stroke={l22Math.isAnalytic ? '#2D6A4F' : '#C0392B'} strokeWidth="4" />
            {l22Math.isAnalytic ? (
              <circle cx={l22Math.derivEnd.x} cy={l22Math.derivEnd.y} r="18" fill="#2D6A4F" fillOpacity="0.18" stroke="#2D6A4F" strokeWidth="3" />
            ) : (
              <>
                <circle cx={l22Math.eastPt.x} cy={l22Math.eastPt.y} r="6.5" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="2" />
                <circle cx={l22Math.northPt.x} cy={l22Math.northPt.y} r="6.5" fill="#2D6A4F" stroke="#FCFBF7" strokeWidth="2" />
              </>
            )}
          </g>
        </>
      )}

      {levelNumber === 23 && (
        <>
          <g data-id="amp-bridge">
            <path id="amp-bridge" d="M 560 530 L 630 530" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="amp-loupe-sq" clipPath="url(#l23-loupe-clip)">
            {/* Dashed vermilion shear contrast ghost (p = 1.50) when analytic */}
            {l23Math.isAnalytic && (
              <path d={l23Math.loupeShearGhostPath} fill="#C0392B" fillOpacity="0.05" stroke="#C0392B" strokeOpacity="0.35" strokeDasharray="6 4" strokeWidth="2" />
            )}
            {/* Centered dashed blue input reference square */}
            <path id="amp-loupe-sq-ref" d={l23Math.loupeRefPath} fill="#1D4E89" fillOpacity="0.06" stroke="#1D4E89" strokeOpacity="0.55" strokeDasharray="5 4" strokeWidth="2.5" />
            {/* Exact nonlinear z² image (curved sides vanish as ε → 0) */}
            <path d={l23Math.loupeExactPath} fill="none" stroke="#5E5A52" strokeOpacity="0.6" strokeDasharray="3 3" strokeWidth="2.2" />
            {/* Linear Amplitwist f'(z₀)Δz square (or sheared parallelogram if p > 1) */}
            <path id="amp-loupe-sq" d={l23Math.loupePath} fill={l23Math.isAnalytic ? '#B07D2B' : '#C0392B'} fillOpacity="0.2" stroke={l23Math.isAnalytic ? '#B07D2B' : '#C0392B'} strokeWidth="3" />
            {/* Color-coded oriented edges on the linear square: Δx (Prussian Blue) & iΔy (Forest Pine) */}
            <line x1={l23Math.loupeLinPts[0].x} y1={l23Math.loupeLinPts[0].y} x2={l23Math.loupeLinPts[1].x} y2={l23Math.loupeLinPts[1].y} stroke="#1D4E89" strokeWidth="4.5" />
            <line x1={l23Math.loupeLinPts[0].x} y1={l23Math.loupeLinPts[0].y} x2={l23Math.loupeLinPts[3].x} y2={l23Math.loupeLinPts[3].y} stroke="#2D6A4F" strokeWidth="4.5" />
            {/* Explicit twist arc arg(2z₀) and basis vectors from center */}
            <path d={l23Math.twistArcPath} fill="none" stroke="#B07D2B" strokeWidth="3" />
            <line x1="1570" y1="510" x2={l23Math.loupeDxEnd.x} y2={l23Math.loupeDxEnd.y} stroke="#1D4E89" strokeWidth="3" strokeLinecap="round" markerEnd="url(#arrow-blue)" />
            <line x1="1570" y1="510" x2={l23Math.loupeDyEnd.x} y2={l23Math.loupeDyEnd.y} stroke="#2D6A4F" strokeWidth="3" strokeLinecap="round" markerEnd="url(#arrow-pine)" />
            <circle cx="1570" cy="510" r="4.5" fill="#1A1917" />
          </g>
        </>
      )}

      {levelNumber === 24 && (
        <g data-id="prot-arc">
          <path id="prot-arc" d={l24Math.arcD} fill="none" stroke={l24Math.isRightAngle ? '#B07D2B' : '#C0392B'} strokeWidth="4" />
          {l24Math.isRightAngle && (
            <path d={l24Math.rightCornerD} fill="none" stroke="#B07D2B" strokeWidth="2.4" />
          )}
        </g>
      )}

      {levelNumber === 25 && (
        <>
          <g data-id="branch-wedge-z" clipPath="url(#l25-z-clip)">
            <path d={l25Math.zWedgeFill} fill="#1D4E89" fillOpacity="0.1" />
            <path d={l25Math.zArcD} fill="none" stroke="#B07D2B" strokeWidth="3" />
            <path id="branch-wedge-z" d={l25Math.rayZ1Path} fill="none" stroke="#1D4E89" strokeWidth="4.5" markerEnd="url(#arrow-blue)" />
            <path d={l25Math.rayZ2Path} fill="none" stroke="#2D6A4F" strokeWidth="4.5" markerEnd="url(#arrow-pine)" />
          </g>
          <g data-id="branch-wedge-w" clipPath="url(#l25-w-clip)">
            <path d={l25Math.wWedgeFill} fill={l25Math.isBroken ? '#C0392B' : '#B07D2B'} fillOpacity="0.12" />
            <path id="branch-wedge-w" d={l25Math.rayW1Path} fill="none" stroke="#1D4E89" strokeWidth="4.5" markerEnd="url(#arrow-blue)" />
            <path d={l25Math.rayW2Path} fill="none" stroke="#2D6A4F" strokeWidth="4.5" markerEnd="url(#arrow-pine)" />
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
        <g data-id="pole-orbit" clipPath="url(#l28-w-clip)">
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
          <g data-id="cont-w-base" clipPath="url(#l30-w-clip)">
            {l30View === '2d' &&
              l30Math.basePaths.map((d, i) => (
                <path key={`cb-${i}`} id={i === 0 ? 'cont-w-base' : undefined} d={d} fill="none" stroke="#1D4E89" strokeOpacity="0.82" strokeWidth="2.2" />
              ))}
          </g>
          <g data-id="cont-w-ext" clipPath="url(#l30-w-clip)">
            {l30View === '2d' && (
              <>
                {l30Math.extPaths.map((d, i) => (
                  <path key={`ce-${i}`} id={i === 0 ? 'cont-w-ext' : undefined} d={d} fill="none" stroke="#B07D2B" strokeOpacity="0.88" strokeWidth="2.2" />
                ))}
                {l30Math.critLinePath && (
                  <path d={l30Math.critLinePath} fill="none" stroke="#2D6A4F" strokeWidth="3.2" strokeDasharray="6 4" />
                )}
                {/* Zoom target ring matching the right-hand Seam Loupe */}
                <circle cx={l30Math.wSeamX} cy={l30Math.wSeamY} r="28" fill="none" stroke="#B07D2B" strokeOpacity="0.72" strokeWidth="2.2" strokeDasharray="4 3" />
                <circle cx={l30Math.wSeamX} cy={l30Math.wSeamY} r="7" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2" />
              </>
            )}
          </g>
          <g data-id="cont-loupe-grid" clipPath="url(#l30-zoom-clip)">
            {l30Math.loupeBase.map((d, i) => (
              <path key={`lb-${i}`} id={i === 0 ? 'cont-loupe-grid' : undefined} d={d} fill="none" stroke="#1D4E89" strokeWidth="2.5" />
            ))}
            {l30Math.loupeExt.map((d, i) => (
              <path key={`le-${i}`} d={d} fill="none" stroke="#B07D2B" strokeWidth="2.5" />
            ))}
            {/* Highlighted σ = 1 seam curve + rotated 90° right-angle proof */}
            <path d={l30Math.loupeSeamLine} fill="none" stroke="#2D6A4F" strokeWidth="3.5" />
            <path d={l30Math.loupeCornerD} fill="none" stroke="#B07D2B" strokeWidth="2.6" />
            <circle cx="1570" cy="505" r="6.5" fill="#B07D2B" stroke="#FCFBF7" strokeWidth="2" />
          </g>
        </>
      )}
    </>
  );

  const renderDeepDiveLink = (
    x: number,
    y: number,
    w: number,
    label: string,
    mode: 1 | 2 | 3 | 4 | 5 | 6,
    ownerId: string,
  ) => {
    if (!onOpenDeepDive) return null;
    return (
      <g
        data-owner={ownerId}
        style={{ cursor: 'pointer' }}
        onClick={(e) => {
          e.stopPropagation();
          onOpenDeepDive(mode);
        }}
      >
        <rect
          x={x}
          y={y}
          width={w}
          height={23}
          rx={2}
          fill="#FCFBF7"
          stroke="#B07D2B"
          strokeWidth="1.25"
        />
        <text
          x={x + w / 2}
          y={y + 15.5}
          textAnchor="middle"
          fill="#8A5E18"
          fontSize="11.5"
          fontWeight="700"
        >
          {label}
        </text>
      </g>
    );
  };

  const annotations = (
    <>
      {levelNumber === 21 && (
        <>
          <text data-owner="z-grid-panel" x="88" y="214" fill="#5E5A52" fontSize="19" fontWeight="700">1 · z-PLANE (INPUT GRID)</text>
          <text data-owner="z-grid-panel" x={l21Math.landmarks.zOne.x + 10} y={l21Math.landmarks.zOne.y - 10} fill="#1D4E89" fontSize="16" fontWeight="700">+1</text>
          <text data-owner="z-grid-panel" x={l21Math.landmarks.zI.x + 10} y={l21Math.landmarks.zI.y - 6} fill="#2D6A4F" fontSize="16" fontWeight="700">+i</text>
          <text data-owner="z-cell" x={l21Math.landmarks.zCorner.x - 24} y={l21Math.landmarks.zCorner.y + 20} fill="#B07D2B" fontSize="15" fontWeight="700">z₀</text>
          <text data-owner="z-cell" x="88" y="868" fill="#B07D2B" fontSize="17" fontWeight="700">z₀ = {l21Math.cellX.toFixed(2)} + 0.25i (90.0°)</text>
          <text data-owner="map-bridge" x="595" y="514" textAnchor="middle" fill="#B07D2B" fontSize="17" fontWeight="700">w = z²</text>
          <text data-owner="w-fabric-panel" x="658" y="214" fill="#5E5A52" fontSize="19" fontWeight="700">2 · w-PLANE (CONFORMAL, r={l21Math.warp.toFixed(2)})</text>
          <text data-owner="w-fabric-panel" x={l21Math.landmarks.wOne.x + 10} y={l21Math.landmarks.wOne.y - 10} fill="#1D4E89" fontSize="15" fontWeight="700">+1 ↦ +1</text>
          <text data-owner="w-fabric-panel" x={l21Math.landmarks.wI.x - 16} y={l21Math.landmarks.wI.y - 14} fill="#2D6A4F" fontSize="15" fontWeight="700">{l21Math.warp > 0.95 ? '+i ↦ -1' : 'w(+i)'}</text>
          {renderDeepDiveLink(1118, 195, 98, 'Homotopy ↗', 3, 'w-fabric-panel')}
          <text data-owner="w-cell" x="658" y="838" fill="#B07D2B" fontSize="16" fontWeight="700">Conformal corner = {l21Math.conformalDeg.toFixed(1)}° (locked)</text>
          <text data-owner="shear-ghost" x="658" y="872" fill={l21Math.shearContrast > 0.01 ? '#C0392B' : '#2D6A4F'} fontSize="16" fontWeight="700">
            {l21Math.shearContrast > 0.01
              ? `Shear ghost (s=${l21Math.shearContrast.toFixed(2)}): corner breaks to ${l21Math.shearedDeg.toFixed(1)}°`
              : 'Shear ghost off (s=0.00): zero distortion'}
          </text>
          <text data-owner="saddle-u-panel" x="1300" y="206" fill="#1D4E89" fontSize="17" fontWeight="700">3A · 3D u = x² − y²</text>
          {renderPresetPills(1844, 186, 'saddle-u-panel')}
          <text data-owner="saddle-u-panel" x={l21Math.saddleU.highPt.x + 10} y={l21Math.saddleU.highPt.y} fill="#1D4E89" fontSize="14" fontWeight="700">u+ (up)</text>
          <text data-owner="saddle-u-panel" x={l21Math.saddleU.lowPt.x - 62} y={l21Math.saddleU.lowPt.y + 4} fill="#1D4E89" fillOpacity="0.8" fontSize="14" fontWeight="700">u− (down)</text>
          <text data-owner="saddle-u-panel" x="1300" y="508" fill="#5E5A52" fontSize="13.5" fontWeight="700">Drag saddle to orbit · floor shadow = blue hyperbolas (L22)</text>
          <text data-owner="saddle-v-panel" x="1300" y="580" fill="#2D6A4F" fontSize="18" fontWeight="700">3B · 3D v(x,y) = 2xy</text>
          <text data-owner="saddle-v-panel" x={l21Math.saddleV.highPt.x + 10} y={l21Math.saddleV.highPt.y} fill="#2D6A4F" fontSize="14" fontWeight="700">v+ (up)</text>
          <text data-owner="saddle-v-panel" x={l21Math.saddleV.lowPt.x - 62} y={l21Math.saddleV.lowPt.y + 4} fill="#2D6A4F" fillOpacity="0.8" fontSize="14" fontWeight="700">v− (down)</text>
          <text data-owner="saddle-v-panel" x="1300" y="890" fill="#5E5A52" fontSize="14" fontWeight="700">Floor shadow = green hyperbola contours (L22)</text>
          {renderDeepDiveLink(1748, 562, 96, '4D Slice ↗', 1, 'saddle-v-panel')}
        </>
      )}

      {levelNumber === 22 && (
        <>
          <text data-owner="flow-panel" x="80" y="214" fill="#5E5A52" fontSize="19" fontWeight="700">1 · 2D CONTOURS &amp; GRADIENTS</text>
          {renderDeepDiveLink(486, 196, 104, 'Pólya Flow ↗', 5, 'flow-panel')}
          <text data-owner="flow-panel" x="148" y="340" fill="#1D4E89" fillOpacity="0.82" fontSize="14" fontWeight="700">u lower (u−)</text>
          <text data-owner="flow-panel" x="445" y="720" fill="#1D4E89" fillOpacity="0.88" fontSize="14" fontWeight="700">u higher (u+)</text>
          <text data-owner="flow-panel" x="95" y="720" fill="#2D6A4F" fillOpacity="0.82" fontSize="14" fontWeight="700">v lower (v−)</text>
          <text data-owner="flow-panel" x="445" y="340" fill="#2D6A4F" fillOpacity="0.88" fontSize="14" fontWeight="700">v higher (v+)</text>
          <text data-owner="cart-steps" x={l22Math.lcx + 96} y={l22Math.lcy + 24} fill="#1A1917" stroke="#FCFBF7" strokeWidth="3.5" paintOrder="stroke" fontSize="14.5" fontWeight="700">Δx (East)</text>
          <text data-owner="cart-steps" x={l22Math.lcx - 86} y={l22Math.lcy - 102} fill="#1A1917" stroke="#FCFBF7" strokeWidth="3.5" paintOrder="stroke" fontSize="14.5" fontWeight="700">iΔy (North)</text>
          <text data-owner="probe-ray" x={l22Math.probeEnd.x + 8} y={l22Math.probeEnd.y - 10} fill="#B07D2B" stroke="#FCFBF7" strokeWidth="3.5" paintOrder="stroke" fontSize="15" fontWeight="700">Δz = h·e^(iθ)</text>
          <text data-owner="grad-vectors" x={l22Math.guEnd.x + 10} y={l22Math.guEnd.y + 6} fill="#1D4E89" fontSize="17" fontWeight="700">∇u (uphill)</text>
          <text data-owner="grad-vectors" x={l22Math.gvEnd.x + 10} y={l22Math.gvEnd.y - 6} fill="#2D6A4F" fontSize="17" fontWeight="700">∇v (uphill)</text>
          <text data-owner="grad-vectors" x="80" y="832" fill={l22Math.isAnalytic ? '#2D6A4F' : '#C0392B'} fontSize="17" fontWeight="700">
            ∠(∇u, ∇v) = {l22Math.gradAngleDeg.toFixed(1)}° · |∇u|/|∇v| = {l22Math.gradRatio.toFixed(2)}
          </text>
          <text data-owner="cart-steps" x="80" y="868" fill="#1A1917" fontSize="16" fontWeight="700">
            {stepIndex === 1
              ? `Cartesian: Δz = Δx (East) vs iΔy (North) · p = ${l22Math.shear.toFixed(2)}`
              : `Δz = Δx+iΔy = h·e^(i·${params.thetaDeg.toFixed(0)}°) · p = ${l22Math.shear.toFixed(2)}`}
          </text>
          <text data-owner="l22-saddle-u" x="652" y="204" fill={l22Math.isAnalytic ? '#1D4E89' : '#C0392B'} fontSize="15.5" fontWeight="700">
            2A · u = ½(x² − {l22Math.shear.toFixed(2)}y²)
          </text>
          {renderPresetPills(1072, 184, 'l22-saddle-u')}
          <text data-owner="l22-saddle-u" x={l22Math.saddleU.highPt.x + 8} y={l22Math.saddleU.highPt.y} fill="#1D4E89" fontSize="13" fontWeight="700">u+</text>
          <text data-owner="l22-saddle-u" x={l22Math.saddleU.lowPt.x - 24} y={l22Math.saddleU.lowPt.y + 4} fill="#1D4E89" fontSize="13" fontWeight="700">u−</text>
          <text data-owner="l22-saddle-u" x="656" y="508" fill="#5E5A52" fontSize="13" fontWeight="700">
            {l22Math.isAnalytic ? 'Drag to orbit · Symmetric saddle → ∇u ⊥ ∇v' : 'Drag to orbit · Sheared (p≠1) → ∇u tilts!'}
          </text>
          <text data-owner="l22-saddle-v" x="656" y="580" fill="#2D6A4F" fontSize="16" fontWeight="700">2B · 3D v = x·y</text>
          <text data-owner="l22-saddle-v" x={l22Math.saddleV.highPt.x + 8} y={l22Math.saddleV.highPt.y} fill="#2D6A4F" fontSize="13" fontWeight="700">v+</text>
          <text data-owner="l22-saddle-v" x={l22Math.saddleV.lowPt.x - 24} y={l22Math.saddleV.lowPt.y + 4} fill="#2D6A4F" fontSize="13" fontWeight="700">v−</text>
          <text data-owner="l22-saddle-v" x="656" y="892" fill="#5E5A52" fontSize="13" fontWeight="700">Uphill slope at z₀ gives green ∇v</text>
          {renderDeepDiveLink(968, 562, 102, 'Level Sets ↗', 4, 'l22-saddle-v')}
          <text data-owner="saddle-grads" x={l22Math.saddleU.gradTopEnd.x + 12} y={l22Math.saddleU.gradTopEnd.y + 4} fill="#1D4E89" stroke="#FCFBF7" strokeWidth="4" paintOrder="stroke" fontSize="17" fontWeight="700">∇u</text>
          <text data-owner="saddle-grads" x={l22Math.saddleV.gradTopEnd.x + 12} y={l22Math.saddleV.gradTopEnd.y - 6} fill="#2D6A4F" stroke="#FCFBF7" strokeWidth="4" paintOrder="stroke" fontSize="17" fontWeight="700">∇v</text>
          <text data-owner="slope-bridge" x="1120" y="514" textAnchor="middle" fill="#B07D2B" fontSize="16" fontWeight="700">Δf/Δz</text>
          <text data-owner="deriv-panel" x="1182" y="214" fill={l22Math.isAnalytic ? '#2D6A4F' : '#C0392B'} fontSize="19" fontWeight="700">
            {l22Math.isAnalytic ? '3 · CAUCHY–RIEMANN LOCKED (1 SLOPE)' : '3 · SHEARED (CIRCLE = NO 1 DERIVATIVE)'}
          </text>
          {l22Math.isAnalytic ? (
            <>
              <text data-owner="deriv-locus" x={l22Math.derivEnd.x} y={l22Math.derivEnd.y + 38} textAnchor="middle" fill="#2D6A4F" fontSize="15" fontWeight="700">E(0°) = N(90°) = f&apos;(z₀)</text>
              <text data-owner="deriv-locus" x="1645" y="262" textAnchor="middle" fill="#C0392B" fillOpacity="0.85" fontSize="14" fontWeight="700">If sheared (p=1.6): slopes split into circle</text>
            </>
          ) : (
            <>
              <text data-owner="deriv-locus" x={l22Math.eastPt.x + 12} y={l22Math.eastPt.y - 6} fill="#1D4E89" fontSize="15" fontWeight="700">East (θ=0°)</text>
              <text data-owner="deriv-locus" x={l22Math.northPt.x + 12} y={l22Math.northPt.y + 18} fill="#2D6A4F" fontSize="15" fontWeight="700">North (θ=90°)</text>
            </>
          )}
          <text data-owner="deriv-vec" x="1182" y="832" fill={l22Math.isAnalytic ? '#2D6A4F' : '#C0392B'} fontSize="16" fontWeight="700">
            East(0°) = {l22Math.eastSlope.re.toFixed(2)}+{l22Math.eastSlope.im.toFixed(2)}i · North(90°) = {l22Math.northSlope.re.toFixed(2)}+{l22Math.northSlope.im.toFixed(2)}i
          </text>
          <text data-owner="deriv-vec" x="1182" y="868" fill="#B07D2B" fontSize="18" fontWeight="700">
            Live Δf/Δz (θ={params.thetaDeg.toFixed(0)}°) = {l22Math.curSlope.re.toFixed(2)} + {l22Math.curSlope.im.toFixed(2)}i
          </text>
        </>
      )}

      {levelNumber === 23 && (
        <>
          <text data-owner="z-amp-panel" x="95" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">z-PLANE (TINY SQUARE)</text>
          <text data-owner="z-micro-sq" x="95" y="865" fill="#1D4E89" fontSize="18" fontWeight="700">z₀ = {l23Math.z0.re.toFixed(2)} + {l23Math.z0.im.toFixed(2)}i · ε = {l23Math.eps.toFixed(2)}</text>
          <text data-owner="amp-bridge" x="565" y="505" fill="#B07D2B" fontSize="17" fontWeight="700">× f′(z₀)</text>
          <text data-owner="w-amp-panel" x="660" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">w = z² (MAPPED SQUARE)</text>
          {renderDeepDiveLink(1134, 198, 90, '4D Turn ↗', 2, 'w-amp-panel')}
          <text data-owner="w-micro-sq" x="660" y="865" fill="#B07D2B" fontSize="18" fontWeight="700">w₀ = {l23Math.w0.re.toFixed(2)} + {l23Math.w0.im.toFixed(2)}i</text>
          <text data-owner="amp-loupe" x="1320" y="218" fill={l23Math.isAnalytic ? '#B07D2B' : '#C0392B'} fontSize="20" fontWeight="700">
            {l23Math.isAnalytic ? 'AMPLITWIST LOUPE (PURE SQUARE)' : `SHEARED LOUPE (p = ${l23Math.p.toFixed(2)})`}
          </text>
          <text data-owner="amp-loupe-sq" x="1320" y="758" fill="#5E5A52" fontSize="14" fontWeight="600">
            Blue Δx · Green iΔy · Dotted exact z² · Red shear
          </text>
          <text data-owner="amp-loupe-sq" x="1320" y="818" fill="#1D4E89" fontSize="18" fontWeight="700">Scale |f′(z₀)| = {l23Math.scaleMag.toFixed(2)}×</text>
          <text data-owner="amp-loupe-sq" x="1320" y="856" fill="#B07D2B" fontSize="18" fontWeight="700">Twist arg(f′(z₀)) = {l23Math.twistDeg.toFixed(1)}°</text>
        </>
      )}

      {levelNumber === 24 && (
        <>
          <text data-owner="prot-z-panel" x="145" y="218" fill="#5E5A52" fontSize="21" fontWeight="700">z-PLANE (RIGHT ANGLE AT z₀)</text>
          <text data-owner="prot-z-arms" x="145" y="865" fill="#1D4E89" fontSize="19" fontWeight="700">z₀ = {l24Math.r.toFixed(2)} ∠ {params.thetaDeg.toFixed(0)}° (90.0°)</text>
          <text data-owner="prot-w-panel" x="1045" y="218" fill={l24Math.isRightAngle ? '#2D6A4F' : '#C0392B'} fontSize="21" fontWeight="700">
            {l24Math.isRightAngle ? 'w-PLANE (CONFORMAL PROTRACTOR)' : `w-PLANE (SHEARED · p = ${l24Math.p.toFixed(2)})`}
          </text>
          {renderDeepDiveLink(1666, 198, 104, 'Protractor ↗', 3, 'prot-w-panel')}
          <text data-owner="prot-readout" x="1090" y="840" fill={l24Math.isRightAngle ? '#1A1917' : '#C0392B'} fontSize="22" fontWeight="700">
            Measured Corner Angle = {l24Math.angleDeg.toFixed(1)}° · {l24Math.isRightAngle ? 'Preserved!' : 'Broken by Shear!'}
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
          {renderDeepDiveLink(1676, 198, 94, 'Fold Lab ↗', 3, 'branch-w-panel')}
          <text data-owner="branch-angle-arc" x="1045" y="865" fill={l25Math.isBroken ? '#C0392B' : '#B07D2B'} fontSize="21" fontWeight="700">
            Mapped Opening Angle = {l25Math.mappedAngleDeg.toFixed(0)}° {l25Math.isBroken ? '(DOUBLED!)' : '(PRESERVED)'}
          </text>
        </>
      )}

      {levelNumber === 26 && (
        <>
          <text data-owner="harm-map" x="84" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">1 · 2D CONTOURS (u = x² − y²)</text>
          <text data-owner="harm-map" x="526" y="530" fill="#1D4E89" fillOpacity="0.85" fontSize="14" fontWeight="700">u+</text>
          <text data-owner="harm-map" x="332" y="246" fill="#C0392B" fillOpacity="0.85" fontSize="14" fontWeight="700">u−</text>
          <text data-owner="harm-center" x="84" y="882" fill="#1D4E89" fontSize="17" fontWeight="700">Center u(z₀) = {l26Math.uCenter.toFixed(3)} · r = {l26Math.rad.toFixed(2)}</text>

          <text data-owner="harm-saddle" x="634" y="214" fill="#1D4E89" fontSize="18.5" fontWeight="700">2 · 3D HARMONIC SADDLE</text>
          {renderPresetPills(1196, 194, 'harm-saddle')}
          <text data-owner="harm-saddle" x={l26Math.saddle.highPt.x + 8} y={l26Math.saddle.highPt.y} fill="#1D4E89" stroke="#FCFBF7" strokeWidth="3" paintOrder="stroke" fontSize="13.5" fontWeight="700">u+ (up)</text>
          <text data-owner="harm-saddle" x={l26Math.saddle.lowPt.x - 62} y={l26Math.saddle.lowPt.y + 4} fill="#C0392B" stroke="#FCFBF7" strokeWidth="3" paintOrder="stroke" fontSize="13.5" fontWeight="700">u− (down)</text>
          <text data-owner="harm-saddle" x="634" y="882" fill="#5E5A52" fontSize="13.5" fontWeight="700">Drag to orbit · Blue &gt; mean · Red &lt; mean</text>
          {renderDeepDiveLink(1092, 864, 104, 'Saddle Lab ↗', 4, 'harm-saddle')}

          <text data-owner="avg-panel" x="1264" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">3 · RING VALUES u(z₀ + r·e^(iφ))</text>
          <text data-owner="avg-panel" x={l26Math.pxLeft} y="824" fill="#8C867B" fontSize="13.5" fontWeight="700">φ=0</text>
          <text data-owner="avg-panel" x={l26Math.pxLeft + l26Math.pxW / 2} y="824" textAnchor="middle" fill="#8C867B" fontSize="13.5" fontWeight="700">φ=π</text>
          <text data-owner="avg-panel" x={l26Math.pxLeft + l26Math.pxW} y="824" textAnchor="end" fill="#8C867B" fontSize="13.5" fontWeight="700">φ=2π</text>
          <text data-owner="avg-mean-line" x="1264" y="882" fill="#B07D2B" fontSize="17" fontWeight="700">Ring Avg = {l26Math.uCenter.toFixed(3)} · Blue (+) = Red (−)!</text>
        </>
      )}

      {levelNumber === 27 && (
        <>
          <text data-owner="mod-disk" x="84" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">1 · DISK |z| ≤ 1.35 (|z² + {l27Math.kShift.toFixed(2)}|)</text>
          <text data-owner="mod-ascent" x="84" y="882" fill="#C0392B" fontSize="16.5" fontWeight="700">Center |f(0)| = {l27Math.interiorVal.toFixed(2)} · Green = zeros</text>

          <text data-owner="mod-surface" x="634" y="214" fill="#1D4E89" fontSize="18.5" fontWeight="700">2 · 3D MODULUS SURFACE |z² + k|</text>
          {renderPresetPills(1196, 194, 'mod-surface')}
          <text data-owner="mod-surface" x="634" y="882" fill="#5E5A52" fontSize="13.5" fontWeight="700">Drag to orbit · Green bowls → 0 · Peaks on rim</text>
          {renderDeepDiveLink(1086, 864, 110, 'Modulus 3D ↗', 6, 'mod-surface')}

          <text data-owner="mod-profile-panel" x="1264" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">3 · RADIAL HEIGHT PROFILE</text>
          <text data-owner="mod-profile-panel" x={l27Math.pxLeft} y="810" fill="#8C867B" fontSize="13.5" fontWeight="700">r = 0 (Center)</text>
          <text data-owner="mod-profile-panel" x={l27Math.pxLeft + l27Math.pxW} y="810" textAnchor="end" fill="#C0392B" fontSize="13.5" fontWeight="700">r = 1.35 (Rim)</text>
          <text data-owner="mod-boundary-max" x="1264" y="882" fill="#C0392B" fontSize="17" fontWeight="700">Boundary Peak = {l27Math.boundaryVal.toFixed(2)} (Always on Rim!)</text>
        </>
      )}

      {levelNumber === 28 && (
        <>
          <text data-owner="pole-z-panel" x="84" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">1 · z-PLANE (CCW AROUND z = 1)</text>
          <text data-owner="pole-walker" x="84" y="882" fill="#1D4E89" fontSize="17" fontWeight="700">Walk = +{l28Math.walkDeg.toFixed(0)}° CCW · r = {l28Math.r.toFixed(2)}</text>

          <text data-owner="pole-volcano" x="634" y="214" fill="#C0392B" fontSize="18.5" fontWeight="700">2 · 3D VOLCANIC POLE |1/(z−1)|</text>
          {renderPresetPills(1196, 194, 'pole-volcano')}
          <text data-owner="pole-volcano" x="634" y="882" fill="#5E5A52" fontSize="13.5" fontWeight="700">Drag to orbit · Shrink r → climb 1/r chimney</text>
          {renderDeepDiveLink(1090, 864, 106, 'Pólya Pole ↗', 5, 'pole-volcano')}

          <text data-owner="pole-w-panel" x="1264" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">3 · LIGHTHOUSE BEACON (CW)</text>
          <text data-owner="pole-w-panel" x={l28Math.wcx + l28Math.unitWR + 8} y={l28Math.wcy - 8} fill="#8C867B" fontSize="13" fontWeight="700">|w|=1</text>
          <text data-owner="pole-orbit" x="1264" y="882" fill="#C0392B" fontSize="17" fontWeight="700">Spin = {l28Math.turns.toFixed(0)}° CW · Height 1/r = {l28Math.mag.toFixed(2)}</text>
        </>
      )}

      {levelNumber === 29 && (
        <>
          <text data-owner="disk-base" x="84" y="214" fill="#5E5A52" fontSize="18.5" fontWeight="700">1 · OVERLAPPING DISKS D₁ ∩ D₂</text>
          <text data-owner="overlap-lens" x="84" y="882" fill="#2D6A4F" fontSize="16.5" fontWeight="700">Green overlap lens freezes every derivative</text>

          <text data-owner="crystal-surface" x="634" y="214" fill={l29Math.locked ? '#2D6A4F' : '#C0392B'} fontSize="18.5" fontWeight="700">
            {l29Math.locked ? '2 · 3D ANALYTIC CRYSTAL SHEET' : '2 · 3D SHEET TORN AT SEAM!'}
          </text>
          {renderPresetPills(1196, 194, 'crystal-surface')}
          <text data-owner="crystal-surface" x="634" y="882" fill="#5E5A52" fontSize="13.5" fontWeight="700">
            {l29Math.locked ? 'Drag to orbit · Blue D₁ welds smoothly to Brass D₂' : 'Drag to orbit · Red tear wall breaks analyticity'}
          </text>

          <text data-owner="seam-panel" x="1264" y="214" fill={l29Math.locked ? '#2D6A4F' : '#C0392B'} fontSize="18.5" fontWeight="700">
            {l29Math.locked ? '3 · CRYSTAL LOCKED (UNIQUE)' : `3 · SEAM TORN (k = ${l29Math.tweak.toFixed(2)})`}
          </text>
          <text data-owner="seam-tweak" x="1264" y="882" fill={l29Math.locked ? '#2D6A4F' : '#C0392B'} fontSize="16.5" fontWeight="700">
            {l29Math.locked ? 'Zero mismatch across the overlap seam' : 'Red mismatch ribbon violates Identity Theorem'}
          </text>
        </>
      )}

      {levelNumber === 30 && (
        <>
          <text data-owner="cont-s-panel" x="92" y="214" fill="#5E5A52" fontSize="19" fontWeight="700">1 · s-PLANE (σ_min = {l30Math.sigmaMin.toFixed(2)})</text>
          {l30Math.sigmaMin <= 0.5 && (
            <text data-owner="cont-s-panel" x={l30Math.sCritX - 6} y="254" textAnchor="end" fill="#2D6A4F" fontSize="13.5" fontWeight="700">σ = ½</text>
          )}
          <text data-owner="cont-wall" x={l30Math.sWallX + 14} y={l30Math.sZeroY - 8} fill="#C0392B" fontSize="13.5" fontWeight="700">s = 1 (Pole)</text>
          <text data-owner="cont-wall" x="92" y="882" fill="#C0392B" fontSize="16.5" fontWeight="700">Series Wall Re(s) = 1 · Box = Loupe target</text>

          <text data-owner="cont-w-panel" x="652" y="214" fill="#5E5A52" fontSize="19" fontWeight="700">
            {l30View === '2d' ? '2 · w = ζ(s) CONFORMAL FABRIC' : '2 · 3D |ζ(s)| LANDSCAPE'}
          </text>
          {/* 2D Fabric / 3D |ζ(s)| toggle pill */}
          <g
            data-owner="cont-w-panel"
            style={{ cursor: 'pointer' }}
            onClick={(e) => {
              e.stopPropagation();
              setL30View((v) => (v === '2d' ? '3d' : '2d'));
            }}
          >
            <rect
              x="1118"
              y="194"
              width="106"
              height="24"
              rx="2"
              fill={l30View === '3d' ? '#1D4E89' : '#FCFBF7'}
              stroke="#1D4E89"
              strokeWidth="1.3"
            />
            <text
              x="1171"
              y="210"
              textAnchor="middle"
              fill={l30View === '3d' ? '#FCFBF7' : '#1D4E89'}
              fontSize="11.5"
              fontWeight="700"
            >
              {l30View === '2d' ? 'View 3D |ζ|' : 'View 2D Grid'}
            </text>
          </g>
          {l30View === '3d' && renderPresetPills(1108, 194, 'cont-w-panel')}
          {l30View === '2d' && (
            <text data-owner="cont-w-panel" x={l30Math.wcx - 12} y={l30Math.wcy + 18} textAnchor="end" fill="#5E5A52" fontSize="13.5" fontWeight="700">0</text>
          )}
          <text data-owner="cont-w-ext" x="652" y="882" fill="#B07D2B" fontSize="16.5" fontWeight="700">
            {l30View === '2d'
              ? 'Blue (σ > 1) + Brass (σ < 1) · Green = ζ(½+it)'
              : 'Drag to orbit · Red pole s = 1 · Green seam σ = 1'}
          </text>

          <text data-owner="cont-loupe" x="1316" y="214" fill="#B07D2B" fontSize="19" fontWeight="700">3 · SEAM LOUPE · 1 + {l30Math.seamT.toFixed(1)}i</text>
          <text data-owner="cont-loupe-grid" x="1316" y="796" fill="#1D4E89" fontSize="16.5" fontWeight="700">
            ζ(1+{l30Math.seamT.toFixed(1)}i) = {l30Math.zSeam.re.toFixed(2)} {l30Math.zSeam.im >= 0 ? '+' : '−'} {Math.abs(l30Math.zSeam.im).toFixed(2)}i
          </text>
          <text data-owner="cont-loupe-grid" x="1316" y="838" fill="#2D6A4F" fontSize="17" fontWeight="700">
            Seam Corner = {l30Math.seamAngleDeg.toFixed(1)}° · Zero Kink!
          </text>
          <text data-owner="cont-loupe-grid" x="1316" y="882" fill="#5E5A52" fontSize="14" fontWeight="700">
            Green = σ = 1 weld · Blue &amp; Brass lock uniquely
          </text>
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
