import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { c } from '../../math/complex.ts';
import { analyze2x2Matrix, hermitian2x2FromParams } from '../../math/spectral.ts';

const BOUNDS: ViewportBounds = { xMin: -3.2, xMax: 3.2, yMin: -2.0, yMax: 2.0 };

export function HermitianTrapWidget() {
  const [enforceHermitian, setEnforceHermitian] = useState(true);
  const [a, setA] = useState(1.2);
  const [d, setD] = useState(-0.8);
  const [b, setB] = useState(0.5);
  const [cIm, setCIm] = useState(0.4);
  const [skew, setSkew] = useState(-0.7); // Used when Hermitian is OFF

  const analysis = enforceHermitian
    ? analyze2x2Matrix(hermitian2x2FromParams(a, d, b, cIm).matrix)
    : analyze2x2Matrix({
        a: c(a, 0),
        b: c(b, cIm),
        c: c(b * skew, -cIm * skew),
        d: c(d, 0),
      });

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const orig = worldToScreen(0, 0, width, height, BOUNDS);
      // Axes
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.35)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, orig.sy);
      ctx.lineTo(width, orig.sy);
      ctx.moveTo(orig.sx, 0);
      ctx.lineTo(orig.sx, height);
      ctx.stroke();

      // Highlight real axis in Brass when Hermitian
      if (analysis.isHermitian) {
        ctx.strokeStyle = 'rgba(176, 125, 43, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, orig.sy);
        ctx.lineTo(width, orig.sy);
        ctx.stroke();
      }

      const [l1, l2] = analysis.eigenvalues;
      const p1 = worldToScreen(l1.re, l1.im, width, height, BOUNDS);
      const p2 = worldToScreen(l2.re, l2.im, width, height, BOUNDS);

      // Gap line
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();
      ctx.restore();

      const dotColor = analysis.isHermitian ? '#1D4E89' : '#C0392B';
      for (const [idx, p] of [p1, p2].entries()) {
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '12px ui-monospace, monospace';
        ctx.fillText(`λ${idx + 1}`, p.sx + 8, p.sy - 8);
      }

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText(
        analysis.isHermitian
          ? 'H = H†: Eigenvalues locked onto ℝ'
          : 'Non-Hermitian: Eigenvalues escape into ℂ',
        12,
        20,
      );
    },
    [analysis],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1917] cursor-pointer">
          <input
            type="checkbox"
            checked={enforceHermitian}
            onChange={(e) => setEnforceHermitian(e.target.checked)}
            className="accent-[#1D4E89]"
          />
          Enforce Hermitian (<KatexBlock tex="H = H^\dagger" />)
        </label>

        <span className="font-folio-mono text-xs text-[#1D4E89]">
          Gap Δλ = {analysis.gap.toFixed(3)} · λ₁ = {analysis.eigenvalues[0].re.toFixed(2)}
          {Math.abs(analysis.eigenvalues[0].im) > 0.01
            ? `${analysis.eigenvalues[0].im >= 0 ? '+' : '−'}${Math.abs(analysis.eigenvalues[0].im).toFixed(2)}i`
            : ''}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${enforceHermitian}-${a}-${d}-${b}-${cIm}-${skew}`}
        className="h-[260px]"
        ariaLabel="2x2 Matrix Eigenvalue Plane"
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Diag <KatexBlock tex="a" /></span>
            <span className="font-folio-mono text-[#1A1917]">{a.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={a}
            onChange={(e) => setA(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Diag <KatexBlock tex="d" /></span>
            <span className="font-folio-mono text-[#1A1917]">{d.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={d}
            onChange={(e) => setD(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Coupling <KatexBlock tex="b" /></span>
            <span className="font-folio-mono text-[#1A1917]">{b.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={-1.5}
            max={1.5}
            step={0.1}
            value={b}
            onChange={(e) => setB(parseFloat(e.target.value))}
            className="accent-[#B07D2B]"
          />
        </label>
        {enforceHermitian ? (
          <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
            <span className="flex justify-between">
              <span>Coupling <KatexBlock tex="c" /></span>
              <span className="font-folio-mono text-[#1A1917]">{cIm.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={-1.5}
              max={1.5}
              step={0.1}
              value={cIm}
              onChange={(e) => setCIm(parseFloat(e.target.value))}
              className="accent-[#B07D2B]"
            />
          </label>
        ) : (
          <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
            <span className="flex justify-between">
              <span>Asymmetry</span>
              <span className="font-folio-mono text-[#C0392B]">{skew.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={-1.5}
              max={1.0}
              step={0.1}
              value={skew}
              onChange={(e) => setSkew(parseFloat(e.target.value))}
              className="accent-[#C0392B]"
            />
          </label>
        )}
      </div>

      {/* Compact 3-Line Real Eigenvalue Proof */}
      <div className="border-l-2 border-[#B07D2B] bg-[#EFECE3]/70 px-3.5 py-2 text-xs text-[#38352F]">
        <span className="font-folio-mono uppercase tracking-wider text-[10px] text-[#B07D2B] mr-2">
          3-Line Proof:
        </span>
        <KatexBlock tex="Hv = \lambda v \implies \lambda \|v\|^2 = v^\dagger H v = (H^\dagger v)^\dagger v = \overline{\lambda}\,\|v\|^2 \implies \lambda = \overline{\lambda} \in \mathbb{R}" />
      </div>
    </div>
  );
}
