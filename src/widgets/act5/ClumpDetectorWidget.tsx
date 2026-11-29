import { useCallback, useMemo, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { ZETA_ZEROS } from '../../math/explicitFormula.ts';
import {
  empiricalPairCorrelation,
  guePairCorrelation,
  gueWignerSurmise,
  nearestNeighborSpacings,
  poissonSpacing,
  unfoldZetaZeros,
} from '../../math/spectral.ts';

export function ClumpDetectorWidget() {
  const [mode, setMode] = useState<'pair' | 'spacing'>('pair');

  const { unfolded, pairHist, spacingBins } = useMemo(() => {
    const unf = unfoldZetaZeros(Array.from(ZETA_ZEROS));
    const pair = empiricalPairCorrelation(unf, 14, 2.8);
    const spacings = nearestNeighborSpacings(unf);

    const bins = 12;
    const sMax = 2.4;
    const w = sMax / bins;
    const counts = new Float64Array(bins);
    for (const s of spacings) {
      const idx = Math.floor(s / w);
      if (idx >= 0 && idx < bins) counts[idx] += 1;
    }
    const densities = Array.from(counts, (c) => c / (spacings.length * w));
    const centers = Array.from({ length: bins }, (_, i) => (i + 0.5) * w);

    return { unfolded: unf, pairHist: pair, spacingBins: { centers, densities, width: w } };
  }, []);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const xMax = mode === 'pair' ? 2.8 : 2.4;
      const yMax = mode === 'pair' ? 1.45 : 1.15;
      const bounds: ViewportBounds = { xMin: 0, xMax, yMin: 0, yMax };

      // Grid
      ctx.strokeStyle = 'rgba(130, 122, 108, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const gy of [0.5, 1.0]) {
        const sy = worldToScreen(0, gy, width, height, bounds).sy;
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
      }
      ctx.stroke();

      // Empirical histogram bars (Brass)
      const centers = mode === 'pair' ? pairHist.centers : spacingBins.centers;
      const densities = mode === 'pair' ? pairHist.densities : spacingBins.densities;
      const binW = mode === 'pair' ? 2.8 / 14 : spacingBins.width;

      for (let i = 0; i < centers.length; i++) {
        const left = worldToScreen(centers[i] - binW * 0.42, densities[i], width, height, bounds);
        const right = worldToScreen(centers[i] + binW * 0.42, 0, width, height, bounds);
        ctx.fillStyle = 'rgba(176, 125, 43, 0.35)';
        ctx.strokeStyle = '#B07D2B';
        ctx.lineWidth = 1;
        ctx.fillRect(left.sx, left.sy, right.sx - left.sx, right.sy - left.sy);
        ctx.strokeRect(left.sx, left.sy, right.sx - left.sx, right.sy - left.sy);
      }

      // Poisson reference (Vermilion dashed)
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#C0392B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const u = (xMax * i) / 100;
        const y = mode === 'pair' ? 1 : poissonSpacing(u);
        const pt = worldToScreen(u, y, width, height, bounds);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
      ctx.restore();

      // GUE theoretical curve (Prussian Blue)
      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const u = (xMax * i) / 120;
        const y = mode === 'pair' ? guePairCorrelation(u) : gueWignerSurmise(u);
        const pt = worldToScreen(u, y, width, height, bounds);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText(
        mode === 'pair'
          ? 'Bars: 200 zeta zeros · Blue: GUE 1−(sin πu/πu)² · Red: Poisson (1)'
          : 'Bars: 200 zeta zeros · Blue: GUE Wigner surmise · Red: Poisson e⁻ˢ',
        12,
        20,
      );
    },
    [mode, pairHist, spacingBins],
  );

  // Deterministic pseudo-random Poisson sample for tick ruler comparison
  const poissonTicks = useMemo(() => {
    const pts: number[] = [];
    let acc = 0.2;
    for (let i = 0; i < 24; i++) {
      // Deterministic Lehmer-like fractional spacing
      const frac = ((i * 73 + 19) % 100) / 100;
      acc += -Math.log(Math.max(0.05, frac));
      pts.push(acc);
    }
    const maxV = pts[pts.length - 1];
    return pts.map((v) => v / maxV);
  }, []);

  const zetaTicks = useMemo(() => {
    const slice = unfolded.slice(0, 24);
    const minV = slice[0];
    const span = slice[slice.length - 1] - minV;
    return slice.map((v) => (v - minV) / span);
  }, [unfolded]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex border border-[#D8D2C5] bg-[#EFECE3] p-0.5 rounded-[2px]">
          <button
            type="button"
            onClick={() => setMode('pair')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'pair'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Pair Correlation <KatexBlock tex="R_2(u)" />
          </button>
          <button
            type="button"
            onClick={() => setMode('spacing')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              mode === 'spacing'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Nearest-Neighbor <KatexBlock tex="p(s)" />
          </button>
        </div>

        <span className="font-folio-mono text-xs text-[#2D6A4F]">
          R₂(0) → 0 (Strong Level Repulsion)
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={mode}
        className="h-[260px]"
        ariaLabel="GUE vs Poisson Clump Detector"
      />

      {/* Side-by-side Tick Ruler Comparison */}
      <div className="border border-[#D8D2C5] bg-[#F7F4EC] p-3 rounded-[2px] space-y-2 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-folio-mono w-28 text-[#C0392B]">Poisson (clumps)</span>
          <div className="relative flex-1 h-4 bg-[#FCFBF7] border border-[#D8D2C5]">
            {poissonTicks.map((t, i) => (
              <span
                key={i}
                className="absolute top-0 bottom-0 w-[2px] bg-[#C0392B]"
                style={{ left: `${t * 98 + 1}%` }}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-folio-mono w-28 text-[#1D4E89]">Zeta Zeros (GUE)</span>
          <div className="relative flex-1 h-4 bg-[#FCFBF7] border border-[#D8D2C5]">
            {zetaTicks.map((t, i) => (
              <span
                key={i}
                className="absolute top-0 bottom-0 w-[2px] bg-[#1D4E89]"
                style={{ left: `${t * 98 + 1}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
