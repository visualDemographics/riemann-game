import { ArrowRight, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import type { EngineParams } from '../engines/types.ts';
import type { ParsedSceneSpec } from '../scene/types.ts';
import type { ChapterNumber } from './ChapterCoverPage.tsx';

interface StoryRibbonProps {
  readonly levelNumber: number;
  readonly spec: ParsedSceneSpec;
  readonly stepIndex: number;
  readonly onSelectStep: (idx: number) => void;
  readonly params: EngineParams;
  readonly onChangeParams: (next: EngineParams) => void;
  readonly nextLevel?: { readonly number: number; readonly title: string };
  readonly onSelectLevel?: (levelNum: number) => void;
  readonly onSelectChapter?: (chapter: ChapterNumber) => void;
}

export function StoryRibbon({
  levelNumber,
  spec,
  stepIndex,
  onSelectStep,
  params,
  onChangeParams,
  nextLevel,
  onSelectLevel,
  onSelectChapter,
}: StoryRibbonProps) {
  const totalSteps = spec.cues.length;
  const isFinalStep = stepIndex === totalSteps - 1;
  const nextChapterNum: ChapterNumber | null =
    levelNumber === 10 ? 2 : levelNumber === 20 ? 3 : null;

  return (
    <section
      className="story-ribbon rounded-[2px] border border-[#D8D2C5] bg-[#EFECE3] px-4 py-3 text-[#1A1917]"
      aria-label="Stage Navigation and Live Controls"
    >
      <div className="flex flex-col gap-2.5">
        {/* Top row: Scrubber + Prev/Next + Next Level */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Scene Steps">
            {spec.cues.map((cue, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={cue.step}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectStep(idx)}
                  className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
                    active
                      ? 'border-[#1D4E89] bg-[#1D4E89] font-semibold text-[#FCFBF7]'
                      : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#5E5A52] hover:border-[#B07D2B] hover:text-[#1A1917]'
                  }`}
                >
                  {cue.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={stepIndex <= 0}
              onClick={() => onSelectStep(Math.max(0, stepIndex - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-1 font-folio-mono text-xs text-[#1A1917] transition hover:border-[#B07D2B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={stepIndex >= totalSteps - 1}
              onClick={() => onSelectStep(Math.min(totalSteps - 1, stepIndex + 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#1D4E89] bg-[#1D4E89] px-3 py-1 font-folio-mono text-xs text-[#FCFBF7] transition hover:bg-[#163C6A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            {isFinalStep && nextLevel && onSelectLevel && (
              <button
                type="button"
                onClick={() => {
                  if (nextChapterNum && onSelectChapter) {
                    onSelectChapter(nextChapterNum);
                  } else {
                    onSelectLevel(nextLevel.number);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#B07D2B] bg-[#B07D2B] px-3 py-1 font-folio-mono text-xs font-semibold text-[#FCFBF7] transition hover:bg-[#966820]"
                title={
                  nextChapterNum
                    ? `Enter Chapter ${nextChapterNum} Cover`
                    : `Continue to L${String(nextLevel.number).padStart(2, '0')}: ${nextLevel.title}`
                }
              >
                {nextChapterNum
                  ? `Next: Chapter ${nextChapterNum}`
                  : `Next Level (L${String(nextLevel.number).padStart(2, '0')})`}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive Controls unlocked on Final Step (Martini Glass Base) */}
        {isFinalStep && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D8D2C5] pt-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-folio-mono text-[11px] uppercase tracking-wider text-[#1D4E89]">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Live Controls
              </span>

                {levelNumber === 0 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>σ_min = {params.contMin.toFixed(2)}</span>
                      <input
                        type="range"
                        min={-0.8}
                        max={1.15}
                        step={0.05}
                        value={params.contMin}
                        onChange={(e) =>
                          onChangeParams({ ...params, contMin: Number(e.target.value) })
                        }
                        className="w-28 accent-[#B07D2B]"
                      />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>t_base = {params.t.toFixed(1)}</span>
                      <input
                        type="range"
                        min={1.5}
                        max={8.0}
                        step={0.25}
                        value={params.t}
                        onChange={(e) =>
                          onChangeParams({ ...params, t: Number(e.target.value) })
                        }
                        className="w-24 accent-[#1D4E89]"
                      />
                    </label>
                  </>
                )}

                {levelNumber === 1 && (
                  <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                    <span>k = {params.k.toFixed(2)}</span>
                    <input
                      type="range"
                      min={-2}
                      max={2}
                      step={0.05}
                      value={params.k}
                      onChange={(e) =>
                        onChangeParams({ ...params, k: Number(e.target.value) })
                      }
                      className="w-28 accent-[#1D4E89]"
                    />
                  </label>
                )}

                {levelNumber === 10 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>σ = {params.sigma.toFixed(2)}</span>
                      <input
                        type="range"
                        min={0.2}
                        max={2.5}
                        step={0.05}
                        value={params.sigma}
                        onChange={(e) =>
                          onChangeParams({ ...params, sigma: Number(e.target.value) })
                        }
                        className="w-24 accent-[#2D6A4F]"
                      />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>t = {params.t.toFixed(1)}</span>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        step={0.2}
                        value={params.t}
                        onChange={(e) =>
                          onChangeParams({ ...params, t: Number(e.target.value) })
                        }
                        className="w-24 accent-[#1D4E89]"
                      />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>n = {params.n}</span>
                      <input
                        type="range"
                        min={2}
                        max={12}
                        step={1}
                        value={params.n}
                        onChange={(e) =>
                          onChangeParams({ ...params, n: Number(e.target.value) })
                        }
                        className="w-20 accent-[#B07D2B]"
                      />
                    </label>
                  </>
                )}

                {(levelNumber === 2 || levelNumber === 5 || levelNumber === 7) && (
                  <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                    <span>θ = {params.thetaDeg.toFixed(0)}°</span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={5}
                      value={params.thetaDeg}
                      onChange={(e) =>
                        onChangeParams({ ...params, thetaDeg: Number(e.target.value) })
                      }
                      className="w-28 accent-[#1D4E89]"
                    />
                  </label>
                )}

                {levelNumber === 3 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>x = {params.k.toFixed(2)}</span>
                      <input
                        type="range"
                        min={-2}
                        max={2}
                        step={0.1}
                        value={params.k}
                        onChange={(e) => onChangeParams({ ...params, k: Number(e.target.value) })}
                        className="w-24 accent-[#1D4E89]"
                      />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>y = {params.sigma.toFixed(2)}</span>
                      <input
                        type="range"
                        min={-2}
                        max={2}
                        step={0.1}
                        value={params.sigma}
                        onChange={(e) =>
                          onChangeParams({ ...params, sigma: Number(e.target.value) })
                        }
                        className="w-24 accent-[#2D6A4F]"
                      />
                    </label>
                  </>
                )}

                {(levelNumber === 4 || levelNumber === 6) && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>r = {params.r.toFixed(2)}</span>
                      <input
                        type="range"
                        min={0.4}
                        max={1.6}
                        step={0.05}
                        value={params.r}
                        onChange={(e) => onChangeParams({ ...params, r: Number(e.target.value) })}
                        className="w-24 accent-[#2D6A4F]"
                      />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>θ = {params.thetaDeg.toFixed(0)}°</span>
                      <input
                        type="range"
                        min={0}
                        max={levelNumber === 4 ? 360 : 180}
                        step={5}
                        value={params.thetaDeg}
                        onChange={(e) =>
                          onChangeParams({ ...params, thetaDeg: Number(e.target.value) })
                        }
                        className="w-24 accent-[#1D4E89]"
                      />
                    </label>
                  </>
                )}

                {(levelNumber === 8 || levelNumber === 9) && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>σ = {params.sigma.toFixed(2)}</span>
                      <input
                        type="range"
                        min={-0.8}
                        max={0.8}
                        step={0.05}
                        value={params.sigma}
                        onChange={(e) =>
                          onChangeParams({ ...params, sigma: Number(e.target.value) })
                        }
                        className="w-24 accent-[#2D6A4F]"
                      />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>t = {params.t.toFixed(1)}</span>
                      <input
                        type="range"
                        min={0}
                        max={16}
                        step={0.25}
                        value={params.t}
                        onChange={(e) => onChangeParams({ ...params, t: Number(e.target.value) })}
                        className="w-24 accent-[#1D4E89]"
                      />
                    </label>
                  </>
                )}

                {(levelNumber === 11 || levelNumber === 14 || levelNumber === 16) && (
                  <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                    <span>{levelNumber === 14 ? `Groups = ${Math.round(params.n)}` : `N = ${Math.round(params.n)}`}</span>
                    <input
                      type="range"
                      min={levelNumber === 14 ? 1 : 2}
                      max={levelNumber === 14 ? 4 : levelNumber === 16 ? 30 : 12}
                      step={1}
                      value={params.n}
                      onChange={(e) => onChangeParams({ ...params, n: Number(e.target.value) })}
                      className="w-28 accent-[#1D4E89]"
                    />
                  </label>
                )}

                {(levelNumber === 12 || levelNumber === 13) && (
                  <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                    <span>r = {params.r.toFixed(2)}</span>
                    <input
                      type="range"
                      min={levelNumber === 13 ? 0.5 : 0.1}
                      max={levelNumber === 13 ? 0.98 : 0.85}
                      step={0.02}
                      value={params.r}
                      onChange={(e) => onChangeParams({ ...params, r: Number(e.target.value) })}
                      className="w-28 accent-[#B07D2B]"
                    />
                  </label>
                )}

                {levelNumber === 15 && (
                  <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                    <span>p = {params.p.toFixed(2)}</span>
                    <input
                      type="range"
                      min={0.8}
                      max={3.0}
                      step={0.05}
                      value={params.p}
                      onChange={(e) => onChangeParams({ ...params, p: Number(e.target.value) })}
                      className="w-28 accent-[#2D6A4F]"
                    />
                  </label>
                )}

                {(levelNumber === 17 || levelNumber === 19 || levelNumber === 20) && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>σ = {params.sigma.toFixed(2)}</span>
                      <input
                        type="range"
                        min={levelNumber === 20 ? 0.2 : levelNumber === 19 ? 0.8 : 1.1}
                        max={levelNumber === 20 ? 1.5 : levelNumber === 19 ? 1.5 : 2.5}
                        step={0.05}
                        value={params.sigma}
                        onChange={(e) =>
                          onChangeParams({ ...params, sigma: Number(e.target.value) })
                        }
                        className="w-24 accent-[#2D6A4F]"
                      />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>t = {params.t.toFixed(1)}</span>
                      <input
                        type="range"
                        min={levelNumber === 17 ? 0.5 : 1}
                        max={levelNumber === 17 ? 14 : 22}
                        step={levelNumber === 17 ? 0.1 : 0.25}
                        value={params.t}
                        onChange={(e) => onChangeParams({ ...params, t: Number(e.target.value) })}
                        className="w-24 accent-[#1D4E89]"
                      />
                    </label>
                  </>
                )}

                {levelNumber === 18 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>σ = {params.sigma.toFixed(2)}</span>
                      <input
                        type="range"
                        min={1.15}
                        max={3.5}
                        step={0.05}
                        value={params.sigma}
                        onChange={(e) =>
                          onChangeParams({ ...params, sigma: Number(e.target.value) })
                        }
                        className="w-24 accent-[#2D6A4F]"
                      />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>t = {params.t.toFixed(1)}</span>
                      <input
                        type="range"
                        min={0}
                        max={25}
                        step={0.2}
                        value={params.t}
                        onChange={(e) =>
                          onChangeParams({ ...params, t: Number(e.target.value) })
                        }
                        className="w-24 accent-[#1D4E89]"
                      />
                    </label>
                  </>
                )}
                {levelNumber === 21 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>warp r = {params.r.toFixed(2)}</span>
                      <input type="range" min={0} max={1} step={0.05} value={params.r} onChange={(e) => onChangeParams({ ...params, r: Number(e.target.value) })} className="w-24 accent-[#B07D2B]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>cell x₀ = {params.k.toFixed(2)}</span>
                      <input type="range" min={-1} max={1} step={0.05} value={params.k} onChange={(e) => onChangeParams({ ...params, k: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>shear ghost s = {params.p.toFixed(2)}</span>
                      <input type="range" min={0} max={0.8} step={0.05} value={params.p} onChange={(e) => onChangeParams({ ...params, p: Number(e.target.value) })} className="w-24 accent-[#C0392B]" />
                    </label>
                  </>
                )}

                {levelNumber === 22 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>dir θ = {params.thetaDeg.toFixed(0)}°</span>
                      <input type="range" min={0} max={360} step={5} value={params.thetaDeg} onChange={(e) => onChangeParams({ ...params, thetaDeg: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>shear p = {params.p.toFixed(2)}</span>
                      <input type="range" min={0.4} max={1.8} step={0.05} value={params.p} onChange={(e) => onChangeParams({ ...params, p: Number(e.target.value) })} className="w-24 accent-[#C0392B]" />
                    </label>
                  </>
                )}

                {levelNumber === 23 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>Re(z₀) = {params.sigma.toFixed(2)}</span>
                      <input type="range" min={0.3} max={1.6} step={0.05} value={params.sigma} onChange={(e) => onChangeParams({ ...params, sigma: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>Im(z₀) = {params.t.toFixed(2)}</span>
                      <input type="range" min={-1.0} max={1.0} step={0.05} value={params.t} onChange={(e) => onChangeParams({ ...params, t: Number(e.target.value) })} className="w-24 accent-[#B07D2B]" />
                    </label>
                  </>
                )}

                {levelNumber === 24 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>r = {params.r.toFixed(2)}</span>
                      <input type="range" min={0.4} max={1.6} step={0.05} value={params.r} onChange={(e) => onChangeParams({ ...params, r: Number(e.target.value) })} className="w-24 accent-[#2D6A4F]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>θ = {params.thetaDeg.toFixed(0)}°</span>
                      <input type="range" min={0} max={180} step={5} value={params.thetaDeg} onChange={(e) => onChangeParams({ ...params, thetaDeg: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                  </>
                )}

                {levelNumber === 25 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>dist r = {params.r.toFixed(2)}</span>
                      <input type="range" min={0} max={1.2} step={0.05} value={params.r} onChange={(e) => onChangeParams({ ...params, r: Number(e.target.value) })} className="w-24 accent-[#C0392B]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>wedge α = {params.thetaDeg.toFixed(0)}°</span>
                      <input type="range" min={30} max={120} step={5} value={params.thetaDeg} onChange={(e) => onChangeParams({ ...params, thetaDeg: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                  </>
                )}

                {levelNumber === 26 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>center x₀ = {params.sigma.toFixed(2)}</span>
                      <input type="range" min={-1.0} max={1.0} step={0.05} value={params.sigma} onChange={(e) => onChangeParams({ ...params, sigma: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>ring r = {params.r.toFixed(2)}</span>
                      <input type="range" min={0.2} max={0.95} step={0.05} value={params.r} onChange={(e) => onChangeParams({ ...params, r: Number(e.target.value) })} className="w-24 accent-[#B07D2B]" />
                    </label>
                  </>
                )}

                {levelNumber === 27 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>shift k = {params.k.toFixed(2)}</span>
                      <input type="range" min={0} max={1.4} step={0.05} value={params.k} onChange={(e) => onChangeParams({ ...params, k: Number(e.target.value) })} className="w-24 accent-[#B07D2B]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>angle θ = {params.thetaDeg.toFixed(0)}°</span>
                      <input type="range" min={0} max={360} step={5} value={params.thetaDeg} onChange={(e) => onChangeParams({ ...params, thetaDeg: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                  </>
                )}

                {levelNumber === 28 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>walk θ = {params.thetaDeg.toFixed(0)}°</span>
                      <input type="range" min={0} max={360} step={5} value={params.thetaDeg} onChange={(e) => onChangeParams({ ...params, thetaDeg: Number(e.target.value) })} className="w-24 accent-[#C0392B]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>radius r = {params.r.toFixed(2)}</span>
                      <input type="range" min={0.25} max={1.1} step={0.05} value={params.r} onChange={(e) => onChangeParams({ ...params, r: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                  </>
                )}

                {levelNumber === 29 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>seam tweak k = {params.k.toFixed(2)}</span>
                      <input type="range" min={0} max={0.6} step={0.02} value={params.k} onChange={(e) => onChangeParams({ ...params, k: Number(e.target.value) })} className="w-24 accent-[#C0392B]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>shift σ = {params.sigma.toFixed(2)}</span>
                      <input type="range" min={0.3} max={1.0} step={0.05} value={params.sigma} onChange={(e) => onChangeParams({ ...params, sigma: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                  </>
                )}

                {levelNumber === 30 && (
                  <>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>σ_min = {params.contMin.toFixed(2)}</span>
                      <input type="range" min={-0.8} max={1.15} step={0.05} value={params.contMin} onChange={(e) => onChangeParams({ ...params, contMin: Number(e.target.value) })} className="w-24 accent-[#B07D2B]" />
                    </label>
                    <label className="flex items-center gap-2 font-folio-mono text-xs text-[#5E5A52]">
                      <span>seam t = {params.t.toFixed(1)}</span>
                      <input type="range" min={1.5} max={8.0} step={0.25} value={params.t} onChange={(e) => onChangeParams({ ...params, t: Number(e.target.value) })} className="w-24 accent-[#1D4E89]" />
                    </label>
                  </>
                )}
            </div>
            <span className="font-folio-mono text-[11px] text-[#5E5A52]">
              ← / → or Space · N notes · I IDs
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
