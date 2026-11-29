import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';

const BOUNDS: ViewportBounds = { xMin: -Math.PI, xMax: Math.PI, yMin: -1.5, yMax: 1.5 };

export function WaveSynthesizerWidget() {
  const [harmonics, setHarmonics] = useState(2);
  const [showIndividual, setShowIndividual] = useState(true);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      // Horizontal axes
      const origin = worldToScreen(0, 0, width, height, BOUNDS);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, origin.sy);
      ctx.lineTo(width, origin.sy);
      ctx.moveTo(origin.sx, 0);
      ctx.lineTo(origin.sx, height);
      ctx.stroke();

      // Target square step in muted Vermilion
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(192, 57, 43, 0.6)';
      ctx.lineWidth = 1.5;
      const pLeft = worldToScreen(-Math.PI, -1, width, height, BOUNDS);
      const pMidNeg = worldToScreen(0, -1, width, height, BOUNDS);
      const pMidPos = worldToScreen(0, 1, width, height, BOUNDS);
      const pRight = worldToScreen(Math.PI, 1, width, height, BOUNDS);
      ctx.beginPath();
      ctx.moveTo(pLeft.sx, pLeft.sy);
      ctx.lineTo(pMidNeg.sx, pMidNeg.sy);
      ctx.lineTo(pMidPos.sx, pMidPos.sy);
      ctx.lineTo(pRight.sx, pRight.sy);
      ctx.stroke();
      ctx.restore();

      const samples = 240;

      // Optional individual odd harmonics in Brass
      if (showIndividual) {
        ctx.strokeStyle = 'rgba(176, 125, 43, 0.45)';
        ctx.lineWidth = 1.25;
        for (let k = 1; k <= harmonics; k++) {
          const freq = 2 * k - 1;
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const x = -Math.PI + (2 * Math.PI * i) / samples;
            const y = (4 / Math.PI) * (Math.sin(freq * x) / freq);
            const pt = worldToScreen(x, y, width, height, BOUNDS);
            if (i === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
          }
          ctx.stroke();
        }
      }

      // Synthesized Fourier sum in Prussian Blue
      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = -Math.PI + (2 * Math.PI * i) / samples;
        let y = 0;
        for (let k = 1; k <= harmonics; k++) {
          const freq = 2 * k - 1;
          y += (4 / Math.PI) * (Math.sin(freq * x) / freq);
        }
        const pt = worldToScreen(x, y, width, height, BOUNDS);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
    },
    [harmonics, showIndividual],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-folio-mono text-xs text-[#1D4E89]">
          <KatexBlock tex={`M = ${harmonics}`} /> odd harmonic{harmonics > 1 ? 's' : ''}
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[#5E5A52] cursor-pointer">
          <input
            type="checkbox"
            checked={showIndividual}
            onChange={(e) => setShowIndividual(e.target.checked)}
            className="accent-[#B07D2B]"
          />
          Show individual harmonics
        </label>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${harmonics}-${showIndividual}`}
        ariaLabel="4-Harmonic Square Wave Synthesizer"
      />

      <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
        <span className="flex justify-between">
          <span>Harmonic Count <KatexBlock tex="M" /></span>
          <span className="font-folio-mono text-[#1A1917]">{harmonics} / 4</span>
        </span>
        <input
          type="range"
          min={1}
          max={4}
          step={1}
          value={harmonics}
          onChange={(e) => setHarmonics(parseInt(e.target.value, 10))}
          className="accent-[#1D4E89]"
        />
      </label>
    </div>
  );
}
