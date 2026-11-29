import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { gammaReal } from '../../math/gamma.ts';

const BOUNDS: ViewportBounds = { xMin: -3.4, xMax: 3.6, yMin: -4.5, yMax: 6.5 };

export function GammaInspectorWidget() {
  const [xVal, setXVal] = useState(0.5);
  const gVal = gammaReal(xVal + 1); // x! = Gamma(x + 1)

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      // Axes
      const origin = worldToScreen(0, 0, width, height, BOUNDS);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, origin.sy);
      ctx.lineTo(width, origin.sy);
      ctx.moveTo(origin.sx, 0);
      ctx.lineTo(origin.sx, height);
      ctx.stroke();

      // Poles of Gamma(x + 1) at x = -1, -2, -3
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(192, 57, 43, 0.55)';
      ctx.lineWidth = 1.25;
      for (const poleX of [-1, -2, -3]) {
        const pt = worldToScreen(poleX, 0, width, height, BOUNDS);
        ctx.beginPath();
        ctx.moveTo(pt.sx, 0);
        ctx.lineTo(pt.sx, height);
        ctx.stroke();
      }
      ctx.restore();

      // Plot y = Gamma(x + 1) segment by segment to avoid pole jumps
      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2.25;
      const samples = 260;
      let penDown = false;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = BOUNDS.xMin + ((BOUNDS.xMax - BOUNDS.xMin) * i) / samples;
        const distToPole = Math.min(
          Math.abs(x + 1),
          Math.abs(x + 2),
          Math.abs(x + 3),
        );
        if (distToPole < 0.03) {
          penDown = false;
          continue;
        }
        const y = gammaReal(x + 1);
        if (!Number.isFinite(y) || y < BOUNDS.yMin - 1 || y > BOUNDS.yMax + 1) {
          penDown = false;
          continue;
        }
        const pt = worldToScreen(x, y, width, height, BOUNDS);
        if (!penDown) {
          ctx.moveTo(pt.sx, pt.sy);
          penDown = true;
        } else {
          ctx.lineTo(pt.sx, pt.sy);
        }
      }
      ctx.stroke();

      // Integer factorials 0!, 1!, 2!, 3!
      for (const k of [0, 1, 2, 3]) {
        const y = gammaReal(k + 1);
        const pt = worldToScreen(k, y, width, height, BOUNDS);
        ctx.fillStyle = '#B07D2B';
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Active cursor
      if (Number.isFinite(gVal)) {
        const clampedY = Math.max(BOUNDS.yMin, Math.min(BOUNDS.yMax, gVal));
        const cur = worldToScreen(xVal, clampedY, width, height, BOUNDS);
        ctx.fillStyle = '#C0392B';
        ctx.beginPath();
        ctx.arc(cur.sx, cur.sy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('y = Γ(x + 1) = x! · poles at x = −1, −2, −3', 12, 20);
    },
    [xVal, gVal],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setXVal(0.5)}
            className="border border-[#D8D2C5] bg-[#EFECE3] px-2.5 py-1 text-xs font-medium text-[#1A1917] hover:border-[#1D4E89] rounded-[2px] cursor-pointer"
          >
            Preset: x = 1/2
          </button>
          <button
            type="button"
            onClick={() => setXVal(-0.5)}
            className="border border-[#D8D2C5] bg-[#EFECE3] px-2.5 py-1 text-xs font-medium text-[#1A1917] hover:border-[#1D4E89] rounded-[2px] cursor-pointer"
          >
            Preset: x = −1/2 (√π)
          </button>
        </div>

        <span className="font-folio-mono text-xs text-[#1D4E89]">
          Γ({(xVal + 1).toFixed(2)}) ={' '}
          {Number.isFinite(gVal) ? gVal.toFixed(4) : '∞ (Pole)'}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={xVal}
        ariaLabel="Gamma Function Curve Inspector"
      />

      <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
        <span className="flex justify-between">
          <span>Input <KatexBlock tex="x" /> in <KatexBlock tex="\Gamma(x + 1)" /></span>
          <span className="font-folio-mono text-[#1A1917]">{xVal.toFixed(2)}</span>
        </span>
        <input
          type="range"
          min={-2.8}
          max={3.1}
          step={0.05}
          value={xVal}
          onChange={(e) => setXVal(parseFloat(e.target.value))}
          className="accent-[#1D4E89]"
        />
      </label>
    </div>
  );
}
