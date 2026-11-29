import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { abs, c } from '../../math/complex.ts';
import { zeta } from '../../math/zeta.ts';

const BOUNDS: ViewportBounds = { xMin: 0, xMax: Math.PI * 2, yMin: -0.6, yMax: 8.6 };

export function TrigShieldWidget() {
  const [sigma, setSigma] = useState(1.08);
  const [t, setT] = useState(14.13);

  const z0 = abs(zeta(c(sigma, 0)));
  const z1 = abs(zeta(c(sigma, t)));
  const z2 = abs(zeta(c(sigma, 2 * t)));
  const product = Math.pow(z0, 3) * Math.pow(z1, 4) * z2;

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const zeroY = worldToScreen(0, 0, width, height, BOUNDS).sy;
      ctx.strokeStyle = '#C0392B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, zeroY);
      ctx.lineTo(width, zeroY);
      ctx.stroke();

      // 3 + 4cos(theta) + cos(2theta) in Prussian Blue
      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const th = (2 * Math.PI * i) / 160;
        const y = 3 + 4 * Math.cos(th) + Math.cos(2 * th);
        const pt = worldToScreen(th, y, width, height, BOUNDS);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      // Touchdown at theta = pi
      const touch = worldToScreen(Math.PI, 0, width, height, BOUNDS);
      ctx.fillStyle = '#B07D2B';
      ctx.beginPath();
      ctx.arc(touch.sx, touch.sy, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('3 + 4cos θ + cos 2θ = 2(1 + cos θ)² ≥ 0 (floor at θ = π)', 12, 20);
    },
    [],
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-folio-mono">
        <div className="border border-[#D8D2C5] bg-[#F7F4EC] p-2 rounded-[2px]">
          <div className="text-[#5E5A52]">|ζ(σ)|³</div>
          <div className="text-[#C0392B] font-semibold">{Math.pow(z0, 3).toFixed(2)}</div>
        </div>
        <div className="border border-[#D8D2C5] bg-[#F7F4EC] p-2 rounded-[2px]">
          <div className="text-[#5E5A52]">|ζ(σ+it)|⁴</div>
          <div className="text-[#1D4E89] font-semibold">{Math.pow(z1, 4).toFixed(4)}</div>
        </div>
        <div className="border border-[#D8D2C5] bg-[#F7F4EC] p-2 rounded-[2px]">
          <div className="text-[#5E5A52]">|ζ(σ+2it)|</div>
          <div className="text-[#B07D2B] font-semibold">{z2.toFixed(3)}</div>
        </div>
        <div className="border border-[#2D6A4F] bg-[#2D6A4F]/10 p-2 rounded-[2px]">
          <div className="text-[#5E5A52]">Product (≥ 1)</div>
          <div className="text-[#2D6A4F] font-semibold">{product.toFixed(3)}</div>
        </div>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion="trig-shield"
        className="h-[240px]"
        ariaLabel="Trig Shield Non-Negativity Curve"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Probe <KatexBlock tex="\sigma > 1" /></span>
            <span className="font-folio-mono text-[#1A1917]">{sigma.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={1.02}
            max={1.5}
            step={0.01}
            value={sigma}
            onChange={(e) => setSigma(parseFloat(e.target.value))}
            className="accent-[#C0392B]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Height <KatexBlock tex="t" /></span>
            <span className="font-folio-mono text-[#1A1917]">{t.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={1}
            max={20}
            step={0.1}
            value={t}
            onChange={(e) => setT(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
      </div>
    </div>
  );
}
