import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';

export function IdentityFogWidget() {
  const [mode, setMode] = useState<'floppy' | 'rigid'>('rigid');
  const [bend, setBend] = useState(0.4);
  const [shear, setShear] = useState(0.35);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      if (mode === 'floppy') {
        const bounds: ViewportBounds = { xMin: -1.5, xMax: 2.5, yMin: -1.5, yMax: 2.0 };
        const split = worldToScreen(1, 0, width, height, bounds);

        // Known patch x >= 1
        ctx.fillStyle = 'rgba(29, 78, 137, 0.06)';
        ctx.fillRect(split.sx, 0, width - split.sx, height);

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#B07D2B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(split.sx, 0);
        ctx.lineTo(split.sx, height);
        ctx.stroke();
        ctx.restore();

        // Fixed smooth curve on x >= 1: y = 0.4*(x - 1)^2
        ctx.strokeStyle = '#1D4E89';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const x = 1 + (1.5 * i) / 60;
          const y = 0.4 * (x - 1) * (x - 1);
          const pt = worldToScreen(x, y, width, height, bounds);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();

        // Infinitely many C^infty extensions on x < 1: y = bend * (1 - x)^3
        ctx.strokeStyle = '#C0392B';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const x = -1.5 + (2.5 * i) / 80;
          const t = 1 - x;
          const y = bend * t * t * t * 0.25;
          const pt = worldToScreen(x, y, width, height, bounds);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();

        ctx.fillStyle = '#5E5A52';
        ctx.font = '12px ui-monospace, monospace';
        ctx.fillText('Unconstrained C∞ extensions (x < 1)', 14, 22);
        ctx.fillText('Known patch (x ≥ 1)', split.sx + 10, 22);
      } else {
        const bounds: ViewportBounds = { xMin: -0.6, xMax: 2.4, yMin: -1.1, yMax: 1.1 };
        const split = worldToScreen(1, 0, width, height, bounds);

        // Known analytic patch Re(s) >= 1
        ctx.fillStyle = 'rgba(29, 78, 137, 0.06)';
        ctx.fillRect(split.sx, 0, width - split.sx, height);

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#B07D2B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(split.sx, 0);
        ctx.lineTo(split.sx, height);
        ctx.stroke();
        ctx.restore();

        const isLocked = Math.abs(shear) < 0.03;
        const leftColor = isLocked ? '#2D6A4F' : '#C0392B';

        // Draw grid for x in [-0.4, 2.2]
        const xs = [-0.4, -0.05, 0.3, 0.65, 1.0, 1.35, 1.7, 2.05];
        const ys = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9];

        // Vertical lines
        for (const x of xs) {
          ctx.strokeStyle = x >= 1 ? '#1D4E89' : leftColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let i = 0; i <= 24; i++) {
            const y = -0.9 + (1.8 * i) / 24;
            const dx = x < 1 ? shear * (1 - x) * y * 0.85 : 0;
            const pt = worldToScreen(x + dx, y, width, height, bounds);
            if (i === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
          }
          ctx.stroke();
        }

        // Horizontal lines
        for (const y of ys) {
          ctx.strokeStyle = '#1D4E89';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let i = 0; i <= 40; i++) {
            const x = -0.4 + (2.45 * i) / 40;
            const dx = x < 1 ? shear * (1 - x) * y * 0.85 : 0;
            const pt = worldToScreen(x + dx, y, width, height, bounds);
            if (i === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
          }
          ctx.stroke();
        }

        ctx.fillStyle = isLocked ? '#2D6A4F' : '#C0392B';
        ctx.font = '12px ui-monospace, monospace';
        ctx.fillText(
          isLocked ? 'Unique Analytic Lock (90° preserved)' : 'Angles torn! Violates Cauchy-Riemann',
          14,
          22,
        );
      }
    },
    [mode, bend, shear],
  );

  const isLocked = Math.abs(shear) < 0.03;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex border border-[#D8D2C5] bg-[#EFECE3] p-0.5 rounded-[2px]">
          <button
            type="button"
            onClick={() => setMode('floppy')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'floppy'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Floppy Real Spline (<KatexBlock tex="C^\infty" />)
          </button>
          <button
            type="button"
            onClick={() => setMode('rigid')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'rigid'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Rigid Conformal Grid (Analytic)
          </button>
        </div>

        {mode === 'rigid' && (
          <button
            type="button"
            onClick={() => setShear(0)}
            className="border border-[#2D6A4F] bg-[#FCFBF7] px-3 py-1 text-xs font-medium text-[#2D6A4F] hover:bg-[#2D6A4F]/10 rounded-[2px] cursor-pointer"
          >
            {isLocked ? 'Locked (δ = 0)' : 'Lock Unique Continuation (δ = 0)'}
          </button>
        )}
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${mode}-${bend}-${shear}`}
        ariaLabel="Identity Theorem Rigidity Demonstration"
      />

      {mode === 'floppy' ? (
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Free Real Extension Bend</span>
            <span className="font-folio-mono text-[#1A1917]">{bend.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-1.2}
            max={1.2}
            step={0.05}
            value={bend}
            onChange={(e) => setBend(parseFloat(e.target.value))}
            className="accent-[#C0392B]"
          />
        </label>
      ) : (
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Non-Analytic Shear Perturbation <KatexBlock tex="\delta" /></span>
            <span className="font-folio-mono text-[#1A1917]">{shear.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-0.6}
            max={0.6}
            step={0.02}
            value={shear}
            onChange={(e) => setShear(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
      )}
    </div>
  );
}
