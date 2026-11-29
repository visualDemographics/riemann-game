import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { c } from '../../math/complex.ts';
import { dirichletPartialChain, eta, etaPartialChain } from '../../math/zeta.ts';

export function SpiralArmWidget() {
  const [sigma, setSigma] = useState(0.75);
  const [t, setT] = useState(8.5);
  const [terms, setTerms] = useState(32);
  const [overlay, setOverlay] = useState<'both' | 'zeta' | 'eta'>('both');

  const s = c(sigma, t);
  const etaExact = eta(s);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const zChain = dirichletPartialChain(s, terms);
      const eChain = etaPartialChain(s, terms);

      const halfH = 1.65;
      const halfW = halfH * (width / Math.max(1, height));
      const bounds: ViewportBounds = {
        xMin: -halfW * 0.65,
        xMax: halfW * 1.35,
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

      // Zeta partial chain
      if (overlay === 'both' || overlay === 'zeta') {
        ctx.strokeStyle = sigma > 1 ? '#2D6A4F' : '#C0392B';
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        for (let i = 0; i < zChain.length; i++) {
          const pt = worldToScreen(zChain[i].re, zChain[i].im, width, height, bounds);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
      }

      // Eta partial chain
      if (overlay === 'both' || overlay === 'eta') {
        ctx.strokeStyle = '#1D4E89';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < eChain.length; i++) {
          const pt = worldToScreen(eChain[i].re, eChain[i].im, width, height, bounds);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();

        // Exact eta(s) crosshair in Brass
        const target = worldToScreen(etaExact.re, etaExact.im, width, height, bounds);
        ctx.strokeStyle = '#B07D2B';
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(target.sx - 7, target.sy);
        ctx.lineTo(target.sx + 7, target.sy);
        ctx.moveTo(target.sx, target.sy - 7);
        ctx.lineTo(target.sx, target.sy + 7);
        ctx.stroke();
      }

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText(
        sigma <= 1
          ? 'Red: ζ(s) partial sum (Re(s) ≤ 1 wall) · Blue: η(s) converges!'
          : 'Re(s) > 1: both ζ(s) and η(s) converge',
        12,
        20,
      );
    },
    [s, terms, overlay, sigma, etaExact],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex border border-[#D8D2C5] bg-[#EFECE3] p-0.5 rounded-[2px]">
          {(['both', 'zeta', 'eta'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setOverlay(m)}
              className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
                overlay === m
                  ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                  : 'text-[#5E5A52]'
              }`}
            >
              {m === 'both' ? 'Compare Both' : m === 'zeta' ? 'ζ(s) Only' : 'η(s) Only'}
            </button>
          ))}
        </div>

        <span className="font-folio-mono text-xs text-[#1D4E89]">
          η({sigma.toFixed(2)} + {t.toFixed(1)}i) ≈ {etaExact.re.toFixed(3)}{' '}
          {etaExact.im >= 0 ? '+' : '−'} {Math.abs(etaExact.im).toFixed(3)}i
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${sigma}-${t}-${terms}-${overlay}`}
        ariaLabel="Zeta vs Eta Polygonal Spiral Arm"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Real Part <KatexBlock tex="\sigma" /></span>
            <span className="font-folio-mono text-[#1A1917]">{sigma.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.25}
            max={1.8}
            step={0.05}
            value={sigma}
            onChange={(e) => setSigma(parseFloat(e.target.value))}
            className="accent-[#C0392B]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Imaginary Part <KatexBlock tex="t" /></span>
            <span className="font-folio-mono text-[#1A1917]">{t.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={0.5}
            max={18}
            step={0.5}
            value={t}
            onChange={(e) => setT(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Terms <KatexBlock tex="N" /></span>
            <span className="font-folio-mono text-[#1A1917]">{terms}</span>
          </span>
          <input
            type="range"
            min={8}
            max={70}
            step={1}
            value={terms}
            onChange={(e) => setTerms(parseInt(e.target.value, 10))}
            className="accent-[#B07D2B]"
          />
        </label>
      </div>
    </div>
  );
}
