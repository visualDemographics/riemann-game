import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Repeat, ArrowLeftRight } from 'lucide-react';
import { KatexSpan } from './components/KatexSpan.tsx';
import { Mode1InputSlicing } from './modes/Mode1InputSlicing.tsx';
import { Mode2RigidRotation } from './modes/Mode2RigidRotation.tsx';
import { Mode3HomotopyMorph } from './modes/Mode3HomotopyMorph.tsx';
import { Mode4OutputTomography } from './modes/Mode4OutputTomography.tsx';
import { Mode5PolyaFluid } from './modes/Mode5PolyaFluid.tsx';

type ModeId = 1 | 2 | 3 | 4 | 5;

interface TickSpec {
  value: number;
  label: string;
}

interface ModeMeta {
  id: ModeId;
  shortTitle: string;
  subtitle: string;
  min: number;
  max: number;
  step: number;
  initialT: number;
  durationSec: number;
  ticks: TickSpec[];
}

const MODES: ModeMeta[] = [
  {
    id: 1,
    shortTitle: '1 · Input Slicing',
    subtitle: '4D MRI Tomography',
    min: -1.6,
    max: 1.6,
    step: 0.01,
    initialT: -1.1,
    durationSec: 7,
    ticks: [
      { value: -1.2, label: '−1.2' },
      { value: 0, label: '0.0 (Fold)' },
      { value: 1.2, label: '+1.2' },
    ],
  },
  {
    id: 2,
    shortTitle: '2 · 4D Rigid Rotation',
    subtitle: 'Harmonic Turning',
    min: 0,
    max: 2 * Math.PI,
    step: 0.01,
    initialT: 0,
    durationSec: 9,
    ticks: [
      { value: 0, label: '0' },
      { value: Math.PI / 2, label: 'π/2' },
      { value: Math.PI, label: 'π' },
      { value: (3 * Math.PI) / 2, label: '3π/2' },
    ],
  },
  {
    id: 3,
    shortTitle: '3 · Homotopy Morph',
    subtitle: 'Conformal vs. Fold',
    min: 0,
    max: 1,
    step: 0.005,
    initialT: 0.65,
    durationSec: 7,
    ticks: [
      { value: 0, label: '0' },
      { value: 0.33, label: '0.33' },
      { value: 0.67, label: '0.67' },
      { value: 1, label: '1.0' },
    ],
  },
  {
    id: 4,
    shortTitle: '4 · Output Tomography',
    subtitle: 'Saddle Level Sets',
    min: -3.0,
    max: 3.0,
    step: 0.02,
    initialT: 0,
    durationSec: 8,
    ticks: [
      { value: -2.0, label: '−2.0' },
      { value: 0, label: '0.0 (Cross)' },
      { value: 2.0, label: '+2.0' },
    ],
  },
  {
    id: 5,
    shortTitle: '5 · Pólya Paddlewheel',
    subtitle: 'Fluid & Cauchy Integral',
    min: 0,
    max: 1,
    step: 0.01,
    initialT: 0,
    durationSec: 6,
    ticks: [],
  },
];

export function App() {
  const [mode, setMode] = useState<ModeId>(1);
  const [tByMode, setTByMode] = useState<Record<ModeId, number>>({
    1: MODES[0].initialT,
    2: MODES[1].initialT,
    3: MODES[2].initialT,
    4: MODES[3].initialT,
    5: MODES[4].initialT,
  });
  const [playing, setPlaying] = useState(false);
  const [reversed, setReversed] = useState(false);
  const [looping, setLooping] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  const [polarSweepM1, setPolarSweepM1] = useState(false);
  const [polarFanM3, setPolarFanM3] = useState(false);

  const meta = useMemo(() => MODES.find((m) => m.id === mode) ?? MODES[0], [mode]);
  const effectiveMin = mode === 1 && polarSweepM1 ? 0 : meta.min;
  const effectiveMax = meta.max;
  const currentT = Math.max(effectiveMin, Math.min(effectiveMax, tByMode[mode]));

  const setCurrentT = useCallback(
    (nextVal: number) => {
      const clamped = Math.max(effectiveMin, Math.min(effectiveMax, nextVal));
      setTByMode((prev) => ({ ...prev, [mode]: clamped }));
    },
    [mode, effectiveMin, effectiveMax],
  );

  // Timeline playback loop
  const stateRef = useRef({ playing, reversed, looping, speed, mode, effectiveMin, effectiveMax, durationSec: meta.durationSec });
  stateRef.current = { playing, reversed, looping, speed, mode, effectiveMin, effectiveMax, durationSec: meta.durationSec };

  useEffect(() => {
    if (!playing || mode === 5) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = stateRef.current;
      const span = st.effectiveMax - st.effectiveMin;
      const rate = (span / st.durationSec) * st.speed * (st.reversed ? -1 : 1);

      setTByMode((prev) => {
        let next = prev[st.mode] + rate * dt;
        if (next > st.effectiveMax) {
          if (st.looping) {
            next = st.effectiveMin + (next - st.effectiveMax);
          } else {
            next = st.effectiveMax;
            setPlaying(false);
          }
        } else if (next < st.effectiveMin) {
          if (st.looping) {
            next = st.effectiveMax - (st.effectiveMin - next);
          } else {
            next = st.effectiveMin;
            setPlaying(false);
          }
        }
        return { ...prev, [st.mode]: next };
      });

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, mode]);

  // Keyboard shortcuts: Space (play/pause), Left/Right (step dt), 1-5 (switch modes)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (mode !== 5) setPlaying((p) => !p);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setPlaying(false);
        setCurrentT(currentT + (effectiveMax - effectiveMin) / 40);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setPlaying(false);
        setCurrentT(currentT - (effectiveMax - effectiveMin) / 40);
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        setPlaying(false);
        setMode(Number(e.key) as ModeId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, currentT, effectiveMin, effectiveMax, setCurrentT]);

  // Dynamic KaTeX formula & 2-sentence intuition caption for the current timestamp
  const { formulaTex, caption } = useMemo(() => {
    if (mode === 1) {
      if (polarSweepM1) {
        const rVal = Math.max(0, currentT);
        return {
          formulaTex: `r = ${rVal.toFixed(2)},\\quad (u,v,\\theta) = (${(rVal * rVal).toFixed(2)}\\cos 2\\theta,\\; ${(rVal * rVal).toFixed(2)}\\sin 2\\theta,\\; \\theta)`,
          caption:
            'Fixing the input radius r sweeps a helix-like loop that winds twice around the (u, v) floor as θ goes from −π to π. Every output point has two input pre-images separated by 180°, revealing the 2-to-1 double cover of z².',
        };
      }
      const xVal = currentT;
      const vSign = Math.abs(xVal) < 0.06 ? '0' : xVal > 0 ? '+2xy' : '-2|x|y';
      return {
        formulaTex: `t = x = ${xVal.toFixed(2)},\\quad (u,v,y) = (${(xVal * xVal).toFixed(2)} - y^2,\\; ${vSign === '0' ? '0' : `${(2 * xVal).toFixed(2)}y`},\\; y)`,
        caption:
          Math.abs(xVal) < 0.06
            ? 'At x = 0, the 3D parabola flattens completely into the u = −y² plane (v = 0). Crossing from x < 0 to x > 0 flips the sign of v, stitching two sheets together along a double cover.'
            : `Slicing the 4D graph (x, y, u, v) at x = ${xVal.toFixed(2)} isolates a single 3D parabola whose dashed amber shadow on the (u, v) floor opens leftward. Watch its vertex (u, v) = (${(xVal * xVal).toFixed(2)}, 0) glide along u = x² while y reverses tilt across x = 0.`,
      };
    }

    if (mode === 2) {
      const aDeg = ((currentT * 180) / Math.PI).toFixed(0);
      const ca = Math.cos(currentT).toFixed(2);
      const sa = Math.sin(currentT).toFixed(2);
      return {
        formulaTex: `t = \\alpha = ${currentT.toFixed(2)}\\text{ rad }(${aDeg}^\\circ),\\quad h = (${ca})u + (${sa})v`,
        caption:
          'Rotating our 3D viewing hyperplane inside 4D output space smoothly morphs the real saddle u (α = 0) into the imaginary saddle v (α = π/2). Notice the amber h = 0 floor lines turn by α/2—exactly 45° between u and v—proving both saddles are one rigid 4D shape.',
      };
    }

    if (mode === 3) {
      if (polarFanM3) {
        return {
          formulaTex: `t = \\tau = ${currentT.toFixed(2)},\\quad F(z,\\tau) = r^{${(1 + currentT).toFixed(2)}} e^{i(${(1 + currentT).toFixed(2)})\\theta}`,
          caption:
            'Raising the polar exponent from 1 to 2 opens the plane like a folding fan, doubling every angle around the origin. The dashed terracotta slit along θ = ±π marks where the two edges meet after wrapping 360°.',
        };
      }
      const crit = currentT >= 0.02 ? `z_c = ${(-(1 - currentT) / (2 * currentT)).toFixed(2)}` : 'z_c = -\\infty';
      return {
        formulaTex: `t = \\tau = ${currentT.toFixed(2)},\\quad F(z,\\tau) = ${(1 - currentT).toFixed(2)}z + ${currentT.toFixed(2)}z^2,\\quad ${crit}`,
        caption:
          currentT > 0.96
            ? 'At τ = 1, the moving critical fold point reaches z = 0 where F′(0) = 0, snapping the terracotta corner open to 180°. Meanwhile the sage square away from 0 keeps its 90.0° right angles intact.'
            : 'Along the holomorphic homotopy F(z, τ), every grid intersection outside the critical point keeps a locked 90.0° angle. Hover any intersection with the protractor while the critical fold glides inward toward the origin.',
      };
    }

    if (mode === 4) {
      const isZero = Math.abs(currentT) < 0.04;
      return {
        formulaTex: `t = v = ${currentT.toFixed(2)},\\quad u = x^2 - y^2 \\;\\cap\\; 2xy = ${currentT.toFixed(2)}`,
        caption: isZero
          ? 'At output height v = 0, the level set splits into two perpendicular axes: upward cyan u = +x² and downward terracotta u = −y². Their opposing curvatures at (0, 0, 0) illustrate why every harmonic surface satisfies ∇²u = 0.'
          : `Slicing the 3D real saddle u = x² − y² along constant imaginary height 2xy = ${currentT.toFixed(2)} carves two glowing hyperbolic ribbons. Projecting them straight down onto the (x, y) floor recovers the orthogonal hyperbola contours of z².`,
      };
    }

    return {
      formulaTex: `\\mathbf{V}(x,y) = \\overline{f(z)} = (u, -v),\\quad \\oint_C f(z)\\,dz = \\oint_C \\mathbf{V}\\cdot d\\mathbf{r} + i\\oint_C \\mathbf{V}\\cdot\\mathbf{n}\\,ds`,
      caption:
        'For any analytic function like z², the Pólya conjugate flow has zero curl and zero divergence everywhere, so the paddlewheel never spins and every closed loop integrates to 0. Switch to 1/z or −i/z and drag the loop across the pole to watch Cauchy’s Residue Theorem jump to 2πi.',
    };
  }, [mode, currentT, polarSweepM1, polarFanM3]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#060913] text-slate-100">
      {/* 1. Top Mode Switcher */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0D1426]/90 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-500/15 text-xs font-bold text-sky-300">
            z²
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-slate-100">
              z² · 4D Geometry &amp; Fluid Exkurs
            </div>
            <div className="text-[11px] text-slate-400">
              {meta.subtitle} · Keys: 1–5 modes, Space play, ←/→ scrub
            </div>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Exkurs Modes">
          {MODES.map((m) => {
            const active = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setPlaying(false);
                  setMode(m.id);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-sky-400/80 bg-sky-500/20 text-sky-200 shadow-sm'
                    : 'border-slate-700/70 bg-slate-900/60 text-slate-300 hover:border-slate-500 hover:text-slate-100'
                }`}
              >
                {m.shortTitle}
              </button>
            );
          })}
        </nav>
      </header>

      {/* 2. Main Stage (~75% height) */}
      <main className="min-h-0 flex-1 p-3">
        {mode === 1 && (
          <Mode1InputSlicing
            t={currentT}
            polarSweep={polarSweepM1}
            onTogglePolarSweep={() => {
              setPlaying(false);
              setPolarSweepM1((v) => !v);
            }}
          />
        )}
        {mode === 2 && <Mode2RigidRotation t={currentT} />}
        {mode === 3 && (
          <Mode3HomotopyMorph
            t={currentT}
            polarFan={polarFanM3}
            onTogglePolarFan={() => setPolarFanM3((v) => !v)}
          />
        )}
        {mode === 4 && <Mode4OutputTomography t={currentT} />}
        {mode === 5 && <Mode5PolyaFluid />}
      </main>

      {/* 3. Docked Bottom Control Ribbon */}
      <footer className="shrink-0 border-t border-slate-800/90 bg-[#0D1426]/95 px-4 py-2.5">
        <div className="mx-auto flex max-w-7xl flex-col gap-2">
          {/* Row A: Transport + Timeline Scrubber + Landmark Ticks */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={mode === 5}
                onClick={() => setPlaying((p) => !p)}
                className="flex items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/30 disabled:opacity-40"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                disabled={mode === 5}
                onClick={() => setReversed((r) => !r)}
                title="Reverse direction"
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
                  reversed
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Rev
              </button>
              <button
                type="button"
                disabled={mode === 5}
                onClick={() => setLooping((l) => !l)}
                title="Loop playback"
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
                  looping
                    ? 'border-sky-400/60 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
                Loop
              </button>
              <div className="ml-1 flex overflow-hidden rounded-lg border border-slate-700 bg-slate-900/70">
                {([0.5, 1, 2] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    disabled={mode === 5}
                    onClick={() => setSpeed(sp)}
                    className={`px-2 py-1 text-[11px] font-semibold transition disabled:opacity-40 ${
                      speed === sp ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sp}×
                  </button>
                ))}
              </div>
            </div>

            {/* Scrubber & Landmark Ticks */}
            <div className="flex min-w-[260px] flex-1 flex-col gap-1">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  aria-label="Timeline Δt"
                  disabled={mode === 5}
                  min={effectiveMin}
                  max={effectiveMax}
                  step={meta.step}
                  value={currentT}
                  onChange={(e) => {
                    setPlaying(false);
                    setCurrentT(Number(e.target.value));
                  }}
                  className="obs-slider w-full disabled:opacity-40"
                />
                <span className="w-16 shrink-0 text-right font-mono text-xs text-sky-300">
                  {mode === 5 ? 'Live' : `t=${currentT.toFixed(2)}`}
                </span>
              </div>
              {meta.ticks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500">Landmarks:</span>
                  {meta.ticks.map((tk) => (
                    <button
                      key={tk.label}
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setCurrentT(tk.value);
                      }}
                      className="rounded border border-slate-700/80 bg-slate-900/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-300 transition hover:border-amber-400/60 hover:text-amber-200"
                    >
                      {tk.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Row B: Live KaTeX Readout + 2-Sentence Intuition Caption */}
          <div className="grid grid-cols-1 gap-2 border-t border-slate-800/70 pt-2 md:grid-cols-12 md:items-center">
            <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#060913]/80 px-3 py-1.5 text-sky-200 md:col-span-5">
              <KatexSpan tex={formulaTex} />
            </div>
            <p className="text-xs leading-relaxed text-slate-300 md:col-span-7">{caption}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
