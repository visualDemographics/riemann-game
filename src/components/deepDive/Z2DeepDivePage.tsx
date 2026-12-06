import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Compass,
  Layers,
  Pause,
  Play,
  Repeat,
} from 'lucide-react';
import { KatexBlock } from '../KatexBlock.tsx';
import {
  FolioMode1InputSlicing,
  FolioMode2RigidRotation,
  FolioMode4OutputTomography,
  FolioMode6ModulusSurface,
} from './DeepDiveModes3D.tsx';
import {
  FolioMode3HomotopyMorph,
  FolioMode5PolyaFluid,
} from './DeepDiveModes2D.tsx';

export type DeepDiveModeId = 1 | 2 | 3 | 4 | 5 | 6;

interface Z2DeepDivePageProps {
  readonly initialMode?: DeepDiveModeId;
  readonly returnLevel?: number;
  readonly onBackToLevel: (levelNum: number) => void;
  readonly onBackToChapter3: () => void;
  readonly onGoLanding: () => void;
  readonly onOpenAtlas: () => void;
}

interface TickSpec {
  readonly value: number;
  readonly label: string;
}

interface ModeMeta {
  readonly id: DeepDiveModeId;
  readonly shortTitle: string;
  readonly subtitle: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly initialT: number;
  readonly durationSec: number;
  readonly ticks: readonly TickSpec[];
}

const MODES: readonly ModeMeta[] = [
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
  {
    id: 6,
    shortTitle: '6 · Modulus Surface',
    subtitle: 'Bowls vs. Saddles |z² + k|',
    min: 0,
    max: 1.4,
    step: 0.01,
    initialT: 0.8,
    durationSec: 7,
    ticks: [
      { value: 0, label: '0.0 (Double Zero)' },
      { value: 0.5, label: '0.50' },
      { value: 0.8, label: '0.80 (Split)' },
      { value: 1.4, label: '1.40' },
    ],
  },
];

export function Z2DeepDivePage({
  initialMode = 1,
  returnLevel,
  onBackToLevel,
  onBackToChapter3,
  onGoLanding,
  onOpenAtlas,
}: Z2DeepDivePageProps) {
  const [mode, setMode] = useState<DeepDiveModeId>(initialMode);
  const [tByMode, setTByMode] = useState<Record<DeepDiveModeId, number>>({
    1: MODES[0].initialT,
    2: MODES[1].initialT,
    3: MODES[2].initialT,
    4: MODES[3].initialT,
    5: MODES[4].initialT,
    6: MODES[5].initialT,
  });
  const [playing, setPlaying] = useState(false);
  const [reversed, setReversed] = useState(false);
  const [looping, setLooping] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [polarSweepM1, setPolarSweepM1] = useState(false);
  const [polarFanM3, setPolarFanM3] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setPlaying(false);
  }, [initialMode]);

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

  const stateRef = useRef({
    playing,
    reversed,
    looping,
    speed,
    mode,
    effectiveMin,
    effectiveMax,
    durationSec: meta.durationSec,
  });
  stateRef.current = {
    playing,
    reversed,
    looping,
    speed,
    mode,
    effectiveMin,
    effectiveMax,
    durationSec: meta.durationSec,
  };

  useEffect(() => {
    if (!playing || mode === 5) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const st = stateRef.current;
      const span = st.effectiveMax - st.effectiveMin;
      const rate = (span / st.durationSec) * st.speed * (st.reversed ? -1 : 1);

      setTByMode((prev) => {
        let next = prev[st.mode] + rate * dt;
        if (next > st.effectiveMax) {
          if (st.looping) next = st.effectiveMin + (next - st.effectiveMax);
          else {
            next = st.effectiveMax;
            setPlaying(false);
          }
        } else if (next < st.effectiveMin) {
          if (st.looping) next = st.effectiveMax - (st.effectiveMin - next);
          else {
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
      } else if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        setPlaying(false);
        setMode(Number(e.key) as DeepDiveModeId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, currentT, effectiveMin, effectiveMax, setCurrentT]);

  const { formulaTex, caption } = useMemo(() => {
    if (mode === 1) {
      if (polarSweepM1) {
        const rVal = Math.max(0, currentT);
        return {
          formulaTex: `t = r = ${rVal.toFixed(2)},\\quad u = ${rVal.toFixed(2)}^2\\cos 2\\theta,\\; v = ${rVal.toFixed(2)}^2\\sin 2\\theta`,
          caption:
            'Slicing the 3D saddle along a circle of radius r traces a 2-up, 2-down wave u = r² cos(2θ) directly on the surface. Every output value repeats twice around the circle, revealing the 2-to-1 double cover of z².',
        };
      }
      const xVal = currentT;
      return {
        formulaTex: `t = x = ${xVal.toFixed(2)},\\quad u = (${xVal.toFixed(2)})^2 - y^2,\\; v = ${(2 * xVal).toFixed(2)}y`,
        caption:
          Math.abs(xVal) < 0.06
            ? 'At x = 0, the input slice rides along the downward spine u = −y² (with v = 0). Crossing from x < 0 to x > 0 flips the sign of v, stitching two sheets together along a double cover.'
            : `Slicing the 3D real saddle u = x² − y² along input line x = ${xVal.toFixed(2)} carves a downward parabola whose vertex sits at u = +${(xVal * xVal).toFixed(2)}. Compare this vertical x-cut directly with Mode 4’s hyperbolic output-height cuts.`,
      };
    }

    if (mode === 2) {
      const aDeg = ((currentT * 180) / Math.PI).toFixed(0);
      return {
        formulaTex: `t = \\alpha = ${currentT.toFixed(2)}\\text{ rad }(${aDeg}^\\circ),\\quad h = (${Math.cos(currentT).toFixed(2)})u + (${Math.sin(currentT).toFixed(2)})v`,
        caption:
          'Rotating our 3D viewing hyperplane inside 4D output space morphs the real saddle u (α = 0) rigidly into the imaginary saddle v (α = π/2). Watch the brass h = 0 lines turn by 45° while the orthogonal gradient pair ∇h ⊥ ∇c stays locked at 90.0°.',
      };
    }

    if (mode === 3) {
      if (polarFanM3) {
        return {
          formulaTex: `t = \\tau = ${currentT.toFixed(2)},\\quad F(z,\\tau) = r^{${(1 + currentT).toFixed(2)}} e^{i(${(1 + currentT).toFixed(2)})\\theta}`,
          caption:
            'Raising the polar exponent from 1 to 2 opens the plane like a folding fan, doubling every angle around the origin. The dashed vermilion slit along θ = ±π marks where the two edges meet after wrapping 360°.',
        };
      }
      const crit = currentT >= 0.02 ? `z_c = ${(-(1 - currentT) / (2 * currentT)).toFixed(2)}` : 'z_c = -\\infty';
      return {
        formulaTex: `t = \\tau = ${currentT.toFixed(2)},\\quad F(z,\\tau) = ${(1 - currentT).toFixed(2)}z + ${currentT.toFixed(2)}z^2,\\quad ${crit}`,
        caption:
          currentT > 0.96
            ? 'At τ = 1, the moving critical fold hits z = 0 where F′(0) = 0, snapping the vermilion corner open to 180°. Meanwhile the burnished-brass square away from 0 keeps its 90.0° right angles intact.'
            : 'Along the holomorphic homotopy F(z, τ), every blue horizontal and pine vertical intersection outside the fold stays locked at 90.0°. Hover any intersection with the protractor as the critical fold glides inward toward 0.',
      };
    }

    if (mode === 4) {
      const isZero = Math.abs(currentT) < 0.04;
      return {
        formulaTex: `t = v = ${currentT.toFixed(2)},\\quad u = x^2 - y^2 \\;\\cap\\; 2xy = ${currentT.toFixed(2)}`,
        caption: isZero
          ? 'At v = 0, the slice splits into two perpendicular axes: upward blue u = +x² and downward vermilion u = −y². Their opposing curvatures at (0, 0, 0) illustrate why every harmonic surface satisfies ∇²u = 0.'
          : `Slicing the 3D real saddle u = x² − y² along constant imaginary height 2xy = ${currentT.toFixed(2)} carves two hyperbolic ribbons. Notice blue ∇u hugs the 2xy = t curve while pine ∇v crosses it at 90°.`,
      };
    }

    if (mode === 6) {
      const kVal = Math.max(0, currentT);
      const zeroR = Math.sqrt(kVal);
      return {
        formulaTex: `t = k = ${kVal.toFixed(2)},\\quad h(x,y) = \\lvert z^2 + ${kVal.toFixed(2)}\\rvert,\\quad z_{\\text{zero}} = \\pm ${zeroR.toFixed(2)}i`,
        caption:
          kVal < 0.03
            ? 'At k = 0, both zeros merge into a single deep bowl at z = 0 while the modulus surface |z²| = r² flares smoothly upward to peak on the outer rim.'
            : `As k = ${kVal.toFixed(2)} lifts the center to a brass saddle pass |f(0)| = ${kVal.toFixed(2)}, two green zero-bowls split apart at ±${zeroR.toFixed(2)}i. Notice no interior mountain peak ever forms—every maximum flees to the boundary rim.`,
      };
    }

    return {
      formulaTex: `\\mathbf{V}(x,y) = \\overline{f(z)} = (u, -v),\\quad \\oint_C f(z)\\,dz = \\oint_C \\mathbf{V}\\cdot d\\mathbf{r} + i\\oint_C \\mathbf{V}\\cdot\\mathbf{n}\\,ds`,
      caption:
        'For any analytic function like z², the Pólya conjugate flow has zero curl and zero divergence everywhere, so the brass paddlewheel never spins and every closed loop integrates to 0. Switch to 1/z or −i/z and drag the loop over the pole to watch Cauchy’s Residue Theorem jump to 2πi.',
    };
  }, [mode, currentT, polarSweepM1, polarFanM3]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#F7F4EC] text-[#1A1917]">
      {/* Archival Folio Masthead */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#D8D2C5] bg-[#EFECE3] px-5 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onGoLanding}
            className="inline-flex cursor-pointer items-center gap-2.5 text-left transition hover:opacity-80"
          >
            <Compass className="h-5 w-5 text-[#B07D2B]" />
            <span className="font-folio-serif text-base font-bold tracking-tight text-[#1A1917]">
              The Prime Frequency
            </span>
          </button>
          <span className="hidden rounded-[2px] border border-[#B07D2B]/60 bg-[#FCFBF7] px-2.5 py-0.5 font-folio-mono text-xs text-[#B07D2B] sm:inline-block">
            Chapter 03 · Deep Dive — 4D Geometry of z²
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => (returnLevel !== undefined ? onBackToLevel(returnLevel) : onBackToChapter3())}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#1D4E89] bg-[#1D4E89] px-3 py-1 font-folio-mono text-xs font-semibold text-[#FCFBF7] transition hover:bg-[#163C6A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {returnLevel !== undefined
              ? `Back to L${String(returnLevel).padStart(2, '0')}`
              : 'Back to Chapter 3'}
          </button>
          <button
            type="button"
            onClick={onOpenAtlas}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-2.5 py-1 font-folio-mono text-xs text-[#1A1917] transition hover:border-[#B07D2B]"
          >
            <Layers className="h-3.5 w-3.5 text-[#1D4E89]" />
            Atlas (100)
          </button>
        </div>
      </header>

      {/* Mode Switcher Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#D8D2C5] bg-[#F7F4EC] px-5 py-2">
        <nav className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Chapter 3 Deep Dive Modes">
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
                className={`cursor-pointer rounded-[2px] border px-3 py-1 font-folio-mono text-xs transition ${
                  active
                    ? 'border-[#1D4E89] bg-[#1D4E89] font-semibold text-[#FCFBF7]'
                    : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#5E5A52] hover:border-[#B07D2B] hover:text-[#1A1917]'
                }`}
              >
                {m.shortTitle}
              </button>
            );
          })}
        </nav>
        <span className="hidden font-folio-mono text-[11px] text-[#5E5A52] lg:inline">
          {meta.subtitle} · Keys: 1–6 modes · Space play · ←/→ scrub
        </span>
      </div>

      {/* Main Interactive Stage */}
      <main className="min-h-0 flex-1 p-3">
        {mode === 1 && (
          <FolioMode1InputSlicing
            t={currentT}
            polarSweep={polarSweepM1}
            onTogglePolarSweep={() => {
              setPlaying(false);
              setPolarSweepM1((v) => !v);
            }}
          />
        )}
        {mode === 2 && <FolioMode2RigidRotation t={currentT} />}
        {mode === 3 && (
          <FolioMode3HomotopyMorph
            t={currentT}
            polarFan={polarFanM3}
            onTogglePolarFan={() => setPolarFanM3((v) => !v)}
          />
        )}
        {mode === 4 && <FolioMode4OutputTomography t={currentT} />}
        {mode === 5 && <FolioMode5PolyaFluid />}
        {mode === 6 && <FolioMode6ModulusSurface t={currentT} />}
      </main>

      {/* Docked Bottom Archival Folio Ribbon */}
      <footer className="shrink-0 border-t border-[#D8D2C5] bg-[#EFECE3] px-5 py-2.5">
        <div className="mx-auto flex max-w-7xl flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={mode === 5}
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#1D4E89] bg-[#1D4E89] px-3 py-1 font-folio-mono text-xs font-semibold text-[#FCFBF7] transition hover:bg-[#163C6A] disabled:opacity-40"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                disabled={mode === 5}
                onClick={() => setReversed((r) => !r)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition disabled:opacity-40 ${
                  reversed
                    ? 'border-[#B07D2B] bg-[#B07D2B] text-[#FCFBF7]'
                    : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#5E5A52] hover:border-[#B07D2B]'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Rev
              </button>
              <button
                type="button"
                disabled={mode === 5}
                onClick={() => setLooping((l) => !l)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition disabled:opacity-40 ${
                  looping
                    ? 'border-[#1D4E89] bg-[#FCFBF7] text-[#1D4E89]'
                    : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#5E5A52]'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
                Loop
              </button>
              <div className="ml-1 flex overflow-hidden rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]">
                {([0.5, 1, 2] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    disabled={mode === 5}
                    onClick={() => setSpeed(sp)}
                    className={`cursor-pointer px-2 py-1 font-folio-mono text-[11px] font-semibold transition disabled:opacity-40 ${
                      speed === sp ? 'bg-[#1D4E89] text-[#FCFBF7]' : 'text-[#5E5A52] hover:text-[#1A1917]'
                    }`}
                  >
                    {sp}×
                  </button>
                ))}
              </div>
            </div>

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
                  className="w-full accent-[#1D4E89] disabled:opacity-40"
                />
                <span className="w-16 shrink-0 text-right font-folio-mono text-xs font-semibold text-[#1D4E89]">
                  {mode === 5 ? 'Live' : `t=${currentT.toFixed(2)}`}
                </span>
              </div>
              {meta.ticks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-folio-mono text-[10px] uppercase tracking-wider text-[#5E5A52]">
                    Landmarks:
                  </span>
                  {meta.ticks.map((tk) => (
                    <button
                      key={tk.label}
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setCurrentT(tk.value);
                      }}
                      className="cursor-pointer rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-1.5 py-0.5 font-folio-mono text-[10px] text-[#5E5A52] transition hover:border-[#B07D2B] hover:text-[#1A1917]"
                    >
                      {tk.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 border-t border-[#D8D2C5] pt-2 md:grid-cols-12 md:items-center">
            <div className="overflow-x-auto rounded-[2px] border border-[#D8D2C5] border-l-[3px] border-l-[#1D4E89] bg-[#FCFBF7] px-3 py-1.5 text-sm text-[#1A1917] md:col-span-5">
              <KatexBlock tex={formulaTex} display={false} />
            </div>
            <p className="text-xs leading-relaxed text-[#5E5A52] md:col-span-7">{caption}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
