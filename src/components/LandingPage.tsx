import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Compass, Layers, RotateCcw } from 'lucide-react';
import { c } from '../math/complex.ts';
import { zeta } from '../math/zeta.ts';
import type { ChapterNumber } from './ChapterCoverPage.tsx';
import { KatexBlock } from './KatexBlock.tsx';

interface LandingPageProps {
  readonly onStart: () => void;
  readonly onSelectChapter: (chapter: ChapterNumber) => void;
  readonly onOpenAtlas: () => void;
}

interface PolylineCurve {
  readonly pts: ReadonlyArray<{ readonly re: number; readonly im: number }>;
  readonly kind: 'base' | 'continued';
  readonly startFrac: number;
  readonly endFrac: number;
}

function splitAndPushCurve(
  out: PolylineCurve[],
  raw: Array<{ re: number; im: number }>,
  kind: 'base' | 'continued',
  startFrac: number,
  endFrac: number,
) {
  let segment: Array<{ re: number; im: number }> = [];
  for (let i = 0; i < raw.length; i++) {
    const pt = raw[i];
    if (segment.length > 0) {
      const prev = segment[segment.length - 1];
      if (Math.hypot(pt.re - prev.re, pt.im - prev.im) > 2.2) {
        if (segment.length > 1) {
          out.push({ pts: segment, kind, startFrac, endFrac });
        }
        segment = [];
      }
    }
    segment.push(pt);
  }
  if (segment.length > 1) {
    out.push({ pts: segment, kind, startFrac, endFrac });
  }
}

function buildConformalCurves(): readonly PolylineCurve[] {
  const curves: PolylineCurve[] = [];

  const baseSigmas = [1.08, 1.16, 1.28, 1.44, 1.65, 1.92, 2.25, 2.65, 3.15];
  const contSigmas = [0.92, 0.78, 0.62, 0.45, 0.25, 0.05, -0.18, -0.45, -0.75];
  const tLines = [-9.5, -7.0, -5.2, -3.8, -2.7, -1.9, -1.25, -0.75, -0.35, 0.35, 0.75, 1.25, 1.9, 2.7, 3.8, 5.2, 7.0, 9.5];
  const tMax = 11;

  // Base vertical lines (Re(s) > 1): drawn 0.00 -> 0.32
  baseSigmas.forEach((sigma, idx) => {
    const raw: Array<{ re: number; im: number }> = [];
    const samples = 360;
    for (let j = 0; j <= samples; j++) {
      const u = (j / samples) * 2 - 1;
      const t = tMax * Math.sign(u) * (Math.abs(u) * 0.35 + Math.pow(Math.abs(u), 2.2) * 0.65);
      if (Math.abs(sigma - 1) < 0.1 && Math.abs(t) < 0.16) continue;
      const w = zeta(c(sigma, t));
      if (!Number.isFinite(w.re) || !Number.isFinite(w.im)) continue;
      if (Math.hypot(w.re, w.im) > 9) continue;
      raw.push({ re: w.re, im: w.im });
    }
    const startFrac = (idx / baseSigmas.length) * 0.18;
    const endFrac = startFrac + 0.18;
    splitAndPushCurve(curves, raw, 'base', startFrac, endFrac);
  });

  // Base horizontal lines (Re(s) > 1): drawn 0.18 -> 0.46
  tLines.forEach((t, idx) => {
    const raw: Array<{ re: number; im: number }> = [];
    const samples = 180;
    for (let i = 0; i <= samples; i++) {
      const sigma = 1.06 + (i / samples) * (3.15 - 1.06);
      if (Math.abs(sigma - 1) < 0.1 && Math.abs(t) < 0.16) continue;
      const w = zeta(c(sigma, t));
      if (!Number.isFinite(w.re) || !Number.isFinite(w.im)) continue;
      if (Math.hypot(w.re, w.im) > 9) continue;
      raw.push({ re: w.re, im: w.im });
    }
    const startFrac = 0.18 + (idx / tLines.length) * 0.16;
    const endFrac = startFrac + 0.14;
    splitAndPushCurve(curves, raw, 'base', startFrac, endFrac);
  });

  // Continued vertical lines (Re(s) < 1): drawn 0.46 -> 0.78
  contSigmas.forEach((sigma, idx) => {
    const raw: Array<{ re: number; im: number }> = [];
    const samples = 360;
    for (let j = 0; j <= samples; j++) {
      const u = (j / samples) * 2 - 1;
      const t = tMax * Math.sign(u) * (Math.abs(u) * 0.35 + Math.pow(Math.abs(u), 2.2) * 0.65);
      if (Math.abs(sigma - 1) < 0.1 && Math.abs(t) < 0.16) continue;
      const w = zeta(c(sigma, t));
      if (!Number.isFinite(w.re) || !Number.isFinite(w.im)) continue;
      if (Math.hypot(w.re, w.im) > 9) continue;
      raw.push({ re: w.re, im: w.im });
    }
    const startFrac = 0.46 + (idx / contSigmas.length) * 0.2;
    const endFrac = startFrac + 0.18;
    splitAndPushCurve(curves, raw, 'continued', startFrac, endFrac);
  });

  // Continued horizontal lines (Re(s) < 1): drawn 0.66 -> 1.00
  tLines.forEach((t, idx) => {
    const raw: Array<{ re: number; im: number }> = [];
    const samples = 180;
    for (let i = 0; i <= samples; i++) {
      const sigma = -0.75 + (i / samples) * (0.96 - -0.75);
      if (Math.abs(sigma - 1) < 0.1 && Math.abs(t) < 0.16) continue;
      const w = zeta(c(sigma, t));
      if (!Number.isFinite(w.re) || !Number.isFinite(w.im)) continue;
      if (Math.hypot(w.re, w.im) > 9) continue;
      raw.push({ re: w.re, im: w.im });
    }
    const startFrac = 0.66 + (idx / tLines.length) * 0.2;
    const endFrac = Math.min(1.0, startFrac + 0.15);
    splitAndPushCurve(curves, raw, 'continued', startFrac, endFrac);
  });

  return curves;
}

const LANDING_TEX =
  '\\zeta(s) = \\sum_{n=1}^{\\infty} \\frac{1}{n^s} \\;\\longrightarrow\\; 2^s \\pi^{s-1} \\sin\\!\\left(\\frac{\\pi s}{2}\\right) \\Gamma(1-s)\\,\\zeta(1-s)';

export function LandingPage({ onStart, onSelectChapter, onOpenAtlas }: LandingPageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);
  const curves = useMemo(() => buildConformalCurves(), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const durationMs = 14500;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let startTime: number | null = null;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const draw = (now: number) => {
      if (startTime === null) startTime = now;
      const progress = reducedMotion ? 1 : Math.min(1, (now - startTime) / durationMs);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#F7F4EC';
      ctx.fillRect(0, 0, width, height);

      // Center conformal vortex in upper-middle area so bottom card never obscures it
      const cx = width * 0.5;
      const cy = height * 0.39;
      const scale = Math.min(width, height) * 0.165;

      // Delicate hairline axes and reference circles |w| = 1, 2, 3
      ctx.save();
      ctx.strokeStyle = 'rgba(216, 210, 197, 0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.stroke();

      for (const r of [1, 2, 3]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * scale, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Draw conformal curves progressively
      for (const curve of curves) {
        if (progress <= curve.startFrac) continue;
        const localT = Math.min(
          1,
          (progress - curve.startFrac) / Math.max(0.001, curve.endFrac - curve.startFrac),
        );
        const total = curve.pts.length - 1;
        const exactIdx = localT * total;
        const wholeIdx = Math.floor(exactIdx);
        const frac = exactIdx - wholeIdx;

        ctx.beginPath();
        const first = curve.pts[0];
        ctx.moveTo(cx + first.re * scale, cy - first.im * scale);
        for (let i = 1; i <= wholeIdx; i++) {
          const p = curve.pts[i];
          ctx.lineTo(cx + p.re * scale, cy - p.im * scale);
        }
        let tipX = cx + curve.pts[wholeIdx].re * scale;
        let tipY = cy - curve.pts[wholeIdx].im * scale;
        if (wholeIdx < total && frac > 0) {
          const p0 = curve.pts[wholeIdx];
          const p1 = curve.pts[wholeIdx + 1];
          tipX = cx + (p0.re + (p1.re - p0.re) * frac) * scale;
          tipY = cy - (p0.im + (p1.im - p0.im) * frac) * scale;
          ctx.lineTo(tipX, tipY);
        }

        ctx.strokeStyle =
          curve.kind === 'base' ? 'rgba(29, 78, 137, 0.56)' : 'rgba(176, 125, 43, 0.58)';
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Active ink pen tip while curve is actively drawing
        if (localT < 1 && !reducedMotion) {
          ctx.beginPath();
          ctx.arc(tipX, tipY, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = curve.kind === 'base' ? '#1D4E89' : '#B07D2B';
          ctx.fill();
        }
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [curves, replayNonce]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F7F4EC] text-[#1A1917]">
      {/* Full-viewport Conformal Map Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full block"
        aria-label="Slowly drawn conformal map of the Riemann zeta function"
      />

      {/* Minimalist Top Bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="inline-flex items-center gap-2.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/90 px-3 py-1.5 backdrop-blur-sm">
          <Compass className="h-4 w-4 text-[#B07D2B]" />
          <span className="font-folio-mono text-[11px] uppercase tracking-[0.12em] text-[#5E5A52]">
            Level 000 · Overture
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/90 px-3 py-1.5 font-folio-mono text-xs text-[#5E5A52] backdrop-blur-sm transition hover:border-[#B07D2B] hover:text-[#1A1917]"
            title="Replay conformal map drawing"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={onOpenAtlas}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#1D4E89] bg-[#1D4E89] px-3 py-1.5 font-folio-mono text-xs text-[#FCFBF7] transition hover:bg-[#163C6A]"
          >
            <Layers className="h-3.5 w-3.5" />
            Atlas (100)
          </button>
        </div>
      </header>

      {/* Bottom-Centered Archival Folio Title & Formula Card */}
      <main className="pointer-events-none relative z-10 flex min-h-[calc(100vh-72px)] items-end justify-center px-5 pb-8 sm:pb-11">
        <section
          className="pointer-events-auto w-full max-w-[780px] rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/90 px-7 py-6 text-center shadow-sm backdrop-blur-[6px]"
          aria-label="Level 000 Title Card"
        >
          <div className="font-folio-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B07D2B]">
            THE PRIME FREQUENCY · 100-LEVEL VISUAL MONOGRAPH
          </div>

          <h1 className="mt-2 font-folio-serif text-2xl font-bold tracking-tight text-[#1A1917] sm:text-[30px]">
            A Journey from Base Form to Analytic Continuation
          </h1>

          <div className="mt-4 rounded-[2px] border border-[#D8D2C5] bg-[#EFECE3]/85 px-4 py-2.5">
            <KatexBlock tex={LANDING_TEX} display className="text-[15px] sm:text-[17px]" />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[#1D4E89] bg-[#1D4E89] px-5 py-2.5 font-folio-mono text-xs font-semibold uppercase tracking-wider text-[#FCFBF7] transition hover:bg-[#163C6A]"
            >
              Begin the Journey (L00)
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectChapter(1)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3.5 py-2.5 font-folio-mono text-xs text-[#1A1917] transition hover:border-[#B07D2B]"
            >
              Ch. 1 · Complex Numbers
            </button>
            <button
              type="button"
              onClick={() => onSelectChapter(2)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3.5 py-2.5 font-folio-mono text-xs text-[#1A1917] transition hover:border-[#B07D2B]"
            >
              Ch. 2 · Geometric Series
            </button>
            <button
              type="button"
              onClick={() => onSelectChapter(3)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3.5 py-2.5 font-folio-mono text-xs text-[#1A1917] transition hover:border-[#B07D2B]"
            >
              Ch. 3 · Conformal Calculus
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
