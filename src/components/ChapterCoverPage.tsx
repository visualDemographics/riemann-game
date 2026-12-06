import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Compass, Layers, RotateCcw, Sparkles } from 'lucide-react';
import { KatexBlock } from './KatexBlock.tsx';

export type ChapterNumber = 1 | 2 | 3 | 4;

interface ChapterCoverPageProps {
  readonly chapter: ChapterNumber;
  readonly onStart: () => void;
  readonly onOpenDeepDive?: () => void;
  readonly onOpenAtlas: () => void;
  readonly onGoLanding: () => void;
}

interface CoverCurve {
  readonly pts: ReadonlyArray<{ readonly x: number; readonly y: number }>;
  readonly color: string;
  readonly width: number;
  readonly startFrac: number;
  readonly endFrac: number;
}

const CHAPTER_META: Record<
  ChapterNumber,
  {
    readonly badge: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly tex: string;
    readonly cta: string;
  }
> = {
  1: {
    badge: 'Chapter 01 · Levels 01 – 10',
    eyebrow: 'CHAPTER 01 · COMPLEX NUMBERS & SPINNING ATOMS',
    title: 'From a Single Flip to the Zeta Atom',
    tex: 'i^2 = -1 \\;\\longrightarrow\\; e^{\\sigma + it} = e^{\\sigma}(\\cos t + i\\sin t) \\;\\longrightarrow\\; n^{-s} = n^{-\\sigma}e^{-it\\ln n}',
    cta: 'Start Chapter 1 (L01)',
  },
  2: {
    badge: 'Chapter 02 · Levels 11 – 20',
    eyebrow: 'CHAPTER 02 · GEOMETRIC SERIES & BASE ZETA',
    title: 'Infinite Sums, Divergence & the First Breach',
    tex: '\\sum_{k=0}^{\\infty} r^k = \\frac{1}{1-r} \\;\\longrightarrow\\; \\zeta(s) = \\sum_{n=1}^{\\infty} \\frac{1}{n^s} \\;\\longrightarrow\\; \\zeta(s) = \\frac{\\eta(s)}{1 - 2^{1-s}}',
    cta: 'Start Chapter 2 (L11)',
  },
  3: {
    badge: 'Chapter 03 · Levels 21 – 30',
    eyebrow: 'CHAPTER 03 · CONFORMAL CALCULUS & CONTINUATION',
    title: 'Why Analytic Continuation Is Uniquely Locked',
    tex: 'u_x = v_y,\\; u_y = -v_x \\;\\longrightarrow\\; \\nabla^2 u = 0 \\;\\longrightarrow\\; \\text{Unique } \\zeta(s) \\text{ on } \\mathbb{C}',
    cta: 'Start Chapter 3 (L21)',
  },
  4: {
    badge: 'Chapter 04 · Levels 31 – 40',
    eyebrow: 'CHAPTER 04 · COMBINATORICS, THE BELL & BUILDING Γ(s)',
    title: 'From Bouncing Marbles to Euler’s Gamma Crystal',
    tex: 'n! \\;\\longrightarrow\\; \\Gamma(s) = \\int_0^{\\infty} t^{s-1}e^{-t}\\,dt \\;\\longrightarrow\\; \\Gamma(s)\\Gamma(1-s) = \\frac{\\pi}{\\sin(\\pi s)}',
    cta: 'Start Chapter 4 (L31)',
  },
};

/** Chapter 1: Family of logarithmic spirals e^{(sigma + i)t} and unit-circle harmonic spokes. */
function buildChapter1Curves(): readonly CoverCurve[] {
  const curves: CoverCurve[] = [];

  // 1. Unit circle & concentric polar rings (Prussian Blue & Forest Pine)
  const ringRadii = [0.55, 1.0, 1.55, 2.2];
  ringRadii.forEach((r, idx) => {
    const pts: Array<{ x: number; y: number }> = [];
    const samples = 180;
    for (let i = 0; i <= samples; i++) {
      const a = (i / samples) * Math.PI * 2;
      pts.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
    }
    curves.push({
      pts,
      color: idx === 1 ? 'rgba(29, 78, 137, 0.55)' : 'rgba(45, 106, 79, 0.32)',
      width: idx === 1 ? 1.8 : 1.1,
      startFrac: idx * 0.05,
      endFrac: idx * 0.05 + 0.24,
    });
  });

  // 2. Family of expanding & decaying logarithmic spirals e^{(sigma + i)t}
  const phaseOffsets = [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3, (5 * Math.PI) / 3];
  phaseOffsets.forEach((phi, idx) => {
    const ptsOut: Array<{ x: number; y: number }> = [];
    const ptsIn: Array<{ x: number; y: number }> = [];
    const samples = 220;
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const t = u * 11.5;
      const rOut = 0.22 * Math.exp(0.22 * t);
      ptsOut.push({ x: rOut * Math.cos(t + phi), y: rOut * Math.sin(t + phi) });

      const rIn = 2.6 * Math.exp(-0.22 * t);
      ptsIn.push({ x: rIn * Math.cos(-t + phi), y: rIn * Math.sin(-t + phi) });
    }
    const startA = 0.16 + idx * 0.07;
    curves.push({
      pts: ptsOut,
      color: 'rgba(29, 78, 137, 0.52)',
      width: 1.35,
      startFrac: startA,
      endFrac: Math.min(0.82, startA + 0.34),
    });
    const startB = 0.32 + idx * 0.07;
    curves.push({
      pts: ptsIn,
      color: 'rgba(176, 125, 43, 0.54)',
      width: 1.35,
      startFrac: startB,
      endFrac: Math.min(1.0, startB + 0.34),
    });
  });

  // 3. Cardinal quarter-turn spokes (+1, +i, -1, -i)
  const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
  angles.forEach((a, idx) => {
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 30; i++) {
      const r = (i / 30) * 1.0;
      pts.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
    }
    curves.push({
      pts,
      color: idx % 2 === 0 ? 'rgba(29, 78, 137, 0.72)' : 'rgba(176, 125, 43, 0.72)',
      width: 2.0,
      startFrac: 0.08 + idx * 0.05,
      endFrac: 0.22 + idx * 0.05,
    });
  });

  return curves;
}

/** Chapter 2: Nested Zeno geometric subdivision tiles + exact partial-sum spirals of zeta(s) and eta(s). */
function buildChapter2Curves(): readonly CoverCurve[] {
  const curves: CoverCurve[] = [];

  // 1. Nested Zeno geometric subdivision boxes on the left (-2.7 .. -0.7, y in -1.0 .. 1.0)
  let x0 = -2.65;
  let y0 = -1.0;
  let w = 2.0;
  let h = 2.0;
  for (let k = 0; k < 10; k++) {
    let bx = x0;
    let by = y0;
    let bw = w;
    let bh = h;
    if (k % 2 === 0) {
      bw = w / 2;
      x0 += bw;
      w -= bw;
    } else {
      bh = h / 2;
      y0 += bh;
      h -= bh;
    }
    const pts = [
      { x: bx, y: by },
      { x: bx + bw, y: by },
      { x: bx + bw, y: by + bh },
      { x: bx, y: by + bh },
      { x: bx, y: by },
    ];
    const startFrac = k * 0.045;
    curves.push({
      pts,
      color: k % 2 === 0 ? 'rgba(29, 78, 137, 0.58)' : 'rgba(45, 106, 79, 0.56)',
      width: 1.45,
      startFrac,
      endFrac: startFrac + 0.16,
    });
  }

  // 2. Exact partial-sum zeta(s) spirals S_N(s) = sum_{n=1}^N n^{-s} on the right
  const zetaSamples: ReadonlyArray<{ sigma: number; t: number; ox: number; oy: number; color: string }> = [
    { sigma: 1.25, t: 10.5, ox: 0.55, oy: 0.05, color: 'rgba(29, 78, 137, 0.65)' },
    { sigma: 1.45, t: 14.13, ox: 0.55, oy: 0.05, color: 'rgba(176, 125, 43, 0.68)' },
    { sigma: 1.15, t: 7.2, ox: 0.55, oy: 0.05, color: 'rgba(45, 106, 79, 0.52)' },
  ];

  zetaSamples.forEach((cfg, idx) => {
    const pts: Array<{ x: number; y: number }> = [{ x: cfg.ox, y: cfg.oy }];
    let re = 0;
    let im = 0;
    const scale = 1.05;
    for (let n = 1; n <= 90; n++) {
      const r = Math.pow(n, -cfg.sigma);
      const ang = -cfg.t * Math.log(n);
      re += r * Math.cos(ang);
      im += r * Math.sin(ang);
      pts.push({ x: cfg.ox + re * scale, y: cfg.oy + im * scale });
    }
    const startFrac = 0.24 + idx * 0.14;
    curves.push({
      pts,
      color: cfg.color,
      width: 1.55,
      startFrac,
      endFrac: Math.min(0.95, startFrac + 0.42),
    });
  });

  // 3. Exact alternating Dirichlet eta(s) spiral at s = 0.5 + 14.1347i (first zeta zero!)
  const etaPts: Array<{ x: number; y: number }> = [{ x: 1.1, y: -0.1 }];
  let ere = 0;
  let eim = 0;
  for (let n = 1; n <= 110; n++) {
    const sign = n % 2 === 1 ? 1 : -1;
    const r = sign * Math.pow(n, -0.5);
    const ang = -14.134725 * Math.log(n);
    ere += r * Math.cos(ang);
    eim += r * Math.sin(ang);
    etaPts.push({ x: 1.1 + ere * 0.95, y: -0.1 + eim * 0.95 });
  }
  curves.push({
    pts: etaPts,
    color: 'rgba(192, 57, 43, 0.48)',
    width: 1.3,
    startFrac: 0.54,
    endFrac: 1.0,
  });

  return curves;
}

/** Chapter 3: Orthogonal conformal parabola fabric (w = z^2) + lighthouse pole winding. */
function buildChapter3Curves(): readonly CoverCurve[] {
  const curves: CoverCurve[] = [];

  // 1. Orthogonal conformal parabolas under w = 0.45 * z^2 for grid x, y in [-1.8..1.8]
  const coords = [-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6];
  coords.forEach((cVal, idx) => {
    const vPts: Array<{ x: number; y: number }> = [];
    const hPts: Array<{ x: number; y: number }> = [];
    const samples = 120;
    for (let i = 0; i <= samples; i++) {
      const s = -1.7 + (i / samples) * 3.4;
      // Vertical line z = cVal + i*s -> w = 0.45*(cVal^2 - s^2 + 2i*cVal*s)
      vPts.push({
        x: 0.45 * (cVal * cVal - s * s),
        y: 0.45 * (2 * cVal * s),
      });
      // Horizontal line z = s + i*cVal -> w = 0.45*(s^2 - cVal^2 + 2i*s*cVal)
      hPts.push({
        x: 0.45 * (s * s - cVal * cVal),
        y: 0.45 * (2 * s * cVal),
      });
    }
    const startA = idx * 0.04;
    curves.push({
      pts: vPts,
      color: cVal === 0 ? 'rgba(29, 78, 137, 0.72)' : 'rgba(29, 78, 137, 0.42)',
      width: cVal === 0 ? 2.1 : 1.35,
      startFrac: startA,
      endFrac: Math.min(0.65, startA + 0.3),
    });
    const startB = 0.16 + idx * 0.04;
    curves.push({
      pts: hPts,
      color: cVal === 0 ? 'rgba(176, 125, 43, 0.72)' : 'rgba(176, 125, 43, 0.44)',
      width: cVal === 0 ? 2.1 : 1.35,
      startFrac: startB,
      endFrac: Math.min(0.8, startB + 0.3),
    });
  });

  // 2. Concentric lighthouse winding orbits around origin pole (Forest Pine & Vermilion)
  const loopRadii = [0.62, 1.05, 1.55];
  loopRadii.forEach((rad, idx) => {
    const pts: Array<{ x: number; y: number }> = [];
    const samples = 160;
    for (let i = 0; i <= samples; i++) {
      const a = (i / samples) * Math.PI * 2;
      pts.push({ x: rad * Math.cos(a), y: rad * Math.sin(a) });
    }
    curves.push({
      pts,
      color: idx === 0 ? 'rgba(192, 57, 43, 0.58)' : 'rgba(45, 106, 79, 0.48)',
      width: idx === 0 ? 2.1 : 1.5,
      startFrac: 0.52 + idx * 0.08,
      endFrac: Math.min(1.0, 0.78 + idx * 0.08),
    });
  });

  return curves;
}

/** Chapter 4: Gaussian bell family e^{-x²/2σ²}, polar √π rings, and Euler's Γ(s) & π/sin(πs) arches. */
function buildChapter4Curves(): readonly CoverCurve[] {
  const curves: CoverCurve[] = [];

  // 1. Nested Gaussian bells (Prussian Blue & Burnished Brass)
  const widths = [0.65, 0.95, 1.35, 1.85];
  widths.forEach((sig, idx) => {
    const pts: Array<{ x: number; y: number }> = [];
    const samples = 140;
    for (let i = 0; i <= samples; i++) {
      const x = -2.6 + (5.2 * i) / samples;
      const y = -0.95 + (1.85 / sig) * Math.exp(-(x * x) / (2 * sig * sig));
      pts.push({ x, y });
    }
    curves.push({
      pts,
      color: idx === 1 ? 'rgba(176, 125, 43, 0.72)' : 'rgba(29, 78, 137, 0.44)',
      width: idx === 1 ? 2.2 : 1.4,
      startFrac: idx * 0.08,
      endFrac: idx * 0.08 + 0.34,
    });
  });

  // 2. Polar √π concentric rings centered at (0, 0.15) (Forest Pine)
  [0.45, 0.85, 1.28].forEach((r, idx) => {
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      pts.push({ x: r * Math.cos(a), y: 0.15 + r * 0.62 * Math.sin(a) });
    }
    curves.push({
      pts,
      color: 'rgba(45, 106, 79, 0.45)',
      width: 1.5,
      startFrac: 0.34 + idx * 0.07,
      endFrac: 0.62 + idx * 0.07,
    });
  });

  // 3. Reflection arches π / sin(πx) across integer pole intervals (Vermilion & Brass)
  [-2, -1, 0, 1].forEach((k, idx) => {
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 48; i++) {
      const x = k + 0.12 + (i / 48) * 0.76;
      const raw = 0.24 / Math.sin(Math.PI * x);
      const y = Math.max(-1.6, Math.min(1.6, raw));
      pts.push({ x: x * 1.1, y });
    }
    curves.push({
      pts,
      color: k % 2 === 0 ? 'rgba(176, 125, 43, 0.56)' : 'rgba(192, 57, 43, 0.48)',
      width: 1.7,
      startFrac: 0.56 + idx * 0.07,
      endFrac: Math.min(1.0, 0.8 + idx * 0.07),
    });
  });

  return curves;
}

export function ChapterCoverPage({
  chapter,
  onStart,
  onOpenDeepDive,
  onOpenAtlas,
  onGoLanding,
}: ChapterCoverPageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);
  const meta = CHAPTER_META[chapter];

  const curves = useMemo(
    () =>
      chapter === 1
        ? buildChapter1Curves()
        : chapter === 2
          ? buildChapter2Curves()
          : chapter === 3
            ? buildChapter3Curves()
            : buildChapter4Curves(),
    [chapter],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const durationMs = 10500;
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

      const cx = width * 0.5;
      const cy = height * 0.39;
      const scale = Math.min(width, height) * 0.18;

      // Delicate archival axes
      ctx.save();
      ctx.strokeStyle = 'rgba(216, 210, 197, 0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.stroke();
      ctx.restore();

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
        ctx.moveTo(cx + first.x * scale, cy - first.y * scale);
        for (let i = 1; i <= wholeIdx; i++) {
          const p = curve.pts[i];
          ctx.lineTo(cx + p.x * scale, cy - p.y * scale);
        }
        let tipX = cx + curve.pts[wholeIdx].x * scale;
        let tipY = cy - curve.pts[wholeIdx].y * scale;
        if (wholeIdx < total && frac > 0) {
          const p0 = curve.pts[wholeIdx];
          const p1 = curve.pts[wholeIdx + 1];
          tipX = cx + (p0.x + (p1.x - p0.x) * frac) * scale;
          tipY = cy - (p0.y + (p1.y - p0.y) * frac) * scale;
          ctx.lineTo(tipX, tipY);
        }

        ctx.strokeStyle = curve.color;
        ctx.lineWidth = curve.width;
        ctx.stroke();

        if (localT < 1 && !reducedMotion) {
          ctx.beginPath();
          ctx.arc(tipX, tipY, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = curve.color.replace(/[\d.]+\)$/, '1)');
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
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full"
        aria-label={`Animated mathematical cover for Chapter ${chapter}`}
      />

      {/* Minimalist Top Bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <button
          type="button"
          onClick={onGoLanding}
          className="inline-flex cursor-pointer items-center gap-2.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/90 px-3 py-1.5 backdrop-blur-sm transition hover:border-[#B07D2B]"
          title="Return to Level 000 Landing Page"
        >
          <Compass className="h-4 w-4 text-[#B07D2B]" />
          <span className="font-folio-mono text-[11px] uppercase tracking-[0.12em] text-[#5E5A52]">
            {meta.badge}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/90 px-3 py-1.5 font-folio-mono text-xs text-[#5E5A52] backdrop-blur-sm transition hover:border-[#B07D2B] hover:text-[#1A1917]"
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

      {/* Bottom-Centered Archival Folio Chapter Card */}
      <main className="pointer-events-none relative z-10 flex min-h-[calc(100vh-72px)] items-end justify-center px-5 pb-8 sm:pb-11">
        <section
          className="pointer-events-auto w-full max-w-[820px] rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/90 px-7 py-6 text-center shadow-sm backdrop-blur-[6px]"
          aria-label={`Chapter ${chapter} Title Card`}
        >
          <div className="font-folio-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B07D2B]">
            {meta.eyebrow}
          </div>

          <h1 className="mt-2 font-folio-serif text-2xl font-bold tracking-tight text-[#1A1917] sm:text-[30px]">
            {meta.title}
          </h1>

          <div className="mt-4 rounded-[2px] border border-[#D8D2C5] bg-[#EFECE3]/85 px-4 py-2.5">
            <KatexBlock tex={meta.tex} display className="text-[14px] sm:text-[16px]" />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[#1D4E89] bg-[#1D4E89] px-5 py-2.5 font-folio-mono text-xs font-semibold uppercase tracking-wider text-[#FCFBF7] transition hover:bg-[#163C6A]"
            >
              {meta.cta}
              <ArrowRight className="h-4 w-4" />
            </button>
            {chapter === 3 && onOpenDeepDive && (
              <button
                type="button"
                onClick={onOpenDeepDive}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[#B07D2B] bg-[#FCFBF7] px-4 py-2.5 font-folio-mono text-xs font-semibold uppercase tracking-wider text-[#B07D2B] transition hover:bg-[#B07D2B] hover:text-[#FCFBF7]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Deep Dive: 4D z²
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
