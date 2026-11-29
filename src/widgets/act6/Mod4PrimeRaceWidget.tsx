import { useCallback, useMemo, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { c } from '../../math/complex.ts';
import { PRIMES } from '../../math/explicitFormula.ts';
import { dirichletLChi4 } from '../../math/zeta.ts';

export function Mod4PrimeRaceWidget() {
  const [xMax, setXMax] = useState(1200);

  const l1Chi4 = useMemo(() => dirichletLChi4(c(1, 0)).re, []);

  // Precompute race trajectory (p, lead = pi(p;4,3) - pi(p;4,1)) up to 3000
  const raceData = useMemo(() => {
    const pts: Array<{ x: number; c1: number; c3: number; lead: number }> = [];
    let c1 = 0;
    let c3 = 0;
    for (const p of PRIMES) {
      if (p > 3000) break;
      if (p % 4 === 1) c1++;
      else if (p % 4 === 3) c3++;
      pts.push({ x: p, c1, c3, lead: c3 - c1 });
    }
    return pts;
  }, []);

  const visiblePts = useMemo(
    () => raceData.filter((pt) => pt.x <= xMax),
    [raceData, xMax],
  );
  const last = visiblePts[visiblePts.length - 1] ?? { c1: 0, c3: 0, lead: 0 };

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      let minLead = -2;
      let maxLead = 4;
      for (const pt of visiblePts) {
        if (pt.lead < minLead) minLead = pt.lead;
        if (pt.lead > maxLead) maxLead = pt.lead;
      }
      const bounds: ViewportBounds = {
        xMin: 0,
        xMax,
        yMin: minLead - 2,
        yMax: maxLead + 2,
      };

      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const zeroY = worldToScreen(0, 0, width, height, bounds).sy;
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.35)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, zeroY);
      ctx.lineTo(width, zeroY);
      ctx.stroke();

      // Lead curve
      ctx.strokeStyle = last.lead >= 0 ? '#1D4E89' : '#C0392B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < visiblePts.length; i++) {
        const pt = worldToScreen(visiblePts[i].x, visiblePts[i].lead, width, height, bounds);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('Chebyshev Bias: π(x; 4, 3) − π(x; 4, 1)', 12, 20);
    },
    [visiblePts, xMax, last.lead],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-folio-mono">
        <span className="text-[#1D4E89]">π(x; 4, 3) = {last.c3}</span>
        <span className="text-[#C0392B]">π(x; 4, 1) = {last.c1}</span>
        <span className="text-[#2D6A4F]">
          Lead = {last.lead >= 0 ? `+${last.lead}` : last.lead} · L(1, χ₄) = {l1Chi4.toFixed(4)}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={xMax}
        ariaLabel="Mod-4 Prime Race Chebyshev Bias"
      />

      <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
        <span className="flex justify-between">
          <span>Upper Bound <KatexBlock tex="X_{\max}" /></span>
          <span className="font-folio-mono text-[#1A1917]">{xMax}</span>
        </span>
        <input
          type="range"
          min={100}
          max={3000}
          step={50}
          value={xMax}
          onChange={(e) => setXMax(parseInt(e.target.value, 10))}
          className="accent-[#1D4E89]"
        />
      </label>
    </div>
  );
}
