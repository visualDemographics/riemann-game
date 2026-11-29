import { useCallback, useMemo, useState } from 'react';
import { MathViewport, worldToScreen, type ViewportBounds } from '../../components/MathViewport.tsx';
import {
  adelicProductBreakdown,
  makeRational,
  rationalToNumber,
  type BigRational,
} from '../../math/padic.ts';

const PRESETS: Array<{ label: string; num: number; den: number }> = [
  { label: '75 / 14', num: 75, den: 14 },
  { label: '18 / 25', num: 18, den: 25 },
  { label: '12 / 1', num: 12, den: 1 },
  { label: '1 / 30', num: 1, den: 30 },
];

function formatRational(r: BigRational): string {
  return `${r.num.toString()} / ${r.den.toString()}`;
}

export function AdelicTelescopeWidget() {
  const [num, setNum] = useState(75);
  const [den, setDen] = useState(14);
  const [geoMode, setGeoMode] = useState<'curve' | 'specz'>('curve');

  const rational = useMemo(() => makeRational(num, den), [num, den]);
  const breakdown = useMemo(() => adelicProductBreakdown(rational), [rational]);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const bounds: ViewportBounds = { xMin: 0, xMax: 1, yMin: 0, yMax: 1 };
      const places = [
        {
          label: '|x|_∞ (ℝ)',
          norm: rationalToNumber(breakdown.archimedean),
          color: '#B07D2B',
        },
        ...breakdown.nonArchimedean.slice(0, 4).map((entry) => ({
          label: `|x|_${entry.p} (v=${entry.valuation})`,
          norm: rationalToNumber(entry.norm),
          color: entry.valuation > 0 ? '#2D6A4F' : entry.valuation < 0 ? '#C0392B' : '#1D4E89',
        })),
      ];

      const colCount = places.length;
      places.forEach((place, idx) => {
        const cxWorld = (idx + 0.5) / colCount;
        const center = worldToScreen(cxWorld, 0.54, width, height, bounds);
        const logVal = Math.log10(Math.max(place.norm, 1e-6));
        const radius = Math.max(12, Math.min(44, 25 + logVal * 10));

        ctx.fillStyle = `${place.color}22`;
        ctx.strokeStyle = place.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(center.sx, center.sy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1A1917';
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(place.label, center.sx, center.sy - radius - 10);
        ctx.fillText(place.norm.toPrecision(3), center.sx, center.sy + 4);
      });
      ctx.textAlign = 'left';

      ctx.fillStyle = '#2D6A4F';
      ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(
        `Exact BigInt Adelic Product ∏ |x|_p = ${formatRational(breakdown.exactProduct)}`,
        16,
        height - 16,
      );
    },
    [breakdown],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[#D8D2C5] bg-[#EFECE3] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-folio-mono text-xs text-[#5E5A52]">Rational x:</span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setNum(preset.num);
                setDen(preset.den);
              }}
              className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
                num === preset.num && den === preset.den
                  ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                  : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#1A1917] hover:border-[#B07D2B]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <span className="rounded-[2px] bg-[#2D6A4F]/15 px-2.5 py-0.5 font-folio-mono text-[11px] font-semibold text-[#2D6A4F]">
          ∏ |x|_p = {formatRational(breakdown.exactProduct)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <span className="flex justify-between font-folio-mono text-xs text-[#5E5A52]">
            <span>Numerator</span>
            <span className="font-semibold text-[#1A1917]">{num}</span>
          </span>
          <input
            type="range"
            min={1}
            max={90}
            step={1}
            value={num}
            onChange={(e) => setNum(Number(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>

        <label className="flex flex-col gap-1 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <span className="flex justify-between font-folio-mono text-xs text-[#5E5A52]">
            <span>Denominator</span>
            <span className="font-semibold text-[#1A1917]">{den}</span>
          </span>
          <input
            type="range"
            min={1}
            max={60}
            step={1}
            value={den}
            onChange={(e) => setDen(Number(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${num}-${den}`}
        className="h-[230px] w-full"
        ariaLabel="Adelic product formula visualization across Archimedean and p-adic places"
      />

      <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-folio-mono text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
            Why Weil’s Proof Stops at Spec(ℤ)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setGeoMode('curve')}
              className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
                geoMode === 'curve'
                  ? 'border-[#2D6A4F] bg-[#2D6A4F] text-[#FCFBF7]'
                  : 'border-[#D8D2C5] bg-[#EFECE3] text-[#1A1917]'
              }`}
            >
              C ×_Fq C (Proved)
            </button>
            <button
              type="button"
              onClick={() => setGeoMode('specz')}
              className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
                geoMode === 'specz'
                  ? 'border-[#C0392B] bg-[#C0392B] text-[#FCFBF7]'
                  : 'border-[#D8D2C5] bg-[#EFECE3] text-[#1A1917]'
              }`}
            >
              Spec(ℤ) × Spec(ℤ) (Blocked)
            </button>
          </div>
        </div>

        {geoMode === 'curve' ? (
          <p className="text-sm leading-relaxed text-[#5E5A52]">
            <strong className="text-[#2D6A4F]">2D Surface Available:</strong> Over a finite base
            field F_q, the fiber product C ×_Fq C is genuinely two-dimensional. Weil used the
            diagonal Δ and Frobenius graph Γ_F on this surface to prove positivity (Hodge index
            theorem), forcing all Frobenius eigenvalues onto |α| = √q.
          </p>
        ) : (
          <p className="text-sm leading-relaxed text-[#5E5A52]">
            <strong className="text-[#C0392B]">Dimensional Collapse:</strong> Because ℤ is the
            initial ring, Spec(ℤ) ×_ℤ Spec(ℤ) collapses back to 1-dimensional Spec(ℤ). Without a
            rigorous geometry over the “field with one element” F_1, there is no classical 2D
            surface on which to intersect the diagonal with Frobenius.
          </p>
        )}
      </div>
    </div>
  );
}
