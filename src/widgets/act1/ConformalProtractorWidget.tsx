import { useCallback, useEffect, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { type Complex, add, c, mul, scale, sub } from '../../math/complex.ts';

function morphMap(z: Complex, tau: number): Complex {
  // w(z; tau) = (1 - tau)*z + tau*z^2
  const z2 = mul(z, z);
  return add(scale(z, 1 - tau), scale(z2, tau));
}

export function ConformalProtractorWidget() {
  const [tau, setTau] = useState(1.0);
  const [playing, setPlaying] = useState(false);
  const [x0, setX0] = useState(0.55);
  const [y0, setY0] = useState(0.35);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let dir = 1;
    let cur = tau;
    const step = () => {
      cur += 0.012 * dir;
      if (cur >= 1) {
        cur = 1;
        dir = -1;
      } else if (cur <= 0) {
        cur = 0;
        dir = 1;
      }
      setTau(cur);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const z0 = c(x0, y0);
  const w0 = morphMap(z0, tau);
  // Derivative w'(z0) = (1 - tau) + 2*tau*z0; at z0 = 0 and tau = 1, angles double to 180 deg
  const isCriticalZero = Math.hypot(x0, y0) < 0.03 && tau > 0.95;
  const eps = 0.02;
  const dH = sub(morphMap(c(x0 + eps, y0), tau), w0);
  const dV = sub(morphMap(c(x0, y0 + eps), tau), w0);
  const magH = Math.hypot(dH.re, dH.im);
  const magV = Math.hypot(dV.re, dV.im);
  let angleDeg = 90;
  if (isCriticalZero) {
    angleDeg = 180;
  } else if (magH > 1e-8 && magV > 1e-8) {
    const dot = (dH.re * dV.re + dH.im * dV.im) / (magH * magV);
    angleDeg = (Math.acos(Math.max(-1, Math.min(1, dot))) * 180) / Math.PI;
  }

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const halfH = 2.1;
      const halfW = halfH * (width / Math.max(1, height));
      const bounds: ViewportBounds = {
        xMin: -halfW,
        xMax: halfW,
        yMin: -halfH,
        yMax: halfH,
      };

      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      // Axes
      const origin = worldToScreen(0, 0, width, height, bounds);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, origin.sy);
      ctx.lineTo(width, origin.sy);
      ctx.moveTo(origin.sx, 0);
      ctx.lineTo(origin.sx, height);
      ctx.stroke();

      // Transformed grid lines in Prussian Blue / Brass
      const gridRange = 1.2;
      const lines = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2];
      const samples = 48;

      for (const gy of lines) {
        ctx.strokeStyle = Math.abs(gy - y0) < 0.05 ? '#B07D2B' : 'rgba(29, 78, 137, 0.35)';
        ctx.lineWidth = Math.abs(gy - y0) < 0.05 ? 1.8 : 1;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const gx = -gridRange + (2 * gridRange * i) / samples;
          const w = morphMap(c(gx, gy), tau);
          const pt = worldToScreen(w.re, w.im, width, height, bounds);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
      }

      for (const gx of lines) {
        ctx.strokeStyle = Math.abs(gx - x0) < 0.05 ? '#B07D2B' : 'rgba(29, 78, 137, 0.35)';
        ctx.lineWidth = Math.abs(gx - x0) < 0.05 ? 1.8 : 1;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const gy = -gridRange + (2 * gridRange * i) / samples;
          const w = morphMap(c(gx, gy), tau);
          const pt = worldToScreen(w.re, w.im, width, height, bounds);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
      }

      // Local protractor tangents at w(z0)
      const p0 = worldToScreen(w0.re, w0.im, width, height, bounds);
      const scaleLen = 36;
      const color = isCriticalZero ? '#C0392B' : '#1D4E89';

      if (magH > 1e-8 && magV > 1e-8) {
        const uH = { re: dH.re / magH, im: dH.im / magH };
        const uV = { re: dV.re / magV, im: dV.im / magV };

        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p0.sx + uH.re * scaleLen, p0.sy - uH.im * scaleLen);
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p0.sx + uV.re * scaleLen, p0.sy - uV.im * scaleLen);
        ctx.stroke();
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p0.sx, p0.sy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    },
    [tau, x0, y0, w0, dH, dV, magH, magV, isCriticalZero],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 border border-[#D8D2C5] bg-[#EFECE3] px-3 py-1 text-xs font-medium text-[#1A1917] hover:border-[#1D4E89] rounded-[2px] cursor-pointer"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Morph Grid'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setX0(0);
              setY0(0);
              setTau(1);
            }}
            className="border border-[#C0392B]/50 bg-[#FCFBF7] px-3 py-1 text-xs font-medium text-[#C0392B] hover:bg-[#C0392B]/10 rounded-[2px] cursor-pointer"
          >
            Snap to z₀ = 0
          </button>
        </div>

        <span
          className={`font-folio-mono text-xs px-2.5 py-1 border rounded-[2px] ${
            isCriticalZero
              ? 'border-[#C0392B] bg-[#C0392B]/10 text-[#C0392B]'
              : 'border-[#2D6A4F] bg-[#2D6A4F]/10 text-[#2D6A4F]'
          }`}
        >
          Protractor Angle: {angleDeg.toFixed(1)}°{' '}
          {isCriticalZero ? '(Conformal Break: f′(0) = 0)' : '(Conformal)'}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${tau.toFixed(3)}-${x0}-${y0}`}
        ariaLabel="Conformal z-squared grid warper and protractor"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Morph <KatexBlock tex="\tau" /> (<KatexBlock tex="z \to z^2" />)</span>
            <span className="font-folio-mono text-[#1A1917]">{tau.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={tau}
            onChange={(e) => {
              setPlaying(false);
              setTau(parseFloat(e.target.value));
            }}
            className="accent-[#1D4E89]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Probe <KatexBlock tex="x_0" /></span>
            <span className="font-folio-mono text-[#1A1917]">{x0.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-1.1}
            max={1.1}
            step={0.05}
            value={x0}
            onChange={(e) => setX0(parseFloat(e.target.value))}
            className="accent-[#B07D2B]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Probe <KatexBlock tex="y_0" /></span>
            <span className="font-folio-mono text-[#1A1917]">{y0.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-1.1}
            max={1.1}
            step={0.05}
            value={y0}
            onChange={(e) => setY0(parseFloat(e.target.value))}
            className="accent-[#B07D2B]"
          />
        </label>
      </div>
    </div>
  );
}
