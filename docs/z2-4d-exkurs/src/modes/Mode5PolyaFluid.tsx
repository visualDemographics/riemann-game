import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  numericalContourIntegral,
  numericalCurl,
  polyaField,
  z2Gradients,
} from '../math/z2.ts';
import type { PolyaFnId } from '../math/z2.ts';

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

export function Mode5PolyaFluid() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fnId, setFnId] = useState<PolyaFnId>('z2');
  const [showGrads, setShowGrads] = useState(true);
  const [size, setSize] = useState({ w: 900, h: 560 });

  // Draggable Brass Paddlewheel & Dashed Contour Loop C (world coordinates)
  const paddleRef = useRef({ x: 0.95, y: 0.75, angle: 0 });
  const loopRef = useRef({ x: -0.95, y: -0.25, r: 0.72 });
  const dragModeRef = useRef<'paddle' | 'loop' | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  const [readout, setReadout] = useState({
    curl: 0,
    circ: 0,
    flux: 0,
    px: 0.95,
    py: 0.75,
    lx: -0.95,
    ly: -0.25,
  });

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

  // Seed streamline particles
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
      return {
        sx: size.w / 2 + wx * scale,
        sy: size.h / 2 - wy * scale,
        scale,
      };
    },
    [size],
  );

  const screenToWorld = useCallback(
    (sx: number, sy: number) => {
      const scale = Math.min(size.w, size.h) / 3.8;
      return {
        wx: (sx - size.w / 2) / scale,
        wy: (size.h / 2 - sy) / scale,
      };
    },
    [size],
  );

  // Main 60fps fluid + paddlewheel + contour loop render loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let hudTimer = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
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
          ctx.fillStyle = '#060913';
          ctx.fillRect(0, 0, size.w, size.h);

          const o = worldToScreen(0, 0);

          // Axes
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, o.sy);
          ctx.lineTo(size.w, o.sy);
          ctx.moveTo(o.sx, 0);
          ctx.lineTo(o.sx, size.h);
          ctx.stroke();

          // Subtle velocity arrows of Polya conjugate field V = (u, -v)
          for (let gx = -2.2; gx <= 2.21; gx += 0.44) {
            for (let gy = -1.4; gy <= 1.41; gy += 0.46) {
              const v = polyaField(fnId, gx, gy);
              const mag = Math.hypot(v.vx, v.vy);
              if (mag < 1e-4) continue;
              const len = Math.min(18, 6 + Math.log1p(mag) * 7);
              const ux = v.vx / mag;
              const uy = v.vy / mag;
              const p = worldToScreen(gx, gy);
              const ex = p.sx + ux * len;
              const ey = p.sy - uy * len;
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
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
              ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
              ctx.fill();
            }
          }

          // Advect & draw streamlines
          for (const pt of particlesRef.current) {
            const v = polyaField(fnId, pt.x, pt.y);
            const mag = Math.hypot(v.vx, v.vy);
            const speedClamp = mag > 4 ? 4 / mag : 1;
            const nx = pt.x + v.vx * speedClamp * dt * 0.42;
            const ny = pt.y + v.vy * speedClamp * dt * 0.42;

            const p0 = worldToScreen(pt.x, pt.y);
            const p1 = worldToScreen(nx, ny);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
            ctx.lineWidth = 1.6;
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

          // Pole marker at 0 for 1/z and -i/z
          if (fnId !== 'z2') {
            ctx.fillStyle = '#D96B43';
            ctx.strokeStyle = '#FCFBF7';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(o.sx, o.sy, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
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
          ctx.strokeStyle = enclosesPole ? '#D96B43' : '#7FA070';
          ctx.fillStyle = enclosesPole ? 'rgba(217, 107, 67, 0.1)' : 'rgba(127, 160, 112, 0.08)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(ls.sx, ls.sy, rPx, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = enclosesPole ? '#FCA5A5' : '#BBF7D0';
          ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText('Contour C (drag)', ls.sx - 44, ls.sy - rPx - 8);

          // Draggable Brass Paddlewheel
          const pw = paddleRef.current;
          const curlVal = numericalCurl(fnId, pw.x, pw.y);
          // Clamp visual angular speed; 0 for holomorphic z^2
          const spinRate = Math.abs(curlVal) < 1e-4 ? 0 : Math.max(-8, Math.min(8, curlVal * 0.7));
          pw.angle += spinRate * dt;

          const ps = worldToScreen(pw.x, pw.y);
          ctx.save();
          ctx.translate(ps.sx, ps.sy);
          ctx.rotate(-pw.angle);
          ctx.strokeStyle = '#D4A346';
          ctx.lineWidth = 2.6;
          for (let b = 0; b < 4; b++) {
            const a = (b * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(-22 * Math.cos(a), -22 * Math.sin(a));
            ctx.lineTo(22 * Math.cos(a), 22 * Math.sin(a));
            ctx.stroke();
          }
          ctx.fillStyle = '#0D1426';
          ctx.beginPath();
          ctx.arc(0, 0, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#FDE68A';
          ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText('Paddlewheel (drag)', ps.sx + 26, ps.sy + 4);

          // Optional orthogonal ∇u ⊥ ∇v vectors at paddlewheel when f(z) = z^2
          if (showGrads && fnId === 'z2') {
            const { gradU, gradV } = z2Gradients(pw.x, pw.y);
            const gMag = Math.hypot(gradU.x, gradU.y);
            if (gMag > 0.05) {
              const gPx = Math.min(72, 26 + gMag * 16);
              const drawArrow = (gx: number, gy: number, color: string, label: string) => {
                const ux = gx / gMag;
                const uy = gy / gMag;
                const ex = ps.sx + ux * gPx;
                const ey = ps.sy - uy * gPx;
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
                ctx.font = '700 12px ui-sans-serif, system-ui, sans-serif';
                ctx.fillText(label, ex + 6, ey - 4);
              };
              drawArrow(gradU.x, gradU.y, '#38BDF8', '∇u');
              drawArrow(gradV.x, gradV.y, '#7FA070', '∇v');
            }
          }

          hudTimer += dt;
          if (hudTimer > 0.08) {
            hudTimer = 0;
            setReadout({
              curl: Math.abs(curlVal) < 1e-3 ? 0 : curlVal,
              circ: Math.abs(integ.circulation) < 1e-3 ? 0 : integ.circulation,
              flux: Math.abs(integ.flux) < 1e-3 ? 0 : integ.flux,
              px: pw.x,
              py: pw.y,
              lx: lp.x,
              ly: lp.y,
            });
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [fnId, showGrads, size, worldToScreen]);

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    const dPaddle = Math.hypot(wx - paddleRef.current.x, wy - paddleRef.current.y);
    const dLoop = Math.hypot(wx - loopRef.current.x, wy - loopRef.current.y);
    if (dPaddle < 0.45) {
      dragModeRef.current = 'paddle';
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (dLoop < loopRef.current.r + 0.25) {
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

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden rounded-xl border border-slate-800/80 bg-[#060913]"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="block h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Function Switcher */}
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
        {(['z2', 'invZ', 'whirlpool'] as PolyaFnId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setFnId(id)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur transition ${
              fnId === id
                ? 'border-sky-400/80 bg-sky-500/20 text-sky-200'
                : 'border-slate-700/80 bg-[#0D1426]/90 text-slate-300 hover:border-slate-500'
            }`}
          >
            {FN_LABELS[id]}
          </button>
        ))}
        {fnId === 'z2' && (
          <button
            type="button"
            onClick={() => setShowGrads((g) => !g)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur transition ${
              showGrads
                ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-700/80 bg-[#0D1426]/90 text-slate-300 hover:border-slate-500'
            }`}
          >
            Show ∇u ⊥ ∇v
          </button>
        )}
      </div>

      {/* Live Numerical Telemetry Card */}
      <div className="pointer-events-none absolute right-3 top-3 z-10 w-64 rounded-xl border border-slate-700/80 bg-[#0D1426]/92 p-3 text-xs backdrop-blur">
        <div className="mb-1.5 font-semibold uppercase tracking-wider text-slate-400">
          Live Fluid Telemetry
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-amber-300">Paddle curl(V):</span>
          <span className="font-mono text-slate-100">{readout.curl.toFixed(2)} rad/s</span>
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-slate-300">Circulation ∮ V·dr:</span>
          <span className="font-mono text-slate-100">{readout.circ.toFixed(2)}</span>
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-slate-300">Outward Flux ∮ V·n ds:</span>
          <span className="font-mono text-slate-100">{readout.flux.toFixed(2)}</span>
        </div>
        <div className="mt-1.5 border-t border-slate-800 pt-1.5 flex justify-between font-semibold">
          <span className="text-sky-300">∮_C f(z) dz:</span>
          <span className="font-mono text-sky-200">
            {readout.circ.toFixed(2)} {readout.flux >= 0 ? '+' : '−'} {Math.abs(readout.flux).toFixed(2)}i
          </span>
        </div>
      </div>
    </div>
  );
}
