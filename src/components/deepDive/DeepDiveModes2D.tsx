import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { FolioMode5Polya3D } from './DeepDiveModes3D.tsx';
import { c } from '../../math/complex.ts';
import {
  criticalPoint,
  homotopyMap,
  numericalContourIntegral,
  numericalCurl,
  numericalGridAngleDeg,
  polarFanMap,
  polyaField,
  z2Gradients,
  type PolyaFnId,
} from '../../math/z2Exkurs.ts';

const GRID_VALS = [-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6];

/* -------------------------------------------------------------------------- */
/*  Mode 3 · Holomorphic Homotopy Morph (Archival Folio 2D Canvas)            */
/* -------------------------------------------------------------------------- */
export function FolioMode3HomotopyMorph({
  t,
  polarFan,
  onTogglePolarFan,
}: {
  readonly t: number;
  readonly polarFan: boolean;
  readonly onTogglePolarFan: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState({ w: 900, h: 560 });
  const [selectedGrid, setSelectedGrid] = useState<{ x: number; y: number } | null>({ x: 0.8, y: 0.4 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      setSize({
        w: Math.max(200, Math.floor(el.clientWidth)),
        h: Math.max(200, Math.floor(el.clientHeight)),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const evalMap = useCallback(
    (x: number, y: number) => {
      if (!polarFan) return homotopyMap(c(x, y), t);
      return polarFanMap(Math.hypot(x, y), Math.atan2(y, x), t);
    },
    [t, polarFan],
  );

  const worldToScreen = useCallback(
    (wx: number, wy: number) => {
      const scale = Math.min(size.w, size.h) / 5.4;
      return { sx: size.w / 2 + wx * scale, sy: size.h / 2 - wy * scale };
    },
    [size],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(size.w * dpr);
    canvas.height = Math.floor(size.h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#FCFBF7';
    ctx.fillRect(0, 0, size.w, size.h);

    const o = worldToScreen(0, 0);
    ctx.strokeStyle = '#E4DEC9';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, o.sy);
    ctx.lineTo(size.w, o.sy);
    ctx.moveTo(o.sx, 0);
    ctx.lineTo(o.sx, size.h);
    ctx.stroke();

    const samples = 56;
    if (!polarFan) {
      // Prussian Blue horizontal grid lines (matches L21)
      for (const y0 of GRID_VALS) {
        ctx.strokeStyle = y0 === 0 ? 'rgba(29, 78, 137, 0.85)' : 'rgba(29, 78, 137, 0.36)';
        ctx.lineWidth = y0 === 0 ? 2 : 1.25;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const w = evalMap(-1.6 + (i / samples) * 3.2, y0);
          const p = worldToScreen(w.re, w.im);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }
      // Forest Pine vertical grid lines (matches L21)
      for (const x0 of GRID_VALS) {
        ctx.strokeStyle = x0 === 0 ? 'rgba(45, 106, 79, 0.85)' : 'rgba(45, 106, 79, 0.36)';
        ctx.lineWidth = x0 === 0 ? 2 : 1.25;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const w = evalMap(x0, -1.6 + (i / samples) * 3.2);
          const p = worldToScreen(w.re, w.im);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }
    } else {
      for (const r of [0.4, 0.8, 1.2, 1.6]) {
        ctx.strokeStyle = 'rgba(29, 78, 137, 0.48)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const th = -Math.PI + 0.02 + (i / 72) * (2 * Math.PI - 0.04);
          const w = polarFanMap(r, th, t);
          const p = worldToScreen(w.re, w.im);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }
      for (let k = -5; k <= 5; k++) {
        const th = (k / 6) * Math.PI;
        ctx.strokeStyle = k === 0 ? 'rgba(45, 106, 79, 0.85)' : 'rgba(45, 106, 79, 0.42)';
        ctx.lineWidth = k === 0 ? 2 : 1.3;
        ctx.beginPath();
        for (let i = 0; i <= 32; i++) {
          const w = polarFanMap((i / 32) * 1.6, th, t);
          const p = worldToScreen(w.re, w.im);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }
      const slitEnd = worldToScreen(-2.6, 0);
      ctx.save();
      ctx.setLineDash([7, 5]);
      ctx.strokeStyle = '#C0392B';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(o.sx, o.sy);
      ctx.lineTo(slitEnd.sx, slitEnd.sy);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#C0392B';
      ctx.font = '600 12px ui-monospace, SFMono-Regular, monospace';
      ctx.fillText('Branch Cut (θ = ±π)', slitEnd.sx + 12, slitEnd.sy - 10);
    }

    const drawRegion = (x0: number, y0: number, x1: number, y1: number, stroke: string, fill: string) => {
      const seg = 22;
      const pts: Array<{ sx: number; sy: number }> = [];
      const pushEdge = (ax: number, ay: number, bx: number, by: number) => {
        for (let i = 0; i < seg; i++) {
          const u = i / seg;
          const w = evalMap(ax + (bx - ax) * u, ay + (by - ay) * u);
          pts.push(worldToScreen(w.re, w.im));
        }
      };
      pushEdge(x0, y0, x1, y0);
      pushEdge(x1, y0, x1, y1);
      pushEdge(x1, y1, x0, y1);
      pushEdge(x0, y1, x0, y0);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    if (!polarFan) {
      drawRegion(0.5, 0.5, 1.25, 1.25, '#B07D2B', 'rgba(176, 125, 43, 0.18)');
      drawRegion(0, 0, 0.9, 0.9, '#C0392B', 'rgba(192, 57, 43, 0.16)');

      const crit = criticalPoint(t);
      if (crit.zc && crit.wc) {
        const pw = worldToScreen(crit.wc.re, crit.wc.im);
        ctx.fillStyle = '#C0392B';
        ctx.strokeStyle = '#FCFBF7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pw.sx, pw.sy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = '700 12px ui-monospace, SFMono-Regular, monospace';
        ctx.fillText(`Fold w_c = F(${crit.zc.re.toFixed(2)}) = ${crit.wc.re.toFixed(2)}`, pw.sx + 10, pw.sy - 10);
      }
    }

    if (selectedGrid) {
      const w = evalMap(selectedGrid.x, selectedGrid.y);
      const pw = worldToScreen(w.re, w.im);
      const ang = numericalGridAngleDeg(selectedGrid.x, selectedGrid.y, t, polarFan);
      const isCrit = Math.abs(ang - 90) > 2;

      ctx.strokeStyle = isCrit ? '#C0392B' : '#1D4E89';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pw.sx, pw.sy, 17, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = isCrit ? '#C0392B' : '#1D4E89';
      ctx.beginPath();
      ctx.arc(pw.sx, pw.sy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      const label = `(${selectedGrid.x.toFixed(1)}, ${selectedGrid.y.toFixed(1)}) → ∠ = ${ang.toFixed(1)}°`;
      ctx.font = '600 12px ui-monospace, SFMono-Regular, monospace';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = '#EFECE3';
      ctx.fillRect(pw.sx + 12, pw.sy - 26, tw + 14, 22);
      ctx.strokeStyle = isCrit ? '#C0392B' : '#1D4E89';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pw.sx + 12, pw.sy - 26, tw + 14, 22);
      ctx.fillStyle = isCrit ? '#C0392B' : '#1D4E89';
      ctx.fillText(label, pw.sx + 19, pw.sy - 11);
    }
  }, [size, t, polarFan, selectedGrid, evalMap, worldToScreen]);

  const handlePointer = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    let best: { x: number; y: number; dist: number } | null = null;
    for (const gx of GRID_VALS) {
      for (const gy of GRID_VALS) {
        const w = evalMap(gx, gy);
        const s = worldToScreen(w.re, w.im);
        const d = Math.hypot(s.sx - px, s.sy - py);
        if (d < 44 && (!best || d < best.dist)) best = { x: gx, y: gy, dist: d };
      }
    }
    if (best) setSelectedGrid({ x: best.x, y: best.y });
  };

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]">
      <canvas ref={canvasRef} onPointerMove={handlePointer} onClick={handlePointer} className="block h-full w-full cursor-crosshair" />
      <div className="absolute left-3 top-3 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePolarFan}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
            polarFan
              ? 'border-[#B07D2B] bg-[#B07D2B] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B]'
          }`}
        >
          Polar Fan Morph
        </button>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/95 px-3 py-1.5 font-folio-mono text-[11px] text-[#1A1917] shadow-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#1D4E89]" />
          Horiz
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#2D6A4F]" />
          Vert
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#B07D2B]" />
          [0.5, 1.25]² locked 90°
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#C0392B]" />
          [0, 0.9]² opens to 180°
        </span>
        <span className="text-[#5E5A52]">Hover/click for protractor</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mode 5 · Pólya Fluid Flow & Paddlewheel Lab (Archival Folio 2D Canvas)    */
/* -------------------------------------------------------------------------- */
interface Particle {
  x: number;
  y: number;
  age: number;
}

const FN_LABELS: Record<PolyaFnId, string> = {
  z2: 'f(z) = z²',
  invZ: 'f(z) = 1/z (Faucet)',
  whirlpool: 'f(z) = −i/z (Whirlpool)',
};

export function FolioMode5PolyaFluid() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [view3D, setView3D] = useState(true);
  const [fnId, setFnId] = useState<PolyaFnId>('z2');
  const [showGrads, setShowGrads] = useState(true);
  const [size, setSize] = useState({ w: 900, h: 560 });

  const paddleRef = useRef({ x: 0.95, y: 0.75, angle: 0 });
  const loopRef = useRef({ x: -0.95, y: -0.25, r: 0.72 });
  const dragModeRef = useRef<'paddle' | 'loop' | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  const [readout, setReadout] = useState({ curl: 0, circ: 0, flux: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      setSize({
        w: Math.max(200, Math.floor(el.clientWidth)),
        h: Math.max(200, Math.floor(el.clientHeight)),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const pts: Particle[] = [];
    for (let i = 0; i < 110; i++) {
      pts.push({
        x: (Math.random() - 0.5) * 4.4,
        y: (Math.random() - 0.5) * 3.0,
        age: Math.random() * 2.5,
      });
    }
    particlesRef.current = pts;
  }, [fnId]);

  const worldToScreen = useCallback(
    (wx: number, wy: number) => {
      const scale = Math.min(size.w, size.h) / 3.8;
      return { sx: size.w / 2 + wx * scale, sy: size.h / 2 - wy * scale, scale };
    },
    [size],
  );

  const screenToWorld = useCallback(
    (sx: number, sy: number) => {
      const scale = Math.min(size.w, size.h) / 3.8;
      return { wx: (sx - size.w / 2) / scale, wy: (size.h / 2 - sy) / scale };
    },
    [size],
  );

  useEffect(() => {
    if (view3D) return;
    let rafId = 0;
    let last = performance.now();
    let hudTimer = 0;

    const frame = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== Math.floor(size.w * dpr) || canvas.height !== Math.floor(size.h * dpr)) {
          canvas.width = Math.floor(size.w * dpr);
          canvas.height = Math.floor(size.h * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.fillStyle = '#FCFBF7';
          ctx.fillRect(0, 0, size.w, size.h);

          const o = worldToScreen(0, 0);
          ctx.strokeStyle = '#E4DEC9';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, o.sy);
          ctx.lineTo(size.w, o.sy);
          ctx.moveTo(o.sx, 0);
          ctx.lineTo(o.sx, size.h);
          ctx.stroke();

          // Velocity arrows of Pólya conjugate field V = (u, -v)
          for (let gx = -2.2; gx <= 2.21; gx += 0.44) {
            for (let gy = -1.4; gy <= 1.41; gy += 0.46) {
              const v = polyaField(fnId, gx, gy);
              const mag = Math.hypot(v.vx, v.vy);
              if (mag < 1e-4) continue;
              const len = Math.min(18, 6 + Math.log1p(mag) * 7);
              const p = worldToScreen(gx, gy);
              const ex = p.sx + (v.vx / mag) * len;
              const ey = p.sy - (v.vy / mag) * len;
              ctx.strokeStyle = 'rgba(29, 78, 137, 0.28)';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(p.sx, p.sy);
              ctx.lineTo(ex, ey);
              ctx.stroke();
              const ang = Math.atan2(ey - p.sy, ex - p.sx);
              ctx.beginPath();
              ctx.moveTo(ex, ey);
              ctx.lineTo(ex - 4.5 * Math.cos(ang - 0.5), ey - 4.5 * Math.sin(ang - 0.5));
              ctx.lineTo(ex - 4.5 * Math.cos(ang + 0.5), ey - 4.5 * Math.sin(ang + 0.5));
              ctx.closePath();
              ctx.fillStyle = 'rgba(29, 78, 137, 0.42)';
              ctx.fill();
            }
          }

          // Streamline particles
          for (const pt of particlesRef.current) {
            const v = polyaField(fnId, pt.x, pt.y);
            const mag = Math.hypot(v.vx, v.vy);
            const clamp = mag > 4 ? 4 / mag : 1;
            const nx = pt.x + v.vx * clamp * dt * 0.42;
            const ny = pt.y + v.vy * clamp * dt * 0.42;
            const p0 = worldToScreen(pt.x, pt.y);
            const p1 = worldToScreen(nx, ny);
            ctx.strokeStyle = 'rgba(29, 78, 137, 0.58)';
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            ctx.moveTo(p0.sx, p0.sy);
            ctx.lineTo(p1.sx, p1.sy);
            ctx.stroke();
            pt.x = nx;
            pt.y = ny;
            pt.age += dt;
            if (
              pt.age > 2.6 ||
              Math.abs(pt.x) > 2.5 ||
              Math.abs(pt.y) > 1.8 ||
              (fnId !== 'z2' && Math.hypot(pt.x, pt.y) < 0.08)
            ) {
              pt.x = (Math.random() - 0.5) * 4.2;
              pt.y = (Math.random() - 0.5) * 2.8;
              pt.age = 0;
            }
          }

          if (fnId !== 'z2') {
            ctx.fillStyle = '#C0392B';
            ctx.strokeStyle = '#FCFBF7';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(o.sx, o.sy, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.font = '700 11px ui-monospace, SFMono-Regular, monospace';
            ctx.fillText('Pole z = 0', o.sx + 10, o.sy - 8);
          }

          // Draggable Dashed Contour Loop C
          const lp = loopRef.current;
          const ls = worldToScreen(lp.x, lp.y);
          const rPx = lp.r * ls.scale;
          const integ = numericalContourIntegral(fnId, lp.x, lp.y, lp.r, 180);
          const enclosesPole = fnId !== 'z2' && Math.hypot(lp.x, lp.y) < lp.r;

          ctx.save();
          ctx.setLineDash([7, 5]);
          ctx.strokeStyle = enclosesPole ? '#C0392B' : '#2D6A4F';
          ctx.fillStyle = enclosesPole ? 'rgba(192, 57, 43, 0.09)' : 'rgba(45, 106, 79, 0.08)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(ls.sx, ls.sy, rPx, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          ctx.fillStyle = enclosesPole ? '#C0392B' : '#2D6A4F';
          ctx.font = '700 12px ui-monospace, SFMono-Regular, monospace';
          ctx.fillText('Contour C (drag)', ls.sx - 48, ls.sy - rPx - 8);

          // Draggable Brass Paddlewheel
          const pw = paddleRef.current;
          const curlVal = numericalCurl(fnId, pw.x, pw.y);
          const spinRate = Math.abs(curlVal) < 1e-4 ? 0 : Math.max(-8, Math.min(8, curlVal * 0.7));
          pw.angle += spinRate * dt;

          const ps = worldToScreen(pw.x, pw.y);
          ctx.save();
          ctx.translate(ps.sx, ps.sy);
          ctx.rotate(-pw.angle);
          ctx.strokeStyle = '#B07D2B';
          ctx.lineWidth = 2.8;
          for (let b = 0; b < 4; b++) {
            const a = (b * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(-22 * Math.cos(a), -22 * Math.sin(a));
            ctx.lineTo(22 * Math.cos(a), 22 * Math.sin(a));
            ctx.stroke();
          }
          ctx.fillStyle = '#FCFBF7';
          ctx.beginPath();
          ctx.arc(0, 0, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#B07D2B';
          ctx.font = '700 12px ui-monospace, SFMono-Regular, monospace';
          ctx.fillText('Paddlewheel (drag)', ps.sx + 26, ps.sy + 4);

          if (showGrads && fnId === 'z2') {
            const { gradU, gradV } = z2Gradients(pw.x, pw.y);
            const gMag = Math.hypot(gradU.x, gradU.y);
            if (gMag > 0.05) {
              const gPx = Math.min(72, 26 + gMag * 16);
              const drawArrow = (gx: number, gy: number, color: string, label: string) => {
                const ex = ps.sx + (gx / gMag) * gPx;
                const ey = ps.sy - (gy / gMag) * gPx;
                ctx.strokeStyle = color;
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(ps.sx, ps.sy);
                ctx.lineTo(ex, ey);
                ctx.stroke();
                const ang = Math.atan2(ey - ps.sy, ex - ps.sx);
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.moveTo(ex, ey);
                ctx.lineTo(ex - 8 * Math.cos(ang - 0.45), ey - 8 * Math.sin(ang - 0.45));
                ctx.lineTo(ex - 8 * Math.cos(ang + 0.45), ey - 8 * Math.sin(ang + 0.45));
                ctx.closePath();
                ctx.fill();
                ctx.font = '700 12px ui-monospace, SFMono-Regular, monospace';
                ctx.fillText(label, ex + 6, ey - 4);
              };
              drawArrow(gradU.x, gradU.y, '#1D4E89', '∇u');
              drawArrow(gradV.x, gradV.y, '#2D6A4F', '∇v');
            }
          }

          hudTimer += dt;
          if (hudTimer > 0.08) {
            hudTimer = 0;
            setReadout({
              curl: Math.abs(curlVal) < 1e-3 ? 0 : curlVal,
              circ: Math.abs(integ.circulation) < 1e-3 ? 0 : integ.circulation,
              flux: Math.abs(integ.flux) < 1e-3 ? 0 : integ.flux,
            });
          }
        }
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [view3D, fnId, showGrads, size, worldToScreen]);

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    if (Math.hypot(wx - paddleRef.current.x, wy - paddleRef.current.y) < 0.45) {
      dragModeRef.current = 'paddle';
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (Math.hypot(wx - loopRef.current.x, wy - loopRef.current.y) < loopRef.current.r + 0.25) {
      dragModeRef.current = 'loop';
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragModeRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    if (dragModeRef.current === 'paddle') {
      paddleRef.current.x = Math.max(-2.2, Math.min(2.2, wx));
      paddleRef.current.y = Math.max(-1.4, Math.min(1.4, wy));
    } else {
      loopRef.current.x = Math.max(-2.0, Math.min(2.0, wx));
      loopRef.current.y = Math.max(-1.2, Math.min(1.2, wy));
    }
  };

  const onPointerUp = () => {
    dragModeRef.current = null;
  };

  if (view3D) {
    return (
      <FolioMode5Polya3D
        fnId={fnId}
        onChangeFn={setFnId}
        onSwitchTo2D={() => setView3D(false)}
      />
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]">
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="block h-full w-full cursor-grab active:cursor-grabbing"
      />

      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setView3D(true)}
          className="cursor-pointer rounded-[2px] border border-[#B07D2B] bg-[#FCFBF7]/95 px-2.5 py-1 font-folio-mono text-xs font-semibold text-[#8A5E18] transition hover:bg-[#B07D2B] hover:text-[#FCFBF7]"
        >
          Switch to 3D Paddlewheel
        </button>
        {(['z2', 'invZ', 'whirlpool'] as PolyaFnId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setFnId(id)}
            className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
              fnId === id
                ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B]'
            }`}
          >
            {FN_LABELS[id]}
          </button>
        ))}
        {fnId === 'z2' && (
          <button
            type="button"
            onClick={() => setShowGrads((g) => !g)}
            className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
              showGrads
                ? 'border-[#2D6A4F] bg-[#2D6A4F] text-[#FCFBF7]'
                : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B]'
            }`}
          >
            Gradients ∇u ⊥ ∇v
          </button>
        )}
      </div>

      <div className="pointer-events-none absolute right-3 top-3 z-10 w-64 rounded-[2px] border border-[#D8D2C5] bg-[#EFECE3]/95 p-3 font-folio-mono text-xs text-[#1A1917]">
        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#B07D2B]">
          Live Fluid Telemetry
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-[#B07D2B]">Paddle curl(V):</span>
          <span>{readout.curl.toFixed(2)} rad/s</span>
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-[#5E5A52]">Circulation ∮ V·dr:</span>
          <span>{readout.circ.toFixed(2)}</span>
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-[#5E5A52]">Outward Flux ∮ V·n ds:</span>
          <span>{readout.flux.toFixed(2)}</span>
        </div>
        <div className="mt-1.5 flex justify-between border-t border-[#D8D2C5] pt-1.5 font-semibold text-[#1D4E89]">
          <span>∮_C f(z) dz:</span>
          <span>
            {readout.circ.toFixed(2)} {readout.flux >= 0 ? '+' : '−'} {Math.abs(readout.flux).toFixed(2)}i
          </span>
        </div>
      </div>
    </div>
  );
}
