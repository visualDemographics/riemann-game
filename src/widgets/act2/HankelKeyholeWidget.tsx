import { useCallback, useState } from 'react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';

const BOUNDS: ViewportBounds = { xMin: -1.4, xMax: 2.8, yMin: -1.4, yMax: 1.4 };

export function HankelKeyholeWidget() {
  const [eps, setEps] = useState(0.38);
  const [reS, setReS] = useState(-1.0);

  // Branch jump factor e^(2*pi*i*s) - 1 vanishes at integers
  const phaseCos = Math.cos(2 * Math.PI * reS) - 1;
  const phaseSin = Math.sin(2 * Math.PI * reS);
  const jumpMag = Math.hypot(phaseCos, phaseSin);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      const origin = worldToScreen(0, 0, width, height, BOUNDS);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, origin.sy);
      ctx.lineTo(width, origin.sy);
      ctx.moveTo(origin.sx, 0);
      ctx.lineTo(origin.sx, height);
      ctx.stroke();

      // Branch cut [0, +infty) in Vermilion dashed
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#C0392B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(origin.sx, origin.sy);
      ctx.lineTo(width, origin.sy);
      ctx.stroke();
      ctx.restore();

      // Hankel keyhole contour around [0, +infty)
      const lipOffset = eps * 0.42;
      const startAngle = Math.asin(Math.min(0.95, lipOffset / eps));
      const pTopRight = worldToScreen(2.7, lipOffset, width, height, BOUNDS);
      const pTopJoin = worldToScreen(Math.sqrt(eps * eps - lipOffset * lipOffset), lipOffset, width, height, BOUNDS);
      const pBotJoin = worldToScreen(Math.sqrt(eps * eps - lipOffset * lipOffset), -lipOffset, width, height, BOUNDS);
      const pBotRight = worldToScreen(2.7, -lipOffset, width, height, BOUNDS);

      ctx.strokeStyle = '#1D4E89';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pTopRight.sx, pTopRight.sy);
      ctx.lineTo(pTopJoin.sx, pTopJoin.sy);
      // Circle around 0 of radius eps
      const rx = Math.abs(
        worldToScreen(eps, 0, width, height, BOUNDS).sx - origin.sx,
      );
      const ry = Math.abs(
        origin.sy - worldToScreen(0, eps, width, height, BOUNDS).sy,
      );
      ctx.ellipse(origin.sx, origin.sy, rx, ry, 0, -startAngle, startAngle, true);
      ctx.lineTo(pBotRight.sx, pBotRight.sy);
      ctx.stroke();

      // Origin marker
      ctx.fillStyle = '#B07D2B';
      ctx.beginPath();
      ctx.arc(origin.sx, origin.sy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('Hankel contour ℋ dodging branch cut [0, ∞)', 12, 20);
      ctx.fillText(`z = 0 (r = ${eps.toFixed(2)})`, origin.sx - 35, origin.sy + ry + 18);
      void pBotJoin;
    },
    [eps],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-folio-mono text-[#5E5A52]">
          Branch jump <KatexBlock tex="|e^{2\pi i s} - 1|" /> ={' '}
          <strong className="text-[#1D4E89]">{jumpMag.toFixed(3)}</strong>
        </span>
        <span className="font-folio-mono px-2.5 py-1 border border-[#B07D2B] bg-[#EAE4D5] rounded-[2px] text-[#1A1917]">
          {jumpMag < 0.05 ? 'Integer s: branch jump vanishes!' : 'Keyhole integral analytic everywhere'}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${eps}-${reS}`}
        className="h-[250px]"
        ariaLabel="Hankel Keyhole Contour Visualization"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Keyhole Radius <KatexBlock tex="\varepsilon" /></span>
            <span className="font-folio-mono text-[#1A1917]">{eps.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.18}
            max={0.75}
            step={0.03}
            value={eps}
            onChange={(e) => setEps(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Exponent <KatexBlock tex="\operatorname{Re}(s)" /></span>
            <span className="font-folio-mono text-[#1A1917]">{reS.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-2.5}
            max={2.5}
            step={0.1}
            value={reS}
            onChange={(e) => setReS(parseFloat(e.target.value))}
            className="accent-[#B07D2B]"
          />
        </label>
      </div>
    </div>
  );
}
