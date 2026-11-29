import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { FlipHorizontal } from 'lucide-react';
import { MathViewport, type ViewportBounds, worldToScreen } from '../../components/MathViewport.tsx';
import { KatexBlock } from '../../components/KatexBlock.tsx';
import { abs, c, sub } from '../../math/complex.ts';
import { xi } from '../../math/zeta.ts';

const BOUNDS: ViewportBounds = { xMin: -0.6, xMax: 1.6, yMin: -2, yMax: 16 };

export function XiMirrorFoldWidget() {
  const [sigma, setSigma] = useState(0.22);
  const [t, setT] = useState(9.5);
  const [foldProgress, setFoldProgress] = useState(0);
  const [folded, setFolded] = useState(false);

  const tweenStateRef = useRef({ progress: 0 });
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {}, scopeRef);
    return () => ctx.revert();
  }, []);

  const toggleFold = () => {
    const nextFolded = !folded;
    setFolded(nextFolded);
    gsap.to(tweenStateRef.current, {
      progress: nextFolded ? 1 : 0,
      duration: 0.65,
      ease: 'power2.inOut',
      onUpdate: () => setFoldProgress(tweenStateRef.current.progress),
    });
  };

  const s = c(sigma, t);
  const sMirror = c(1 - sigma, -t);
  const xiS = xi(s);
  const xiMirror = xi(c(1 - sigma, t));
  const diff = abs(sub(xiS, xi(sMirror)));

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      // Critical strip shading 0 < sigma < 1
      const x0 = worldToScreen(0, 0, width, height, BOUNDS).sx;
      const x1 = worldToScreen(1, 0, width, height, BOUNDS).sx;
      ctx.fillStyle = 'rgba(29, 78, 137, 0.05)';
      ctx.fillRect(x0, 0, x1 - x0, height);

      // Axes
      const orig = worldToScreen(0, 0, width, height, BOUNDS);
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, orig.sy);
      ctx.lineTo(width, orig.sy);
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0, height);
      ctx.moveTo(x1, 0);
      ctx.lineTo(x1, height);
      ctx.stroke();

      // Brass mirror line Re(s) = 1/2
      const xHalf = worldToScreen(0.5, 0, width, height, BOUNDS).sx;
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(xHalf, 0);
      ctx.lineTo(xHalf, height);
      ctx.stroke();
      ctx.restore();

      // Point s and its folded image (1 - sigma) + foldProgress * ...
      const pS = worldToScreen(sigma, t, width, height, BOUNDS);
      const foldedSigma = sigma + foldProgress * (1 - 2 * sigma);
      const pFold = worldToScreen(foldedSigma, t, width, height, BOUNDS);
      const pTarget = worldToScreen(1 - sigma, t, width, height, BOUNDS);

      // Dashed reflection bridge
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(176, 125, 43, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pS.sx, pS.sy);
      ctx.lineTo(pTarget.sx, pTarget.sy);
      ctx.stroke();
      ctx.restore();

      // Target ghost (1 - sigma + it)
      ctx.strokeStyle = '#B07D2B';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.arc(pTarget.sx, pTarget.sy, 6.5, 0, Math.PI * 2);
      ctx.stroke();

      // Original s
      ctx.fillStyle = '#1D4E89';
      ctx.beginPath();
      ctx.arc(pS.sx, pS.sy, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Animated folded point
      if (foldProgress > 0.01) {
        ctx.fillStyle = '#C0392B';
        ctx.beginPath();
        ctx.arc(pFold.sx, pFold.sy, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#5E5A52';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText('Re(s) = 1/2 mirror', xHalf + 8, 20);
      ctx.fillText('s', pS.sx + 8, pS.sy - 6);
      ctx.fillText('1 − s̄', pTarget.sx + 9, pTarget.sy - 6);
    },
    [sigma, t, foldProgress],
  );

  return (
    <div ref={scopeRef} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={toggleFold}
          className="inline-flex items-center gap-1.5 border border-[#B07D2B] bg-[#EAE4D5] px-3 py-1.5 text-xs font-medium text-[#1A1917] hover:bg-[#E0D8C3] rounded-[2px] cursor-pointer"
        >
          <FlipHorizontal className="h-3.5 w-3.5 text-[#B07D2B]" />
          {folded ? 'Unfold Plane' : 'Fold Plane Across Re(s) = 1/2'}
        </button>

        <span className="font-folio-mono text-xs text-[#2D6A4F]">
          |ξ(s) − ξ(1−s)| = {diff.toExponential(1)} · ξ(s) ≈ {xiS.re.toExponential(2)}
        </span>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${sigma}-${t}-${foldProgress.toFixed(3)}`}
        ariaLabel="Completed Zeta Mirror Fold"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Real Part <KatexBlock tex="\sigma" /></span>
            <span className="font-folio-mono text-[#1A1917]">{sigma.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-0.3}
            max={1.3}
            step={0.02}
            value={sigma}
            onChange={(e) => setSigma(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Imaginary Part <KatexBlock tex="t" /></span>
            <span className="font-folio-mono text-[#1A1917]">{t.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={15}
            step={0.5}
            value={t}
            onChange={(e) => setT(parseFloat(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
          <span className="flex justify-between">
            <span>Fold Progress</span>
            <span className="font-folio-mono text-[#1A1917]">{(foldProgress * 100).toFixed(0)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={foldProgress}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              tweenStateRef.current.progress = v;
              setFoldProgress(v);
              setFolded(v > 0.5);
            }}
            className="accent-[#B07D2B]"
          />
        </label>
      </div>
      <div className="hidden">{xiMirror.re}</div>
    </div>
  );
}
