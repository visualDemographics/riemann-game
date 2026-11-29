import { useCallback, useMemo, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import {
  ZETA_ZEROS,
  evaluatePsiGrid,
  exactPsi,
  singleZeroWave,
} from '../../math/explicitFormula.ts';

const SAMPLE_COUNT = 400;
const X_MIN = 2;
const X_MAX = 50;

const XS = new Float64Array(SAMPLE_COUNT);
const EXACT_PSI = new Float64Array(SAMPLE_COUNT);
for (let i = 0; i < SAMPLE_COUNT; i++) {
  const x = X_MIN + ((X_MAX - X_MIN) * i) / (SAMPLE_COUNT - 1);
  XS[i] = x;
  EXACT_PSI[i] = exactPsi(x);
}

export function PrimeStaircaseHeroWidget() {
  const [numZeros, setNumZeros] = useState(40);
  const [sabotageSigma1, setSabotageSigma1] = useState(0.5);
  const [isolateSingle, setIsolateSingle] = useState(false);

  const approxGrid = useMemo(
    () => evaluatePsiGrid(XS, numZeros, sabotageSigma1),
    [numZeros, sabotageSigma1],
  );

  const rmsError = useMemo(() => {
    let sumSq = 0;
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const d = approxGrid[i] - EXACT_PSI[i];
      sumSq += d * d;
    }
    return Math.sqrt(sumSq / SAMPLE_COUNT);
  }, [approxGrid]);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      if (isolateSingle) {
        const g1 = ZETA_ZEROS[0];
        const maxEnv = (2 * Math.pow(X_MAX, sabotageSigma1)) / Math.hypot(sabotageSigma1, g1);
        const yLim = Math.max(2.5, maxEnv * 1.15);
        const bounds: ViewportBounds = { xMin: X_MIN, xMax: X_MAX, yMin: -yLim, yMax: yLim };

        const zeroLine = worldToScreen(X_MIN, 0, width, height, bounds).sy;
        ctx.strokeStyle = 'rgba(26, 25, 23, 0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, zeroLine);
        ctx.lineTo(width, zeroLine);
        ctx.stroke();

        // Dashed envelope ±2 x^sigma1 / |rho1|
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#B07D2B';
        ctx.lineWidth = 1.5;
        for (const sign of [1, -1]) {
          ctx.beginPath();
          for (let i = 0; i < SAMPLE_COUNT; i++) {
            const env =
              sign * ((2 * Math.pow(XS[i], sabotageSigma1)) / Math.hypot(sabotageSigma1, g1));
            const pt = worldToScreen(XS[i], env, width, height, bounds);
            if (i === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
          }
          ctx.stroke();
        }
        ctx.restore();

        // Single-zero wave
        ctx.strokeStyle = sabotageSigma1 > 0.52 ? '#C0392B' : '#1D4E89';
        ctx.lineWidth = 2.25;
        ctx.beginPath();
        for (let i = 0; i < SAMPLE_COUNT; i++) {
          const y = singleZeroWave(XS[i], sabotageSigma1, g1);
          const pt = worldToScreen(XS[i], y, width, height, bounds);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();

        ctx.fillStyle = '#5E5A52';
        ctx.font = '12px ui-monospace, monospace';
        ctx.fillText(
          `Single-zero wave ρ₁ = ${sabotageSigma1.toFixed(2)} + ${g1.toFixed(2)}i · envelope ±O(x^${sabotageSigma1.toFixed(2)})`,
          12,
          20,
        );
        return;
      }

      const bounds: ViewportBounds = { xMin: X_MIN, xMax: X_MAX, yMin: -2, yMax: 56 };

      // Grid lines
      ctx.strokeStyle = 'rgba(130, 122, 108, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let y = 10; y <= 50; y += 10) {
        const sy = worldToScreen(X_MIN, y, width, height, bounds).sy;
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
      }
      ctx.stroke();

      // Exact Chebyshev psi(x) staircase in Brass
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < SAMPLE_COUNT; i++) {
        const pt = worldToScreen(XS[i], EXACT_PSI[i], width, height, bounds);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      // Reconstructed psi_N(x) in Prussian Blue (or Vermilion when sabotaged)
      ctx.strokeStyle = sabotageSigma1 > 0.52 ? '#C0392B' : '#1D4E89';
      ctx.lineWidth = 2.25;
      ctx.beginPath();
      for (let i = 0; i < SAMPLE_COUNT; i++) {
        const clamped = Math.max(-2, Math.min(56, approxGrid[i]));
        const pt = worldToScreen(XS[i], clamped, width, height, bounds);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText(
        `Brass: exact ψ(x) · ${sabotageSigma1 > 0.52 ? 'Red: sabotaged' : 'Blue: explicit'} ψ_N(x) (N=${numZeros})`,
        12,
        20,
      );
    },
    [approxGrid, numZeros, sabotageSigma1, isolateSingle],
  );

  const isSabotaged = sabotageSigma1 > 0.52;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[0, 10, 50, 200].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setNumZeros(preset)}
              className={`px-2.5 py-1 text-xs font-folio-mono border rounded-[2px] cursor-pointer ${
                numZeros === preset
                  ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                  : 'border-[#D8D2C5] bg-[#EFECE3] text-[#5E5A52]'
              }`}
            >
              N={preset}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsolateSingle((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium border rounded-[2px] cursor-pointer ${
              isolateSingle
                ? 'border-[#B07D2B] bg-[#EAE4D5] text-[#1A1917]'
                : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#5E5A52]'
            }`}
          >
            Isolate Single Zero Wave
          </button>
        </div>

        <div className="flex items-center gap-2">
          {isSabotaged && (
            <button
              type="button"
              onClick={() => setSabotageSigma1(0.5)}
              className="border border-[#2D6A4F] px-2.5 py-1 text-xs font-medium text-[#2D6A4F] hover:bg-[#2D6A4F]/10 rounded-[2px] cursor-pointer"
            >
              Restore RH (σ₁ = 0.50)
            </button>
          )}
          <span
            className={`font-folio-mono text-xs ${isSabotaged ? 'text-[#C0392B]' : 'text-[#2D6A4F]'}`}
          >
            RMS Error: {rmsError.toFixed(3)}
          </span>
        </div>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${numZeros}-${sabotageSigma1}-${isolateSingle}`}
        ariaLabel="Hero Prime Staircase Tuner"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Zeros <KatexBlock tex="N \in [0, 200]" /></span>
            <span className="font-folio-mono text-[#1A1917]">{numZeros}</span>
          </span>
          <input
            type="range"
            min={0}
            max={200}
            step={1}
            value={numZeros}
            onChange={(e) => setNumZeros(parseInt(e.target.value, 10))}
            className="accent-[#1D4E89]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Sabotage <KatexBlock tex="\operatorname{Re}(\rho_1)" /></span>
            <span
              className={`font-folio-mono ${isSabotaged ? 'text-[#C0392B] font-semibold' : 'text-[#1A1917]'}`}
            >
              {sabotageSigma1.toFixed(2)}
            </span>
          </span>
          <input
            type="range"
            min={0.5}
            max={0.95}
            step={0.01}
            value={sabotageSigma1}
            onChange={(e) => setSabotageSigma1(parseFloat(e.target.value))}
            className="accent-[#C0392B]"
          />
        </label>
      </div>
    </div>
  );
}
