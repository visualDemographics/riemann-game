import { useCallback, useMemo, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { abs, c, div, sub } from '../../math/complex.ts';
import { ZETA_ZEROS } from '../../math/explicitFormula.ts';
import { zeta } from '../../math/zeta.ts';

const SIEVE_PRIMES = [2, 3, 5, 7, 11] as const;

export function EulerSieveWidget() {
  const [mode, setMode] = useState<'sieve' | 'resonance'>('sieve');
  const [activePrimes, setActivePrimes] = useState<number[]>([2, 3, 5]);

  const togglePrime = (p: number) => {
    setActivePrimes((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p].sort((a, b) => a - b),
    );
  };

  // Euler product partial value at s = 2
  const eulerProd = useMemo(() => {
    let prod = 1;
    for (const p of activePrimes) {
      prod *= 1 / (1 - 1 / (p * p));
    }
    return prod;
  }, [activePrimes]);

  // Precompute resonance curve |-zeta'(0.58 + it)/zeta(0.58 + it)| once
  const resonancePts = useMemo(() => {
    const pts: Array<{ t: number; mag: number }> = [];
    const h = 1e-4;
    const sig = 0.58;
    for (let i = 0; i <= 160; i++) {
      const t = 1 + (34 * i) / 160;
      const s = c(sig, t);
      const z0 = zeta(s);
      const zp = div(sub(zeta(c(sig + h, t)), z0), c(h, 0));
      const ratio = abs(div(zp, z0));
      pts.push({ t, mag: Math.min(18, ratio) });
    }
    return pts;
  }, []);

  const onDrawResonance = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const bounds: ViewportBounds = { xMin: 0, xMax: 36, yMin: 0, yMax: 18 };
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      // Dashed vertical lines at first 5 zeta zeros
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(176, 125, 43, 0.65)';
      ctx.lineWidth = 1.25;
      for (let k = 0; k < 5; k++) {
        const px = worldToScreen(ZETA_ZEROS[k], 0, width, height, bounds).sx;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
        ctx.stroke();
      }
      ctx.restore();

      // Resonance curve
      ctx.strokeStyle = '#C0392B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < resonancePts.length; i++) {
        const pt = worldToScreen(resonancePts[i].t, resonancePts[i].mag, width, height, bounds);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('|−ζ′(0.58 + it)/ζ(0.58 + it)| peaks at γ₁…γ₅', 12, 20);
    },
    [resonancePts],
  );

  const isGenerated = (n: number) => {
    if (n === 1) return true;
    let rem = n;
    for (const p of activePrimes) {
      while (rem % p === 0) rem /= p;
    }
    return rem === 1;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex border border-[#D8D2C5] bg-[#EFECE3] p-0.5 rounded-[2px]">
          <button
            type="button"
            onClick={() => setMode('sieve')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'sieve'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Euler Product Sieve
          </button>
          <button
            type="button"
            onClick={() => setMode('resonance')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'resonance'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Resonance Bridge (<KatexBlock tex="-\zeta'/\zeta" />)
          </button>
        </div>

        <span className="font-folio-mono text-xs text-[#1D4E89]">
          {mode === 'sieve'
            ? `Π(1−p⁻²)⁻¹ = ${eulerProd.toFixed(5)} (target π²/6 ≈ 1.64493)`
            : 'Silent zeros become loud simple poles'}
        </span>
      </div>

      {mode === 'sieve' ? (
        <div className="space-y-4 border border-[#D8D2C5] bg-[#FCFBF7] p-4 rounded-[2px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-folio-mono text-xs text-[#5E5A52] mr-1">Active primes:</span>
            {SIEVE_PRIMES.map((p) => {
              const active = activePrimes.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePrime(p)}
                  className={`px-3 py-1 text-xs font-folio-mono border rounded-[2px] cursor-pointer ${
                    active
                      ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                      : 'border-[#D8D2C5] bg-[#EFECE3] text-[#5E5A52]'
                  }`}
                >
                  p = {p}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
            {Array.from({ length: 36 }, (_, idx) => {
              const n = idx + 1;
              const hit = isGenerated(n);
              return (
                <div
                  key={n}
                  className={`py-2 text-center font-folio-mono text-xs border rounded-[2px] ${
                    hit
                      ? 'border-[#1D4E89] bg-[#1D4E89]/12 text-[#1D4E89] font-semibold'
                      : 'border-[#D8D2C5] bg-[#F7F4EC] text-[#5E5A52]/60'
                  }`}
                >
                  {n}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <MathViewport
          onDraw={onDrawResonance}
          drawVersion="resonance"
          ariaLabel="Logarithmic Derivative Resonance Peaks"
        />
      )}
    </div>
  );
}
