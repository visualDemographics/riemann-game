import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';

function jacobiTheta(t: number): number {
  let sum = 1;
  for (let n = 1; n <= 15; n++) {
    sum += 2 * Math.exp(-Math.PI * n * n * t);
  }
  return sum;
}

const BOUNDS: ViewportBounds = { xMin: 0.2, xMax: 3.0, yMin: 0.8, yMax: 2.8 };

export function JacobiThetaWidget() {
  const [t0, setT0] = useState(0.5);
  const lhs = jacobiTheta(1 / t0);
  const rhs = Math.sqrt(t0) * jacobiTheta(t0);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      // t = 1 inversion line
      const x1 = worldToScreen(1, 0, width, height, BOUNDS).sx;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, 0);
      ctx.lineTo(x1, height);
      ctx.stroke();
      ctx.restore();

      // theta(t) in Prussian Blue
      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2.25;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const t = BOUNDS.xMin + ((BOUNDS.xMax - BOUNDS.xMin) * i) / 140;
        const y = jacobiTheta(t);
        const pt = worldToScreen(t, y, width, height, BOUNDS);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      // Probe points t0 and 1/t0
      const pA = worldToScreen(t0, jacobiTheta(t0), width, height, BOUNDS);
      const pB = worldToScreen(1 / t0, jacobiTheta(1 / t0), width, height, BOUNDS);
      ctx.fillStyle = '#C0392B';
      ctx.beginPath();
      ctx.arc(pA.sx, pA.sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2D6A4F';
      ctx.beginPath();
      ctx.arc(pB.sx, pB.sy, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('θ(t) · t = 1 mirror', 12, 20);
    },
    [t0],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-folio-mono">
        <span className="text-[#1D4E89]">θ(1/{t0.toFixed(2)}) = {lhs.toFixed(6)}</span>
        <span className="text-[#2D6A4F]">√t·θ(t) = {rhs.toFixed(6)}</span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={t0}
        className="h-[240px]"
        ariaLabel="Jacobi Theta Time-Inversion Symmetry"
      />

      <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
        <span className="flex justify-between">
          <span>Time Scale <KatexBlock tex="t_0" /></span>
          <span className="font-folio-mono text-[#1A1917]">{t0.toFixed(2)}</span>
        </span>
        <input
          type="range"
          min={0.35}
          max={2.6}
          step={0.05}
          value={t0}
          onChange={(e) => setT0(parseFloat(e.target.value))}
          className="accent-[#1D4E89]"
        />
      </label>
    </div>
  );
}
