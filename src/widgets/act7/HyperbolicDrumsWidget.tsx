import { useCallback, useMemo, useState } from 'react';
import { MathViewport, worldToScreen, type ViewportBounds } from '../../components/MathViewport.tsx';
import {
  hyperbolicDistanceUhp,
  primitiveGeodesicLength,
  reduceToModularDomain,
  sampleGeodesicArcUhp,
  uhpToDisk,
} from '../../math/hyperbolic.ts';

type HyperbolicModel = 'uhp' | 'disk';

const UHP_BOUNDS: ViewportBounds = {
  xMin: -2.4,
  xMax: 2.4,
  yMin: -0.18,
  yMax: 2.45,
};

const DISK_BOUNDS: ViewportBounds = {
  xMin: -1.22,
  xMax: 1.22,
  yMin: -1.22,
  yMax: 1.22,
};

export function HyperbolicDrumsWidget() {
  const [model, setModel] = useState<HyperbolicModel>('uhp');
  const [trace, setTrace] = useState(3);
  const [probeX, setProbeX] = useState(1.35);
  const [probeY, setProbeY] = useState(0.45);
  const [showReduction, setShowReduction] = useState(true);

  const geodesic = useMemo(() => {
    const info = primitiveGeodesicLength(trace);
    const disc = Math.sqrt(trace * trace - 4);
    const x1 = (trace - disc) / 2;
    const x2 = (trace + disc) / 2;
    const shift = Math.floor(trace / 2);
    const arcPts = sampleGeodesicArcUhp(x1 - shift, x2 - shift, 64);
    return {
      ...info,
      x1: x1 - shift,
      x2: x2 - shift,
      arcPts,
    };
  }, [trace]);

  const reduction = useMemo(() => {
    const zInput = { re: probeX, im: probeY };
    const res = reduceToModularDomain(zInput, 64);
    const dist = hyperbolicDistanceUhp(zInput, { re: 0, im: 1 });
    return { ...res, distToI: dist };
  }, [probeX, probeY]);

  const onDraw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, width, height);

      if (model === 'uhp') {
        const bounds = UHP_BOUNDS;
        const toPx = (wx: number, wy: number) => worldToScreen(wx, wy, width, height, bounds);

        // Grid lines
        ctx.strokeStyle = 'rgba(216, 210, 197, 0.55)';
        ctx.lineWidth = 1;
        for (let gx = -2; gx <= 2; gx += 0.5) {
          const p0 = toPx(gx, bounds.yMin);
          const p1 = toPx(gx, bounds.yMax);
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }
        for (let gy = 0.5; gy <= 2.0; gy += 0.5) {
          const p0 = toPx(bounds.xMin, gy);
          const p1 = toPx(bounds.xMax, gy);
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }

        // Shade modular fundamental domain F: |Re(z)| <= 0.5, |z| >= 1
        ctx.save();
        ctx.fillStyle = 'rgba(29, 78, 137, 0.10)';
        ctx.beginPath();
        const steps = 40;
        const leftTop = toPx(-0.5, bounds.yMax);
        const rightTop = toPx(0.5, bounds.yMax);
        ctx.moveTo(leftTop.sx, leftTop.sy);
        for (let i = 0; i <= steps; i++) {
          const x = -0.5 + (i / steps) * 1.0;
          const y = Math.sqrt(Math.max(0, 1 - x * x));
          const p = toPx(x, y);
          ctx.lineTo(p.sx, p.sy);
        }
        ctx.lineTo(rightTop.sx, rightTop.sy);
        ctx.closePath();
        ctx.fill();

        // Fundamental domain boundary
        ctx.strokeStyle = 'rgba(29, 78, 137, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const bLeftTop = toPx(-0.5, bounds.yMax);
        const bLeftBot = toPx(-0.5, Math.sqrt(0.75));
        ctx.moveTo(bLeftTop.sx, bLeftTop.sy);
        ctx.lineTo(bLeftBot.sx, bLeftBot.sy);
        for (let i = 0; i <= steps; i++) {
          const x = -0.5 + (i / steps) * 1.0;
          const y = Math.sqrt(Math.max(0, 1 - x * x));
          const p = toPx(x, y);
          ctx.lineTo(p.sx, p.sy);
        }
        const bRightTop = toPx(0.5, bounds.yMax);
        ctx.lineTo(bRightTop.sx, bRightTop.sy);
        ctx.stroke();
        ctx.restore();

        // Real axis y = 0
        const axL = toPx(bounds.xMin, 0);
        const axR = toPx(bounds.xMax, 0);
        ctx.strokeStyle = '#1A1917';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(axL.sx, axL.sy);
        ctx.lineTo(axR.sx, axR.sy);
        ctx.stroke();

        // Closed geodesic arc
        ctx.strokeStyle = '#B07D2B';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        geodesic.arcPts.forEach((pt, idx) => {
          const p = toPx(pt.re, pt.im);
          if (idx === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.stroke();

        // Probe z and modular-reduced z_0
        const pProbe = toPx(probeX, probeY);
        const pReducedPt = toPx(reduction.z.re, reduction.z.im);
        if (showReduction) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#C0392B';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pProbe.sx, pProbe.sy);
          ctx.lineTo(pReducedPt.sx, pReducedPt.sy);
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#2D6A4F';
          ctx.beginPath();
          ctx.arc(pReducedPt.sx, pReducedPt.sy, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#C0392B';
        ctx.beginPath();
        ctx.arc(pProbe.sx, pProbe.sy, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1D4E89';
        ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
        const fLabel = toPx(-0.42, 1.85);
        ctx.fillText('F (modular)', fLabel.sx, fLabel.sy);
      } else {
        const bounds = DISK_BOUNDS;
        const toPx = (wx: number, wy: number) => worldToScreen(wx, wy, width, height, bounds);
        const center = toPx(0, 0);
        const edge = toPx(1, 0);
        const radiusPx = Math.abs(edge.sx - center.sx);

        // Unit disk fill & boundary
        ctx.fillStyle = 'rgba(239, 236, 227, 0.45)';
        ctx.beginPath();
        ctx.arc(center.sx, center.sy, radiusPx, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#1A1917';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(center.sx, center.sy, radiusPx, 0, Math.PI * 2);
        ctx.stroke();

        // Map modular fundamental domain boundary into Poincaré disk
        ctx.save();
        ctx.fillStyle = 'rgba(29, 78, 137, 0.12)';
        ctx.strokeStyle = 'rgba(29, 78, 137, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const fPts: Array<{ re: number; im: number }> = [];
        for (let i = 0; i <= 24; i++) {
          const y = 3.5 - (i / 24) * (3.5 - Math.sqrt(0.75));
          fPts.push(uhpToDisk({ re: -0.5, im: y }));
        }
        for (let i = 0; i <= 24; i++) {
          const x = -0.5 + (i / 24) * 1.0;
          fPts.push(uhpToDisk({ re: x, im: Math.sqrt(Math.max(0, 1 - x * x)) }));
        }
        for (let i = 0; i <= 24; i++) {
          const y = Math.sqrt(0.75) + (i / 24) * (3.5 - Math.sqrt(0.75));
          fPts.push(uhpToDisk({ re: 0.5, im: y }));
        }
        fPts.forEach((pt, idx) => {
          const p = toPx(pt.re, pt.im);
          if (idx === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Geodesic arc in disk
        ctx.strokeStyle = '#B07D2B';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        geodesic.arcPts.forEach((pt, idx) => {
          const w = uhpToDisk(pt);
          const p = toPx(w.re, w.im);
          if (idx === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.stroke();

        // Probe and reduced points in disk
        const wProbe = uhpToDisk({ re: probeX, im: probeY });
        const pProbe = toPx(wProbe.re, wProbe.im);
        const wRed = uhpToDisk(reduction.z);
        const pRed = toPx(wRed.re, wRed.im);

        if (showReduction) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#C0392B';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pProbe.sx, pProbe.sy);
          ctx.lineTo(pRed.sx, pRed.sy);
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#2D6A4F';
          ctx.beginPath();
          ctx.arc(pRed.sx, pRed.sy, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#C0392B';
        ctx.beginPath();
        ctx.arc(pProbe.sx, pProbe.sy, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#5E5A52';
        ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
        const cap = toPx(-1.12, 1.04);
        ctx.fillText('|w| < 1 (Poincaré Disk)', cap.sx, cap.sy);
      }
    },
    [geodesic, model, probeX, probeY, reduction, showReduction],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#D8D2C5] bg-[#EFECE3] px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setModel('uhp')}
            className={`cursor-pointer rounded-[2px] border px-3 py-1.5 font-folio-mono text-xs transition ${
              model === 'uhp'
                ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#1A1917] hover:border-[#B07D2B]'
            }`}
          >
            Upper Half-Plane ℍ
          </button>
          <button
            type="button"
            onClick={() => setModel('disk')}
            className={`cursor-pointer rounded-[2px] border px-3 py-1.5 font-folio-mono text-xs transition ${
              model === 'disk'
                ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#1A1917] hover:border-[#B07D2B]'
            }`}
          >
            Poincaré Disk 𝔻
          </button>
        </div>

        <label className="flex items-center gap-2 font-folio-mono text-xs text-[#1A1917]">
          <input
            type="checkbox"
            checked={showReduction}
            onChange={(e) => setShowReduction(e.target.checked)}
            className="accent-[#1D4E89]"
          />
          Modular Reduction (PSL₂ℤ)
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <span className="flex justify-between font-folio-mono text-xs text-[#5E5A52]">
            <span>Matrix Trace tr(A)</span>
            <span className="font-semibold text-[#B07D2B]">{trace}</span>
          </span>
          <input
            type="range"
            min={3}
            max={7}
            step={1}
            value={trace}
            onChange={(e) => setTrace(Number(e.target.value))}
            className="accent-[#B07D2B]"
          />
        </label>

        <label className="flex flex-col gap-1 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <span className="flex justify-between font-folio-mono text-xs text-[#5E5A52]">
            <span>Probe Re(z)</span>
            <span className="font-semibold text-[#1A1917]">{probeX.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-1.8}
            max={1.8}
            step={0.05}
            value={probeX}
            onChange={(e) => setProbeX(Number(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>

        <label className="flex flex-col gap-1 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <span className="flex justify-between font-folio-mono text-xs text-[#5E5A52]">
            <span>Probe Im(z)</span>
            <span className="font-semibold text-[#1A1917]">{probeY.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.2}
            max={2.0}
            step={0.05}
            value={probeY}
            onChange={(e) => setProbeY(Number(e.target.value))}
            className="accent-[#1D4E89]"
          />
        </label>
      </div>

      <MathViewport
        onDraw={onDraw}
        drawVersion={`${model}-${trace}-${probeX}-${probeY}-${showReduction}`}
        className="h-[310px] w-full"
        ariaLabel="Hyperbolic upper half-plane and Poincaré disk geodesic visualizer"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
            Length ℓ_P
          </div>
          <div className="font-folio-mono text-sm font-semibold text-[#B07D2B]">
            {geodesic.length.toFixed(4)}
          </div>
        </div>
        <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
            Norm N(P) = e^ℓ_P
          </div>
          <div className="font-folio-mono text-sm font-semibold text-[#1A1917]">
            {geodesic.norm.toFixed(3)}
          </div>
        </div>
        <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
            Reduced z₀ ∈ F
          </div>
          <div className="font-folio-mono text-sm font-semibold text-[#2D6A4F]">
            {reduction.z.re.toFixed(2)} + {reduction.z.im.toFixed(2)}i
          </div>
        </div>
        <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2">
          <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
            PSL₂ℤ Steps
          </div>
          <div className="font-folio-mono text-sm font-semibold text-[#1D4E89]">
            {reduction.steps} ({reduction.transforms.slice(0, 4).join(' ') || 'id'})
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]">
        <div className="border-b border-[#D8D2C5] bg-[#EFECE3] px-3 py-2 font-folio-mono text-[11px] font-semibold uppercase tracking-wider text-[#1A1917]">
          Spectral Rosetta Stone: Primes vs. Hyperbolic Geodesics
        </div>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#D8D2C5] text-[#5E5A52]">
              <th className="px-3 py-1.5 font-folio-mono">Role</th>
              <th className="px-3 py-1.5 font-folio-mono">Prime Arithmetic (ζ)</th>
              <th className="px-3 py-1.5 font-folio-mono">Hyperbolic Surface (Selberg)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8D2C5]/70 font-folio-mono text-[#1A1917]">
            <tr>
              <td className="px-3 py-1.5 text-[#5E5A52]">Atom</td>
              <td className="px-3 py-1.5">Prime p (norm p)</td>
              <td className="px-3 py-1.5 text-[#B07D2B]">Primitive geodesic P (norm N(P))</td>
            </tr>
            <tr>
              <td className="px-3 py-1.5 text-[#5E5A52]">Log Scale</td>
              <td className="px-3 py-1.5">ln p</td>
              <td className="px-3 py-1.5 text-[#B07D2B]">Length ℓ_P = ln N(P)</td>
            </tr>
            <tr>
              <td className="px-3 py-1.5 text-[#5E5A52]">Spectrum</td>
              <td className="px-3 py-1.5">Zeta ordinates γ_n</td>
              <td className="px-3 py-1.5 text-[#1D4E89]">Laplacian modes r_n (λ_n = 1/4 + r_n²)</td>
            </tr>
            <tr>
              <td className="px-3 py-1.5 text-[#5E5A52]">Self-Adjointness</td>
              <td className="px-3 py-1.5">Conjectured (RH)</td>
              <td className="px-3 py-1.5 text-[#2D6A4F]">Theorem (Δ_ℍ on L²(Γ\ℍ))</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
