import { useCallback, useMemo, useState } from 'react';
import { MathViewport, worldToScreen, type ViewportBounds } from '../../components/MathViewport.tsx';
import { analyzeEllipticCurve, isSmoothWeierstrass } from '../../math/finiteFields.ts';

const PRIME_CHOICES = [5, 7, 11, 13] as const;

export function FrobeniusRadarWidget() {
  const [q, setQ] = useState<number>(7);
  const [a, setA] = useState<number>(1);
  const [b, setB] = useState<number>(1);

  const smooth = useMemo(() => isSmoothWeierstrass(q, a, b), [q, a, b]);

  const analysis = useMemo(() => {
    if (!smooth) return null;
    return analyzeEllipticCurve(q, a, b);
  }, [smooth, q, a, b]);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const midX = Math.floor(width * 0.52);

      // Divider
      ctx.strokeStyle = '#D8D2C5';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(midX, 12);
      ctx.lineTo(midX, height - 12);
      ctx.stroke();

      // Left panel: Frobenius circle |alpha| = sqrt(q)
      const rTarget = Math.sqrt(q);
      const padR = rTarget * 1.38;
      const leftAspect = midX / height;
      const leftBounds: ViewportBounds = {
        xMin: -padR * leftAspect,
        xMax: padR * leftAspect,
        yMin: -padR,
        yMax: padR,
      };
      const toLeftPx = (wx: number, wy: number) => worldToScreen(wx, wy, midX, height, leftBounds);

      const lOrigin = toLeftPx(0, 0);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(12, lOrigin.sy);
      ctx.lineTo(midX - 12, lOrigin.sy);
      ctx.moveTo(lOrigin.sx, 12);
      ctx.lineTo(lOrigin.sx, height - 12);
      ctx.stroke();

      const lEdge = toLeftPx(rTarget, 0);
      const radPx = Math.abs(lEdge.sx - lOrigin.sx);
      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(lOrigin.sx, lOrigin.sy, radPx, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#1D4E89';
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`|α| = √${q} ≈ ${rTarget.toFixed(2)}`, 14, 22);

      // Right panel: s-plane critical line Re(s) = 1/2
      const rightW = width - midX;
      const rightBounds: ViewportBounds = {
        xMin: -0.25,
        xMax: 1.25,
        yMin: -Math.PI / Math.log(q) - 0.3,
        yMax: Math.PI / Math.log(q) + 0.3,
      };
      const toRightPx = (wx: number, wy: number) => {
        const p = worldToScreen(wx, wy, rightW, height, rightBounds);
        return { sx: midX + p.sx, sy: p.sy };
      };

      const critTop = toRightPx(0.5, rightBounds.yMax);
      const critBot = toRightPx(0.5, rightBounds.yMin);
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(critTop.sx, critTop.sy);
      ctx.lineTo(critBot.sx, critBot.sy);
      ctx.stroke();

      const rAxisL = toRightPx(rightBounds.xMin, 0);
      const rAxisR = toRightPx(rightBounds.xMax, 0);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rAxisL.sx, rAxisL.sy);
      ctx.lineTo(rAxisR.sx, rAxisR.sy);
      ctx.stroke();

      ctx.fillStyle = '#B07D2B';
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('s-plane: Re(s) = 1/2', midX + 14, 22);

      if (!analysis) {
        ctx.fillStyle = '#C0392B';
        ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText('Singular curve (Δ ≡ 0 mod q)', 24, height / 2);
        return;
      }

      analysis.frobeniusRoots.forEach((alpha, idx) => {
        const p = toLeftPx(alpha.re, alpha.im);
        ctx.fillStyle = '#C0392B';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1A1917';
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`α${idx + 1}`, p.sx + 8, p.sy - 6);
      });

      analysis.zetaZerosInT.forEach((zT, idx) => {
        const r = Math.hypot(zT.re, zT.im);
        const sigma = -Math.log(r) / Math.log(q);
        const t = -Math.atan2(zT.im, zT.re) / Math.log(q);
        const p = toRightPx(sigma, t);
        ctx.fillStyle = '#2D6A4F';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1A1917';
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`s${idx + 1}`, p.sx + 8, p.sy - 6);
      });
    },
    [analysis, q],
  );

  const handlePrimeChange = (nextQ: number) => {
    setQ(nextQ);
    setA((prev) => prev % nextQ);
    setB((prev) => prev % nextQ);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#D8D2C5] bg-[#EFECE3] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="font-folio-mono text-xs text-[#5E5A52]">Finite Field F_q:</span>
          {PRIME_CHOICES.map((prime) => (
            <button
              key={prime}
              type="button"
              onClick={() => handlePrimeChange(prime)}
              className={`cursor-pointer rounded-[2px] border px-3 py-1 font-folio-mono text-xs transition ${
                q === prime
                  ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                  : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#1A1917] hover:border-[#B07D2B]'
              }`}
            >
              q = {prime}
            </button>
          ))}
        </div>

        <span
          className={`rounded-[2px] px-2.5 py-0.5 font-folio-mono text-[11px] font-semibold ${
            smooth
              ? 'bg-[#2D6A4F]/15 text-[#2D6A4F]'
              : 'bg-[#C0392B]/15 text-[#C0392B]'
          }`}
        >
          {smooth ? 'Smooth Elliptic Curve' : 'Singular (Δ ≡ 0 mod q)'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <span className="flex justify-between font-folio-mono text-xs text-[#5E5A52]">
            <span>Coefficient a (mod {q})</span>
            <span className="font-semibold text-[#1A1917]">{a}</span>
          </span>
          <input
            type="range"
            min={0}
            max={q - 1}
            step={1}
            value={a}
            onChange={(e) => setA(Number(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>

        <label className="flex flex-col gap-1 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <span className="flex justify-between font-folio-mono text-xs text-[#5E5A52]">
            <span>Coefficient b (mod {q})</span>
            <span className="font-semibold text-[#1A1917]">{b}</span>
          </span>
          <input
            type="range"
            min={0}
            max={q - 1}
            step={1}
            value={b}
            onChange={(e) => setB(Number(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${q}-${a}-${b}`}
        className="h-[310px] w-full"
        ariaLabel="Frobenius eigenvalue radar and conformal s-plane mapping"
      />

      {analysis ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
            <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
              Points |E(F_q)|
            </div>
            <div className="font-folio-mono text-sm font-semibold text-[#1A1917]">
              {analysis.countFq}
            </div>
          </div>
          <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
            <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
              Trace a_q
            </div>
            <div className="font-folio-mono text-sm font-semibold text-[#1D4E89]">
              {analysis.traceAq} (|a_q| ≤ {analysis.hasseBound.toFixed(2)})
            </div>
          </div>
          <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
            <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
              |α₁|, |α₂|
            </div>
            <div className="font-folio-mono text-sm font-semibold text-[#2D6A4F]">
              {Math.hypot(analysis.frobeniusRoots[0].re, analysis.frobeniusRoots[0].im).toFixed(4)}
            </div>
          </div>
          <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
            <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
              Hasse-Weil RH
            </div>
            <div className="font-folio-mono text-sm font-semibold text-[#2D6A4F]">
              {analysis.passesHasse ? 'SATISFIED' : 'VIOLATED'}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-[2px] border border-[#C0392B]/40 bg-[#C0392B]/10 px-4 py-3 font-folio-mono text-xs text-[#C0392B]">
          Curve y² = x³ + {a}x + {b} (mod {q}) is singular (4a³ + 27b² ≡ 0 mod {q}). Adjust a or b
          to restore a smooth elliptic curve.
        </div>
      )}
    </div>
  );
}
