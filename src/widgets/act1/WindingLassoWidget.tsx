import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { type Complex, c, div, mul, sub } from '../../math/complex.ts';

const ZEROS: readonly Complex[] = [c(-0.7, 0), c(0.7, 0)];
const POLES: readonly Complex[] = [c(0, 0.25)];

function evalF(z: Complex): Complex {
  const num = mul(sub(z, ZEROS[0]), sub(z, ZEROS[1]));
  const den = sub(z, POLES[0]);
  return div(num, den);
}

export function WindingLassoWidget() {
  const [cx, setCx] = useState(0.5);
  const [cy, setCy] = useState(0.1);
  const [radius, setRadius] = useState(0.55);

  const zInside = ZEROS.filter((z) => Math.hypot(z.re - cx, z.im - cy) < radius).length;
  const pInside = POLES.filter((p) => Math.hypot(p.re - cx, p.im - cy) < radius).length;
  const expectedWinding = zInside - pInside;

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const halfW = width / 2;
      // Divider
      ctx.strokeStyle = '#D8D2C5';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(halfW, 0);
      ctx.lineTo(halfW, height);
      ctx.stroke();

      // Left Plane: z-plane
      const zBounds: ViewportBounds = { xMin: -1.6, xMax: 1.6, yMin: -1.3, yMax: 1.3 };
      const zOrig = worldToScreen(0, 0, halfW, height, zBounds);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, zOrig.sy);
      ctx.lineTo(halfW, zOrig.sy);
      ctx.moveTo(zOrig.sx, 0);
      ctx.lineTo(zOrig.sx, height);
      ctx.stroke();

      // Draw lasso circle gamma
      const steps = 160;
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const ang = (2 * Math.PI * i) / steps;
        const zx = cx + radius * Math.cos(ang);
        const zy = cy + radius * Math.sin(ang);
        const pt = worldToScreen(zx, zy, halfW, height, zBounds);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      // Plot zeros (Prussian Blue circles) and pole (Vermilion X)
      for (const z of ZEROS) {
        const pt = worldToScreen(z.re, z.im, halfW, height, zBounds);
        ctx.fillStyle = '#1D4E89';
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of POLES) {
        const pt = worldToScreen(p.re, p.im, halfW, height, zBounds);
        ctx.strokeStyle = '#C0392B';
        ctx.lineWidth = 2.25;
        ctx.beginPath();
        ctx.moveTo(pt.sx - 5, pt.sy - 5);
        ctx.lineTo(pt.sx + 5, pt.sy + 5);
        ctx.moveTo(pt.sx + 5, pt.sy - 5);
        ctx.lineTo(pt.sx - 5, pt.sy + 5);
        ctx.stroke();
      }

      // Right Plane: f(gamma)
      const wBounds: ViewportBounds = { xMin: -2.6, xMax: 2.6, yMin: -2.1, yMax: 2.1 };
      const wOrig = worldToScreen(0, 0, halfW, height, wBounds);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(halfW, wOrig.sy);
      ctx.lineTo(width, wOrig.sy);
      ctx.moveTo(halfW + wOrig.sx, 0);
      ctx.lineTo(halfW + wOrig.sx, height);
      ctx.stroke();

      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const ang = (2 * Math.PI * i) / steps;
        const fz = evalF(c(cx + radius * Math.cos(ang), cy + radius * Math.sin(ang)));
        const clampedRe = Math.max(-2.5, Math.min(2.5, fz.re));
        const clampedIm = Math.max(-2.0, Math.min(2.0, fz.im));
        const pt = worldToScreen(clampedRe, clampedIm, halfW, height, wBounds);
        if (i === 0) ctx.moveTo(halfW + pt.sx, pt.sy);
        else ctx.lineTo(halfW + pt.sx, pt.sy);
      }
      ctx.stroke();

      // Origin marker in w-plane
      ctx.fillStyle = '#C0392B';
      ctx.beginPath();
      ctx.arc(halfW + wOrig.sx, wOrig.sy, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('z-plane (lasso γ)', 10, 20);
      ctx.fillText('w = f(γ) around 0', halfW + 10, 20);
    },
    [cx, cy, radius],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-folio-mono text-[#5E5A52]">
          Zeros enclosed: <strong className="text-[#1D4E89]">{zInside}</strong> · Poles enclosed:{' '}
          <strong className="text-[#C0392B]">{pInside}</strong>
        </span>
        <span className="font-folio-mono px-2.5 py-1 border border-[#B07D2B] bg-[#EAE4D5] rounded-[2px] text-[#1A1917]">
          Winding Number Z − P = {expectedWinding}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${cx}-${cy}-${radius}`}
        className="h-[260px]"
        ariaLabel="Winding Lasso Argument Principle Visualization"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Center <KatexBlock tex="\operatorname{Re}(c)" /></span>
            <span className="font-folio-mono text-[#1A1917]">{cx.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-1.0}
            max={1.0}
            step={0.05}
            value={cx}
            onChange={(e) => setCx(parseFloat(e.target.value))}
            className="accent-[#B07D2B]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Center <KatexBlock tex="\operatorname{Im}(c)" /></span>
            <span className="font-folio-mono text-[#1A1917]">{cy.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-0.8}
            max={0.8}
            step={0.05}
            value={cy}
            onChange={(e) => setCy(parseFloat(e.target.value))}
            className="accent-[#B07D2B]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Lasso Radius <KatexBlock tex="R" /></span>
            <span className="font-folio-mono text-[#1A1917]">{radius.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.25}
            max={1.2}
            step={0.05}
            value={radius}
            onChange={(e) => setRadius(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
      </div>
    </div>
  );
}
