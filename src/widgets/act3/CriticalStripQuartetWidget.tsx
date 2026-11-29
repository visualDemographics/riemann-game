import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { ZETA_ZEROS } from '../../math/explicitFormula.ts';
import { hardyZ } from '../../math/zeta.ts';

export function CriticalStripQuartetWidget() {
  const [deltaSigma, setDeltaSigma] = useState(0);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const splitX = width * 0.58;
      // Divider
      ctx.strokeStyle = '#D8D2C5';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, height);
      ctx.stroke();

      // Left: Critical Strip 0 < sigma < 1, t in [0, 36]
      const stripBounds: ViewportBounds = { xMin: -0.15, xMax: 1.15, yMin: 0, yMax: 36 };
      const sx0 = worldToScreen(0, 0, splitX, height, stripBounds).sx;
      const sx1 = worldToScreen(1, 0, splitX, height, stripBounds).sx;
      const sxHalf = worldToScreen(0.5, 0, splitX, height, stripBounds).sx;

      ctx.fillStyle = 'rgba(29, 78, 137, 0.06)';
      ctx.fillRect(sx0, 0, sx1 - sx0, height);

      // Shutter walls sigma = 0, 1
      ctx.strokeStyle = '#5E5A52';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx0, 0);
      ctx.lineTo(sx0, height);
      ctx.moveTo(sx1, 0);
      ctx.lineTo(sx1, height);
      ctx.stroke();

      // Critical line Re(s) = 1/2
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(sxHalf, 0);
      ctx.lineTo(sxHalf, height);
      ctx.stroke();
      ctx.restore();

      // Zeros 1..5
      for (let k = 0; k < 5; k++) {
        const g = ZETA_ZEROS[k];
        if (k === 0 && deltaSigma > 0.01) {
          const pLeft = worldToScreen(0.5 - deltaSigma, g, splitX, height, stripBounds);
          const pRight = worldToScreen(0.5 + deltaSigma, g, splitX, height, stripBounds);
          ctx.strokeStyle = 'rgba(192, 57, 43, 0.6)';
          ctx.beginPath();
          ctx.moveTo(pLeft.sx, pLeft.sy);
          ctx.lineTo(pRight.sx, pRight.sy);
          ctx.stroke();

          ctx.fillStyle = '#C0392B';
          ctx.beginPath();
          ctx.arc(pLeft.sx, pLeft.sy, 5, 0, Math.PI * 2);
          ctx.arc(pRight.sx, pRight.sy, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const p = worldToScreen(0.5, g, splitX, height, stripBounds);
          ctx.fillStyle = '#1D4E89';
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Right: Hardy Z(t) along vertical t in [0, 36]
      const rightW = width - splitX;
      const zBounds: ViewportBounds = { xMin: -2.8, xMax: 2.8, yMin: 0, yMax: 36 };
      const zx0 = splitX + worldToScreen(0, 0, rightW, height, zBounds).sx;
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(zx0, 0);
      ctx.lineTo(zx0, height);
      ctx.stroke();

      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const samples = 140;
      for (let i = 0; i <= samples; i++) {
        const t = (35 * i) / samples;
        const zVal = Math.max(-2.6, Math.min(2.6, hardyZ(t)));
        const pt = worldToScreen(zVal, t, rightW, height, zBounds);
        if (i === 0) ctx.moveTo(splitX + pt.sx, pt.sy);
        else ctx.lineTo(splitX + pt.sx, pt.sy);
      }
      ctx.stroke();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('Critical Strip (0 < σ < 1)', 12, 20);
      ctx.fillText('Hardy Z(t)', splitX + 12, 20);
    },
    [deltaSigma],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-folio-mono text-[#5E5A52]">
          {deltaSigma > 0.01
            ? `Off-line quartet: (0.5 ± ${deltaSigma.toFixed(2)}) ± iγ₁`
            : 'All 5 zeros locked on critical line Re(s) = 1/2'}
        </span>
        {deltaSigma > 0 && (
          <button
            type="button"
            onClick={() => setDeltaSigma(0)}
            className="border border-[#2D6A4F] px-2.5 py-1 text-xs font-medium text-[#2D6A4F] hover:bg-[#2D6A4F]/10 rounded-[2px] cursor-pointer"
          >
            Snap Back to Critical Line
          </button>
        )}
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={deltaSigma}
        ariaLabel="Critical Strip and Hardy Z-function"
      />

      <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
        <span className="flex justify-between">
          <span>Off-Line Quartet Split <KatexBlock tex="\delta_\sigma" /></span>
          <span className="font-folio-mono text-[#1A1917]">{deltaSigma.toFixed(2)}</span>
        </span>
        <input
          type="range"
          min={0}
          max={0.4}
          step={0.02}
          value={deltaSigma}
          onChange={(e) => setDeltaSigma(parseFloat(e.target.value))}
          className="accent-[#C0392B]"
        />
      </label>
    </div>
  );
}
