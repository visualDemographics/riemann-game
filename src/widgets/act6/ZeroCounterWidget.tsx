import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { ZETA_ZEROS, riemannVonMangoldtN } from '../../math/explicitFormula.ts';

const BOUNDS: ViewportBounds = { xMin: 0, xMax: 400, yMin: 0, yMax: 210 };

function countZerosUpTo(T: number): number {
  let count = 0;
  for (let i = 0; i < ZETA_ZEROS.length; i++) {
    if (ZETA_ZEROS[i] <= T) count++;
    else break;
  }
  return count;
}

export function ZeroCounterWidget() {
  const [tMax, setTMax] = useState(250);
  const exactCount = countZerosUpTo(tMax);
  const smoothCount = riemannVonMangoldtN(tMax);
  const remainder = exactCount - smoothCount;

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = 'rgba(130, 122, 108, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const gy of [50, 100, 150, 200]) {
        const sy = worldToScreen(0, gy, width, height, BOUNDS).sy;
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
      }
      ctx.stroke();

      // Exact staircase (Brass)
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      let prevPt = worldToScreen(0, 0, width, height, BOUNDS);
      ctx.moveTo(prevPt.sx, prevPt.sy);
      for (let k = 0; k < ZETA_ZEROS.length; k++) {
        const g = ZETA_ZEROS[k];
        const pHoriz = worldToScreen(g, k, width, height, BOUNDS);
        const pVert = worldToScreen(g, k + 1, width, height, BOUNDS);
        ctx.lineTo(pHoriz.sx, pHoriz.sy);
        ctx.lineTo(pVert.sx, pVert.sy);
      }
      const pEnd = worldToScreen(400, ZETA_ZEROS.length, width, height, BOUNDS);
      ctx.lineTo(pEnd.sx, pEnd.sy);
      ctx.stroke();

      // Smooth N(T) (Prussian Blue)
      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const T = (400 * i) / 160;
        const y = Math.max(0, riemannVonMangoldtN(T));
        const pt = worldToScreen(T, y, width, height, BOUNDS);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      // Probe T line
      const px = worldToScreen(tMax, 0, width, height, BOUNDS).sx;
      ctx.strokeStyle = '#C0392B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('Brass: exact zero count · Blue: smooth N(T)', 12, 20);
    },
    [tMax],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-folio-mono">
        <span className="text-[#B07D2B]">Exact N_exact({tMax}) = {exactCount}</span>
        <span className="text-[#1D4E89]">Smooth N({tMax}) = {smoothCount.toFixed(2)}</span>
        <span className="text-[#2D6A4F]">
          S(T) = {remainder >= 0 ? '+' : ''}{remainder.toFixed(2)}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={tMax}
        ariaLabel="Riemann-von Mangoldt Zero Counter"
      />

      <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
        <span className="flex justify-between">
          <span>Height <KatexBlock tex="T" /></span>
          <span className="font-folio-mono text-[#1A1917]">{tMax}</span>
        </span>
        <input
          type="range"
          min={15}
          max={396}
          step={1}
          value={tMax}
          onChange={(e) => setTMax(parseInt(e.target.value, 10))}
          className="accent-[#C0392B]"
        />
      </label>
    </div>
  );
}
