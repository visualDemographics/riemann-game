import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  c,
  criticalPoint,
  homotopyMap,
  numericalGridAngleDeg,
  polarFanMap,
} from '../math/z2.ts';

interface Mode3HomotopyMorphProps {
  t: number; // tau in [0, 1]
  polarFan: boolean;
  onTogglePolarFan: () => void;
}

const GRID_VALS = [-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6];

export function Mode3HomotopyMorph({ t, polarFan, onTogglePolarFan }: Mode3HomotopyMorphProps) {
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
      const r = Math.hypot(x, y);
      const th = Math.atan2(y, x);
      return polarFanMap(r, th, t);
    },
    [t, polarFan],
  );

  const worldToScreen = useCallback(
    (wx: number, wy: number) => {
      const scale = Math.min(size.w, size.h) / 5.4;
      return {
        sx: size.w / 2 + wx * scale,
        sy: size.h / 2 - wy * scale,
      };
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
    ctx.fillStyle = '#060913';
    ctx.fillRect(0, 0, size.w, size.h);

    const o = worldToScreen(0, 0);

    // Subtle background axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, o.sy);
    ctx.lineTo(size.w, o.sy);
    ctx.moveTo(o.sx, 0);
    ctx.lineTo(o.sx, size.h);
    ctx.stroke();

    const samples = 56;

    if (!polarFan) {
      // Amber horizontal grid lines (y = const)
      for (const y0 of GRID_VALS) {
        ctx.strokeStyle = y0 === 0 ? 'rgba(212, 163, 70, 0.85)' : 'rgba(212, 163, 70, 0.36)';
        ctx.lineWidth = y0 === 0 ? 2 : 1.25;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const x = -1.6 + (i / samples) * 3.2;
          const w = evalMap(x, y0);
          const p = worldToScreen(w.re, w.im);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }

      // Cyan vertical grid lines (x = const)
      for (const x0 of GRID_VALS) {
        ctx.strokeStyle = x0 === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(56, 189, 248, 0.36)';
        ctx.lineWidth = x0 === 0 ? 2 : 1.25;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const y = -1.6 + (i / samples) * 3.2;
          const w = evalMap(x0, y);
          const p = worldToScreen(w.re, w.im);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }
    } else {
      // Polar Fan Morph: circles r = const (cyan) and rays theta = const (amber)
      const radii = [0.4, 0.8, 1.2, 1.6];
      for (const r of radii) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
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
        ctx.strokeStyle = k === 0 ? 'rgba(212, 163, 70, 0.85)' : 'rgba(212, 163, 70, 0.4)';
        ctx.lineWidth = k === 0 ? 2 : 1.3;
        ctx.beginPath();
        for (let i = 0; i <= 32; i++) {
          const r = (i / 32) * 1.6;
          const w = polarFanMap(r, th, t);
          const p = worldToScreen(w.re, w.im);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }

      // Visible branch slit along the negative real axis
      const slitEnd = worldToScreen(-2.6, 0);
      ctx.save();
      ctx.setLineDash([7, 5]);
      ctx.strokeStyle = '#D96B43';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(o.sx, o.sy);
      ctx.lineTo(slitEnd.sx, slitEnd.sy);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#D96B43';
      ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
      ctx.fillText('Branch Cut (θ = ±π)', slitEnd.sx + 12, slitEnd.sy - 10);
    }

    // Helper to draw a tracked square region
    const drawRegion = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      stroke: string,
      fill: string,
    ) => {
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
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    if (!polarFan) {
      // Sage square [0.5, 1.25]^2 (90° preserved everywhere)
      drawRegion(0.5, 0.5, 1.25, 1.25, '#7FA070', 'rgba(127, 160, 112, 0.22)');
      // Terracotta square [0, 0.9]^2 (touching 0 -> opens to 180° at tau=1)
      drawRegion(0, 0, 0.9, 0.9, '#D96B43', 'rgba(217, 107, 67, 0.22)');

      // Moving critical fold point z_c -> w_c
      const crit = criticalPoint(t);
      if (crit.zc && crit.wc) {
        const pw = worldToScreen(crit.wc.re, crit.wc.im);
        ctx.fillStyle = '#D96B43';
        ctx.strokeStyle = '#FCFBF7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pw.sx, pw.sy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText(
          `Fold w_c = F(${crit.zc.re.toFixed(2)}) = ${crit.wc.re.toFixed(2)}`,
          pw.sx + 10,
          pw.sy - 10,
        );
      }
    }

    // Interactive Protractor at selected grid intersection
    if (selectedGrid) {
      const w = evalMap(selectedGrid.x, selectedGrid.y);
      const pw = worldToScreen(w.re, w.im);
      const ang = numericalGridAngleDeg(selectedGrid.x, selectedGrid.y, t, polarFan);
      const isCrit = Math.abs(ang - 90) > 2;

      ctx.strokeStyle = isCrit ? '#D96B43' : '#38BDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pw.sx, pw.sy, 18, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = isCrit ? '#D96B43' : '#38BDF8';
      ctx.beginPath();
      ctx.arc(pw.sx, pw.sy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      const label = `(${selectedGrid.x.toFixed(1)}, ${selectedGrid.y.toFixed(1)}) → ∠ = ${ang.toFixed(1)}°`;
      ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(13, 20, 38, 0.92)';
      ctx.fillRect(pw.sx + 12, pw.sy - 26, tw + 14, 22);
      ctx.strokeStyle = isCrit ? 'rgba(217, 107, 67, 0.7)' : 'rgba(56, 189, 248, 0.6)';
      ctx.lineWidth = 1;
      ctx.strokeRect(pw.sx + 12, pw.sy - 26, tw + 14, 22);
      ctx.fillStyle = isCrit ? '#FCA5A5' : '#BAE6FD';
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
        if (d < 44 && (!best || d < best.dist)) {
          best = { x: gx, y: gy, dist: d };
        }
      }
    }
    if (best) {
      setSelectedGrid({ x: best.x, y: best.y });
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden rounded-xl border border-slate-800/80 bg-[#060913]"
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointer}
        onClick={handlePointer}
        className="block h-full w-full cursor-crosshair"
      />
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onTogglePolarFan}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur transition ${
            polarFan
              ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
              : 'border-slate-700/80 bg-[#0D1426]/90 text-slate-300 hover:border-slate-500'
          }`}
        >
          Polar Fan Morph
        </button>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-lg border border-slate-800/80 bg-[#0D1426]/85 px-2.5 py-1 text-[11px] text-slate-400 backdrop-blur">
        <span className="text-[#7FA070]">Sage [0.5, 1.25]²: 90° locked</span>
        <span className="text-[#D96B43]">Terracotta [0, 0.9]²: opens to 180° at τ = 1</span>
        <span>Hover/click any intersection for protractor</span>
      </div>
    </div>
  );
}
