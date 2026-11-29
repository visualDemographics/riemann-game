import { useMemo, useState } from 'react';
import { PRIMES } from '../../math/explicitFormula.ts';
import { KatexBlock } from '../../components/KatexBlock.tsx';

interface PrimeFactor {
  readonly p: number;
  readonly exp: number;
}

function factorize(n: number): PrimeFactor[] {
  const factors: PrimeFactor[] = [];
  let rem = n;
  for (const p of PRIMES) {
    if (p * p > rem) break;
    if (rem % p === 0) {
      let exp = 0;
      while (rem % p === 0) {
        rem /= p;
        exp++;
      }
      factors.push({ p, exp });
    }
  }
  if (rem > 1) {
    factors.push({ p: rem, exp: 1 });
  }
  return factors;
}

export function AtomicSieveWidget() {
  const [n, setN] = useState(36);

  const factors = useMemo(() => factorize(n), [n]);
  const isPrime = factors.length === 1 && factors[0].exp === 1;
  const isPrimePower = factors.length === 1;
  const lambdaWeight = isPrimePower ? Math.log(factors[0].p) : 0;

  const factorizationTex = useMemo(
    () =>
      `${n} = ` +
      factors.map((f) => (f.exp === 1 ? `${f.p}` : `${f.p}^{${f.exp}}`)).join(' \\cdot '),
    [n, factors],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`font-folio-mono text-xs px-2.5 py-1 border rounded-[2px] ${
            isPrime
              ? 'border-[#1D4E89] bg-[#1D4E89]/10 text-[#1D4E89]'
              : isPrimePower
                ? 'border-[#B07D2B] bg-[#B07D2B]/10 text-[#B07D2B]'
                : 'border-[#D8D2C5] bg-[#EFECE3] text-[#5E5A52]'
          }`}
        >
          {isPrime ? 'Prime Atom' : isPrimePower ? 'Prime Power' : 'Composite'}
        </span>

        <span className="font-folio-mono text-xs text-[#1A1917]">
          <KatexBlock tex={`\\Lambda(${n}) = ${lambdaWeight.toFixed(4)}`} />
        </span>
      </div>

      {/* Archival Plate Factorization Display */}
      <div className="border border-[#D8D2C5] bg-[#FCFBF7] p-5 rounded-[2px] space-y-5">
        <div className="text-center border-b border-[#D8D2C5] pb-4">
          <KatexBlock tex={factorizationTex} display />
        </div>

        {/* Prime Exponent Spectrum */}
        <div className="space-y-2.5">
          <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
            Prime Exponent Spectrum
          </div>
          <div className="flex flex-wrap items-end gap-3 min-h-[120px] border border-[#D8D2C5] bg-[#F7F4EC] p-4 rounded-[2px]">
            {factors.map((f) => {
              const barHeight = Math.min(90, 24 + f.exp * 22);
              return (
                <div key={f.p} className="flex flex-col items-center gap-1.5">
                  <span className="font-folio-mono text-xs text-[#5E5A52]">^{f.exp}</span>
                  <div
                    className="w-10 border border-[#1D4E89] bg-[#1D4E89]/85 rounded-t-[2px] transition-all"
                    style={{ height: `${barHeight}px` }}
                  />
                  <span className="font-folio-mono text-xs font-semibold text-[#1A1917]">
                    p = {f.p}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
        <span className="flex justify-between">
          <span>Integer <KatexBlock tex="n" /></span>
          <span className="font-folio-mono text-[#1A1917]">{n}</span>
        </span>
        <input
          type="range"
          min={2}
          max={120}
          step={1}
          value={n}
          onChange={(e) => setN(parseInt(e.target.value, 10))}
          className="accent-[#1D4E89]"
        />
      </label>
    </div>
  );
}
