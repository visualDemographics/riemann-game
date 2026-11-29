import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { c } from '../../math/complex.ts';
import { dirichletPartialChain, etaPartialChain } from '../../math/zeta.ts';

export function InfiniteBoxWidget() {
  const [mode, setMode] = useState<'geometric' | 'harmonic'>('geometric');
  const [ratio, setRatio] = useState(0.65);
  const [terms, setTerms] = useState(18);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      if (mode === 'geometric') {
        const maxTerms = 24;
        let sum = 0;
        const partials: number[] = [];
        for (let k = 0; k < maxTerms; k++) {
          sum += Math.pow(ratio, k);
          partials.push(sum);
        }

        const yMin = Math.min(-0.5, ...partials) - 0.3;
        const yMax = Math.max(3.5, Math.min(8, Math.max(...partials) + 0.5));
        const bounds: ViewportBounds = { xMin: 0, xMax: maxTerms + 1, yMin, yMax };

        // Grid
        ctx.strokeStyle = 'rgba(130, 122, 108, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
          const { sy } = worldToScreen(0, y, width, height, bounds);
          ctx.moveTo(0, sy);
          ctx.lineTo(width, sy);
        }
        ctx.stroke();

        // Convergence ceiling 1/(1-r) when |r| < 1
        if (Math.abs(ratio) < 0.98) {
          const limit = 1 / (1 - ratio);
          const { sy } = worldToScreen(0, limit, width, height, bounds);
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = '#B07D2B';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, sy);
          ctx.lineTo(width, sy);
          ctx.stroke();
          ctx.restore();
        }

        // Partial sum bars & polyline
        ctx.strokeStyle = Math.abs(ratio) < 1 ? '#1D4E89' : '#C0392B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < partials.length; i++) {
          const { sx, sy } = worldToScreen(i + 1, partials[i], width, height, bounds);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();

        for (let i = 0; i < partials.length; i++) {
          const { sx, sy } = worldToScreen(i + 1, partials[i], width, height, bounds);
          ctx.fillStyle = Math.abs(ratio) < 1 ? '#1D4E89' : '#C0392B';
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Harmonic sum n^(-1) vs Alternating eta(1)
        const sOne = c(1, 0);
        const harm = dirichletPartialChain(sOne, terms);
        const alt = etaPartialChain(sOne, terms);

        const maxY = Math.max(2.5, harm[harm.length - 1].re + 0.4);
        const bounds: ViewportBounds = { xMin: 0, xMax: terms + 1, yMin: 0, yMax: maxY };

        // ln(2) target line
        const ln2Pos = worldToScreen(0, Math.LN2, width, height, bounds);
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#B07D2B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, ln2Pos.sy);
        ctx.lineTo(width, ln2Pos.sy);
        ctx.stroke();
        ctx.restore();

        // Harmonic drift (Vermilion)
        ctx.strokeStyle = '#C0392B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 1; i < harm.length; i++) {
          const { sx, sy } = worldToScreen(i, harm[i].re, width, height, bounds);
          if (i === 1) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();

        // Alternating lock-in (Prussian Blue)
        ctx.strokeStyle = '#1D4E89';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 1; i < alt.length; i++) {
          const { sx, sy } = worldToScreen(i, alt[i].re, width, height, bounds);
          if (i === 1) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
    },
    [mode, ratio, terms],
  );

  const converges = Math.abs(ratio) < 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex border border-[#D8D2C5] bg-[#EFECE3] p-0.5 rounded-[2px]">
          <button
            type="button"
            onClick={() => setMode('geometric')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'geometric'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Geometric Box <KatexBlock tex="\sum r^n" />
          </button>
          <button
            type="button"
            onClick={() => setMode('harmonic')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'harmonic'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Harmonic vs. Alternating
          </button>
        </div>

        <span
          className={`font-folio-mono text-xs ${
            mode === 'geometric'
              ? converges
                ? 'text-[#2D6A4F]'
                : 'text-[#C0392B]'
              : 'text-[#1D4E89]'
          }`}
        >
          {mode === 'geometric'
            ? converges
              ? `1/(1−r) = ${(1 / (1 - ratio)).toFixed(3)}`
              : 'Wall |r| ≥ 1: Diverges'
            : `η(1) = ln 2 ≈ ${Math.LN2.toFixed(4)}`}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${mode}-${ratio}-${terms}`}
        ariaLabel="Series Convergence Comparison"
      />

      {mode === 'geometric' ? (
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Common Ratio <KatexBlock tex="r" /></span>
            <span className="font-folio-mono text-[#1A1917]">{ratio.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-1.1}
            max={1.1}
            step={0.05}
            value={ratio}
            onChange={(e) => setRatio(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
      ) : (
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Partial Sum Terms <KatexBlock tex="N" /></span>
            <span className="font-folio-mono text-[#1A1917]">{terms}</span>
          </span>
          <input
            type="range"
            min={4}
            max={60}
            step={1}
            value={terms}
            onChange={(e) => setTerms(parseInt(e.target.value, 10))}
            className="accent-[#1D4E89]"
          />
        </label>
      )}
    </div>
  );
}
