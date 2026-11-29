import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { ZETA_ZEROS } from '../../math/explicitFormula.ts';

const BOUNDS: ViewportBounds = { xMin: -5.0, xMax: 2.0, yMin: -28, yMax: 28 };

export function PerronContourWidget() {
  const [cLine, setCLine] = useState(1.4);

  const harvested = [
    { label: 'Pole at s = 1', term: '+x', active: cLine < 1.0 },
    { label: 'Non-trivial zeros ρ_k', term: '−Σ x^ρ/ρ', active: cLine < 0.5 },
    { label: 'Origin s = 0', term: '−ln(2π)', active: cLine < 0.0 },
    { label: 'Trivial zeros −2, −4, …', term: '−½ln(1−x⁻²)', active: cLine < -2.0 },
  ];

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const orig = worldToScreen(0, 0, width, height, BOUNDS);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, orig.sy);
      ctx.lineTo(width, orig.sy);
      ctx.moveTo(orig.sx, 0);
      ctx.lineTo(orig.sx, height);
      ctx.stroke();

      // Harvested shaded region Re(s) >= cLine
      const cx = worldToScreen(cLine, 0, width, height, BOUNDS).sx;
      ctx.fillStyle = 'rgba(29, 78, 137, 0.06)';
      ctx.fillRect(cx, 0, width - cx, height);

      // Bromwich line Re(s) = cLine
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.stroke();

      // Pole at s = 1 (Vermilion)
      const p1 = worldToScreen(1, 0, width, height, BOUNDS);
      ctx.fillStyle = cLine < 1 ? '#C0392B' : '#5E5A52';
      ctx.beginPath();
      ctx.arc(p1.sx, p1.sy, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Origin s = 0 & trivial zeros -2, -4
      for (const tz of [0, -2, -4]) {
        const pt = worldToScreen(tz, 0, width, height, BOUNDS);
        ctx.fillStyle = cLine < tz ? '#2D6A4F' : '#5E5A52';
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Non-trivial zeros along Re(s) = 0.5
      for (let k = 0; k < 3; k++) {
        const g = ZETA_ZEROS[k];
        for (const sg of [g, -g]) {
          const pt = worldToScreen(0.5, sg, width, height, BOUNDS);
          ctx.fillStyle = cLine < 0.5 ? '#1D4E89' : '#5E5A52';
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText(`Bromwich sweep Re(s) = ${cLine.toFixed(2)}`, 12, 20);
    },
    [cLine],
  );

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {harvested.map((h) => (
          <div
            key={h.label}
            className={`border px-2.5 py-1.5 rounded-[2px] ${
              h.active
                ? 'border-[#2D6A4F] bg-[#2D6A4F]/10 text-[#1A1917]'
                : 'border-[#D8D2C5] bg-[#EFECE3]/60 text-[#5E5A52]'
            }`}
          >
            <div className="font-folio-mono font-semibold">{h.term}</div>
            <div className="text-[11px]">{h.label}</div>
          </div>
        ))}
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={cLine}
        className="h-[240px]"
        ariaLabel="Perron Contour Sweeper"
      />

      <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
        <span className="flex justify-between">
          <span>Sweep Vertical Contour <KatexBlock tex="\operatorname{Re}(s) = c" /></span>
          <span className="font-folio-mono text-[#1A1917]">{cLine.toFixed(2)}</span>
        </span>
        <input
          type="range"
          min={-4.8}
          max={1.8}
          step={0.1}
          value={cLine}
          onChange={(e) => setCLine(parseFloat(e.target.value))}
          className="accent-[#B07D2B]"
        />
      </label>
    </div>
  );
}
