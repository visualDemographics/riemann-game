import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { ONE, abs, c, cpowRealBase, sub } from '../../math/complex.ts';
import { eta, zeta } from '../../math/zeta.ts';

const FAKE_POLE_T = (2 * Math.PI) / Math.LN2; // ~9.06472

export function EtaWallBreakerWidget() {
  const [sigma, setSigma] = useState(1.0);
  const [tProbe, setTProbe] = useState(FAKE_POLE_T);

  const sProbe = c(sigma, tProbe);
  const etaProbe = abs(eta(sProbe));
  const denomProbe = abs(sub(ONE, cpowRealBase(2, sub(ONE, sProbe))));
  const zetaProbeVal = zeta(sProbe);
  const zetaProbe = Number.isFinite(zetaProbeVal.re) ? abs(zetaProbeVal) : Infinity;

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const bounds: ViewportBounds = { xMin: 0, xMax: 16, yMin: 0, yMax: 4.2 };
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = 'rgba(130, 122, 108, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let y = 1; y <= 4; y++) {
        const { sy } = worldToScreen(0, y, width, height, bounds);
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
      }
      ctx.stroke();

      const samples = 180;
      const plotCurve = (color: string, fn: (t: number) => number, dash?: number[]) => {
        ctx.save();
        if (dash) ctx.setLineDash(dash);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const t = (16 * i) / samples;
          const y = Math.min(bounds.yMax, fn(t));
          const pt = worldToScreen(t, y, width, height, bounds);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
        ctx.restore();
      };

      // |eta(sigma + it)| in Prussian Blue
      plotCurve('#1D4E89', (t) => abs(eta(c(sigma, t))));
      // |1 - 2^(1 - s)| in Brass (dashed)
      plotCurve('#B07D2B', (t) => abs(sub(ONE, cpowRealBase(2, sub(ONE, c(sigma, t))))), [4, 3]);
      // |zeta(sigma + it)| in Vermilion
      plotCurve('#C0392B', (t) => {
        const z = zeta(c(sigma, t));
        return Number.isFinite(z.re) ? abs(z) : bounds.yMax;
      });

      // Vertical probe line
      const probePt = worldToScreen(tProbe, 0, width, height, bounds);
      ctx.strokeStyle = '#1A1917';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(probePt.sx, 0);
      ctx.lineTo(probePt.sx, height);
      ctx.stroke();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('Blue: |η| · Brass: |1 − 2¹⁻ˢ| · Red: |ζ|', 12, 20);
    },
    [sigma, tProbe],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSigma(1.0);
              setTProbe(0);
            }}
            className="border border-[#C0392B]/60 bg-[#FCFBF7] px-2.5 py-1 text-xs font-medium text-[#C0392B] hover:bg-[#C0392B]/10 rounded-[2px] cursor-pointer"
          >
            True Pole (s = 1)
          </button>
          <button
            type="button"
            onClick={() => {
              setSigma(1.0);
              setTProbe(FAKE_POLE_T);
            }}
            className="border border-[#1D4E89]/60 bg-[#FCFBF7] px-2.5 py-1 text-xs font-medium text-[#1D4E89] hover:bg-[#1D4E89]/10 rounded-[2px] cursor-pointer"
          >
            Cancelled Fake Pole (t = 2π/ln 2)
          </button>
        </div>

        <span className="font-folio-mono text-xs text-[#1A1917]">
          |η|={etaProbe.toFixed(3)} · |1−2¹⁻ˢ|={denomProbe.toFixed(3)} · |ζ|=
          {Number.isFinite(zetaProbe) ? zetaProbe.toFixed(3) : '∞'}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${sigma}-${tProbe}`}
        ariaLabel="Dirichlet Eta Wall Breaker"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Vertical Slice <KatexBlock tex="\sigma" /></span>
            <span className="font-folio-mono text-[#1A1917]">{sigma.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.5}
            max={1.4}
            step={0.05}
            value={sigma}
            onChange={(e) => setSigma(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Probe <KatexBlock tex="t" /></span>
            <span className="font-folio-mono text-[#1A1917]">{tProbe.toFixed(3)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={16}
            step={0.05}
            value={tProbe}
            onChange={(e) => setTProbe(parseFloat(e.target.value))}
            className="accent-[#B07D2B]"
          />
        </label>
      </div>
    </div>
  );
}
