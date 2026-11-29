import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { gammaReal } from '../../math/gamma.ts';

const BOUNDS: ViewportBounds = { xMin: -6.6, xMax: 5.2, yMin: -2.6, yMax: 2.6 };

export function TrivialZeroXrayWidget() {
  const [showXray, setShowXray] = useState(true);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const origin = worldToScreen(0, 0, width, height, BOUNDS);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, origin.sy);
      ctx.lineTo(width, origin.sy);
      ctx.moveTo(origin.sx, 0);
      ctx.lineTo(origin.sx, height);
      ctx.stroke();

      // Gamma(1 - x) pole asymptotes at x = 1, 2, 3, 4, 5
      if (showXray) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(192, 57, 43, 0.65)';
        ctx.lineWidth = 1.5;
        for (const poleX of [1, 2, 3, 4]) {
          const px = worldToScreen(poleX, 0, width, height, BOUNDS).sx;
          ctx.beginPath();
          ctx.moveTo(px, 0);
          ctx.lineTo(px, height);
          ctx.stroke();
        }
        ctx.restore();

        // Plot scaled 0.25 * Gamma(1 - x) in Brass
        ctx.strokeStyle = 'rgba(176, 125, 43, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let down = false;
        for (let i = 0; i <= 260; i++) {
          const x = BOUNDS.xMin + ((BOUNDS.xMax - BOUNDS.xMin) * i) / 260;
          if (x >= 0.96 && Math.abs(x - Math.round(x)) < 0.04) {
            down = false;
            continue;
          }
          const g = gammaReal(1 - x) * 0.25;
          if (!Number.isFinite(g) || Math.abs(g) > 2.8) {
            down = false;
            continue;
          }
          const pt = worldToScreen(x, g, width, height, BOUNDS);
          if (!down) {
            ctx.moveTo(pt.sx, pt.sy);
            down = true;
          } else {
            ctx.lineTo(pt.sx, pt.sy);
          }
        }
        ctx.stroke();
      }

      // Plot sin(pi * x / 2) in Prussian Blue
      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2.25;
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const x = BOUNDS.xMin + ((BOUNDS.xMax - BOUNDS.xMin) * i) / 240;
        const y = Math.sin((Math.PI * x) / 2);
        const pt = worldToScreen(x, y, width, height, BOUNDS);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();

      // Trivial zeros at -2, -4, -6 (solid Pine) vs Cancelled zeros at +2, +4 (hollow Vermilion)
      for (const tz of [-6, -4, -2]) {
        const pt = worldToScreen(tz, 0, width, height, BOUNDS);
        ctx.fillStyle = '#2D6A4F';
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '12px ui-monospace, monospace';
        ctx.fillText(`${tz}`, pt.sx - 8, pt.sy + 18);
      }

      for (const cz of [2, 4]) {
        const pt = worldToScreen(cz, 0, width, height, BOUNDS);
        ctx.fillStyle = '#FCFBF7';
        ctx.strokeStyle = '#C0392B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#C0392B';
        ctx.font = '12px ui-monospace, monospace';
        ctx.fillText(`+${cz}`, pt.sx - 8, pt.sy + 18);
      }

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText(
        'Green: surviving trivial zeros (−2, −4, −6) · Red rings: cancelled by Γ(1−s) poles',
        12,
        20,
      );
    },
    [showXray],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1917] cursor-pointer">
          <input
            type="checkbox"
            checked={showXray}
            onChange={(e) => setShowXray(e.target.checked)}
            className="accent-[#B07D2B]"
          />
          Show <KatexBlock tex="\Gamma(1 - s)" /> Pole Cancellation X-Ray
        </label>

        <span className="font-folio-mono text-xs text-[#2D6A4F]">
          ζ(2) = π²/6 ≈ 1.6449 ≠ 0 · ζ(−2) = ζ(−4) = 0
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={showXray ? 'xray-on' : 'xray-off'}
        ariaLabel="Trivial Zero Cancellation X-Ray"
      />
    </div>
  );
}
