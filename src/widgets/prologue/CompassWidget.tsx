import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { c, cpowRealBase, fromPolar } from '../../math/complex.ts';

const CLOCK_COLORS = ['#5E5A52', '#1D4E89', '#B07D2B', '#C0392B'] as const;

export function CompassWidget() {
  const [mode, setMode] = useState<'polar' | 'clock'>('polar');
  const [radius, setRadius] = useState(1.2);
  const [theta, setTheta] = useState(0.85);
  const [tParam, setTParam] = useState(3.2);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const halfH = 1.65;
      const halfW = halfH * (width / Math.max(1, height));
      const bounds: ViewportBounds = {
        xMin: -halfW,
        xMax: halfW,
        yMin: -halfH,
        yMax: halfH,
      };

      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = 'rgba(130, 122, 108, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const maxGx = Math.floor(halfW * 2) / 2;
      for (let gx = -maxGx; gx <= maxGx; gx += 0.5) {
        const { sx } = worldToScreen(gx, 0, width, height, bounds);
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, height);
      }
      for (let gy = -1.5; gy <= 1.5; gy += 0.5) {
        const { sy } = worldToScreen(0, gy, width, height, bounds);
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
      }
      ctx.stroke();

      const origin = worldToScreen(0, 0, width, height, bounds);
      // Axes
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.5)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, origin.sy);
      ctx.lineTo(width, origin.sy);
      ctx.moveTo(origin.sx, 0);
      ctx.lineTo(origin.sx, height);
      ctx.stroke();

      // Unit circle |z| = 1 (aspect-preserved)
      const unitRight = worldToScreen(1, 0, width, height, bounds);
      const unitTop = worldToScreen(0, 1, width, height, bounds);
      const rx = Math.abs(unitRight.sx - origin.sx);
      const ry = Math.abs(origin.sy - unitTop.sy);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(176, 125, 43, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(origin.sx, origin.sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (mode === 'polar') {
        const z = fromPolar(radius, theta);
        const pt = worldToScreen(z.re, z.im, width, height, bounds);

        // Angle arc
        ctx.strokeStyle = '#B07D2B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(origin.sx, origin.sy, rx * 0.28, ry * 0.28, 0, 0, -theta, true);
        ctx.stroke();

        // Vector
        ctx.strokeStyle = '#1D4E89';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(origin.sx, origin.sy);
        ctx.lineTo(pt.sx, pt.sy);
        ctx.stroke();

        ctx.fillStyle = '#C0392B';
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Logarithmic Clock: n^{-it} for n = 1, 2, 3, 4
        for (let n = 1; n <= 4; n++) {
          const z = cpowRealBase(n, c(0, -tParam));
          const pt = worldToScreen(z.re, z.im, width, height, bounds);
          const color = CLOCK_COLORS[n - 1];

          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(origin.sx, origin.sy);
          ctx.lineTo(pt.sx, pt.sy);
          ctx.stroke();

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, 4.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '12px ui-monospace, monospace';
          ctx.fillText(`n=${n}`, pt.sx + 7, pt.sy - 6);
        }
      }
    },
    [mode, radius, theta, tParam],
  );

  const zPolar = fromPolar(radius, theta);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex border border-[#D8D2C5] bg-[#EFECE3] p-0.5 rounded-[2px]">
          <button
            type="button"
            onClick={() => setMode('polar')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'polar' ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]' : 'text-[#5E5A52]'
            }`}
          >
            Polar Vector <KatexBlock tex="re^{i\theta}" />
          </button>
          <button
            type="button"
            onClick={() => setMode('clock')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'clock' ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]' : 'text-[#5E5A52]'
            }`}
          >
            Logarithmic Clock <KatexBlock tex="n^{-it}" />
          </button>
        </div>

        <div className="font-folio-mono text-xs text-[#5E5A52]">
          {mode === 'polar'
            ? `z = ${zPolar.re.toFixed(2)} ${zPolar.im >= 0 ? '+' : '−'} ${Math.abs(zPolar.im).toFixed(2)}i`
            : `t = ${tParam.toFixed(2)} · speeds: 0, ln2, ln3, ln4`}
        </div>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${mode}-${radius}-${theta}-${tParam}`}
        ariaLabel="Complex Compass and Logarithmic Clock"
      />

      {mode === 'polar' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
            <span className="flex justify-between">
              <span>Radius <KatexBlock tex="r" /></span>
              <span className="font-folio-mono text-[#1A1917]">{radius.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={0.2}
              max={1.5}
              step={0.05}
              value={radius}
              onChange={(e) => setRadius(parseFloat(e.target.value))}
              className="accent-[#1D4E89]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
            <span className="flex justify-between">
              <span>Angle <KatexBlock tex="\theta" /> (rad)</span>
              <span className="font-folio-mono text-[#1A1917]">{theta.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={0}
              max={6.28}
              step={0.04}
              value={theta}
              onChange={(e) => setTheta(parseFloat(e.target.value))}
              className="accent-[#B07D2B]"
            />
          </label>
        </div>
      ) : (
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Frequency Parameter <KatexBlock tex="t" /></span>
            <span className="font-folio-mono text-[#1A1917]">{tParam.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={15}
            step={0.05}
            value={tParam}
            onChange={(e) => setTParam(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
      )}
    </div>
  );
}
