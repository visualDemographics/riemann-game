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

interface ControlSliderProps {
  readonly label: string;
  readonly valueText: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
  readonly accentClass: string;
  readonly widthClass?: string;
  readonly onChange: (val: number) => void;
}

function ControlSlider({
  label,
  valueText,
  min,
  max,
  step,
  value,
  accentClass,
  widthClass = 'w-24',
  onChange,
}: ControlSliderProps) {
  return (
    <label className="inline-flex select-none items-center gap-1.5 whitespace-nowrap font-folio-mono text-xs text-[#5E5A52]">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`${widthClass} shrink-0 cursor-pointer touch-none ${accentClass}`}
      />
      <span className="inline-block w-[3.4rem] text-right font-semibold tabular-nums text-[#1A1917]">
        {valueText}
      </span>
    </label>
  );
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
    levelNumber === 10 ? 2 : levelNumber === 20 ? 3 : levelNumber === 30 ? 4 : null;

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
                    <ControlSlider
                      label="σ_min"
                      valueText={params.contMin.toFixed(2)}
                      min={-0.8}
                      max={1.15}
                      step={0.05}
                      value={params.contMin}
                      widthClass="w-28"
                      accentClass="accent-[#B07D2B]"
                      onChange={(contMin) => onChangeParams({ ...params, contMin })}
                    />
                    <ControlSlider
                      label="t_base"
                      valueText={params.t.toFixed(1)}
                      min={1.5}
                      max={8.0}
                      step={0.25}
                      value={params.t}
                      accentClass="accent-[#1D4E89]"
                      onChange={(t) => onChangeParams({ ...params, t })}
                    />
                  </>
                )}

                {levelNumber === 1 && (
                  <ControlSlider
                    label="k"
                    valueText={params.k.toFixed(2)}
                    min={-2}
                    max={2}
                    step={0.05}
                    value={params.k}
                    widthClass="w-28"
                    accentClass="accent-[#1D4E89]"
                    onChange={(k) => onChangeParams({ ...params, k })}
                  />
                )}

                {levelNumber === 10 && (
                  <>
                    <ControlSlider
                      label="σ"
                      valueText={params.sigma.toFixed(2)}
                      min={0.2}
                      max={2.5}
                      step={0.05}
                      value={params.sigma}
                      accentClass="accent-[#2D6A4F]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                    <ControlSlider
                      label="t"
                      valueText={params.t.toFixed(1)}
                      min={0}
                      max={20}
                      step={0.2}
                      value={params.t}
                      accentClass="accent-[#1D4E89]"
                      onChange={(t) => onChangeParams({ ...params, t })}
                    />
                    <ControlSlider
                      label="n"
                      valueText={String(params.n)}
                      min={2}
                      max={12}
                      step={1}
                      value={params.n}
                      widthClass="w-20"
                      accentClass="accent-[#B07D2B]"
                      onChange={(n) => onChangeParams({ ...params, n })}
                    />
                  </>
                )}

                {(levelNumber === 2 || levelNumber === 5 || levelNumber === 7) && (
                  <ControlSlider
                    label="θ"
                    valueText={`${params.thetaDeg.toFixed(0)}°`}
                    min={0}
                    max={360}
                    step={5}
                    value={params.thetaDeg}
                    widthClass="w-28"
                    accentClass="accent-[#1D4E89]"
                    onChange={(thetaDeg) => onChangeParams({ ...params, thetaDeg })}
                  />
                )}

                {levelNumber === 3 && (
                  <>
                    <ControlSlider
                      label="x"
                      valueText={params.k.toFixed(2)}
                      min={-2}
                      max={2}
                      step={0.1}
                      value={params.k}
                      accentClass="accent-[#1D4E89]"
                      onChange={(k) => onChangeParams({ ...params, k })}
                    />
                    <ControlSlider
                      label="y"
                      valueText={params.sigma.toFixed(2)}
                      min={-2}
                      max={2}
                      step={0.1}
                      value={params.sigma}
                      accentClass="accent-[#2D6A4F]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                  </>
                )}

                {(levelNumber === 4 || levelNumber === 6) && (
                  <>
                    <ControlSlider
                      label="r"
                      valueText={params.r.toFixed(2)}
                      min={0.4}
                      max={1.6}
                      step={0.05}
                      value={params.r}
                      accentClass="accent-[#2D6A4F]"
                      onChange={(r) => onChangeParams({ ...params, r })}
                    />
                    <ControlSlider
                      label="θ"
                      valueText={`${params.thetaDeg.toFixed(0)}°`}
                      min={0}
                      max={levelNumber === 4 ? 360 : 180}
                      step={5}
                      value={params.thetaDeg}
                      accentClass="accent-[#1D4E89]"
                      onChange={(thetaDeg) => onChangeParams({ ...params, thetaDeg })}
                    />
                  </>
                )}

                {(levelNumber === 8 || levelNumber === 9) && (
                  <>
                    <ControlSlider
                      label="σ"
                      valueText={params.sigma.toFixed(2)}
                      min={-0.8}
                      max={0.8}
                      step={0.05}
                      value={params.sigma}
                      accentClass="accent-[#2D6A4F]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                    <ControlSlider
                      label="t"
                      valueText={params.t.toFixed(1)}
                      min={0}
                      max={16}
                      step={0.25}
                      value={params.t}
                      accentClass="accent-[#1D4E89]"
                      onChange={(t) => onChangeParams({ ...params, t })}
                    />
                  </>
                )}

                {(levelNumber === 11 || levelNumber === 14 || levelNumber === 16) && (
                  <ControlSlider
                    label={levelNumber === 14 ? 'Groups' : 'N'}
                    valueText={String(Math.round(params.n))}
                    min={levelNumber === 14 ? 1 : 2}
                    max={levelNumber === 14 ? 4 : levelNumber === 16 ? 30 : 12}
                    step={1}
                    value={params.n}
                    widthClass="w-28"
                    accentClass="accent-[#1D4E89]"
                    onChange={(n) => onChangeParams({ ...params, n })}
                  />
                )}

                {(levelNumber === 12 || levelNumber === 13) && (
                  <ControlSlider
                    label="r"
                    valueText={params.r.toFixed(2)}
                    min={levelNumber === 13 ? 0.5 : 0.1}
                    max={levelNumber === 13 ? 0.98 : 0.85}
                    step={0.02}
                    value={params.r}
                    widthClass="w-28"
                    accentClass="accent-[#B07D2B]"
                    onChange={(r) => onChangeParams({ ...params, r })}
                  />
                )}

                {levelNumber === 15 && (
                  <ControlSlider
                    label="p"
                    valueText={params.p.toFixed(2)}
                    min={0.8}
                    max={3.0}
                    step={0.05}
                    value={params.p}
                    widthClass="w-28"
                    accentClass="accent-[#2D6A4F]"
                    onChange={(p) => onChangeParams({ ...params, p })}
                  />
                )}

                {(levelNumber === 17 || levelNumber === 19 || levelNumber === 20) && (
                  <>
                    <ControlSlider
                      label="σ"
                      valueText={params.sigma.toFixed(2)}
                      min={levelNumber === 20 ? 0.2 : levelNumber === 19 ? 0.8 : 1.1}
                      max={levelNumber === 20 ? 1.5 : levelNumber === 19 ? 1.5 : 2.5}
                      step={0.05}
                      value={params.sigma}
                      accentClass="accent-[#2D6A4F]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                    <ControlSlider
                      label="t"
                      valueText={params.t.toFixed(1)}
                      min={levelNumber === 17 ? 0.5 : 1}
                      max={levelNumber === 17 ? 14 : 22}
                      step={levelNumber === 17 ? 0.1 : 0.25}
                      value={params.t}
                      accentClass="accent-[#1D4E89]"
                      onChange={(t) => onChangeParams({ ...params, t })}
                    />
                  </>
                )}

                {levelNumber === 18 && (
                  <>
                    <ControlSlider
                      label="σ"
                      valueText={params.sigma.toFixed(2)}
                      min={1.15}
                      max={3.5}
                      step={0.05}
                      value={params.sigma}
                      accentClass="accent-[#2D6A4F]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                    <ControlSlider
                      label="t"
                      valueText={params.t.toFixed(1)}
                      min={0}
                      max={25}
                      step={0.2}
                      value={params.t}
                      accentClass="accent-[#1D4E89]"
                      onChange={(t) => onChangeParams({ ...params, t })}
                    />
                  </>
                )}

                {levelNumber === 21 && (
                  <>
                    <ControlSlider
                      label="warp r"
                      valueText={params.r.toFixed(2)}
                      min={0}
                      max={1}
                      step={0.05}
                      value={params.r}
                      accentClass="accent-[#B07D2B]"
                      onChange={(r) => onChangeParams({ ...params, r })}
                    />
                    <ControlSlider
                      label="cell x₀"
                      valueText={params.k.toFixed(2)}
                      min={-1}
                      max={1}
                      step={0.05}
                      value={params.k}
                      accentClass="accent-[#1D4E89]"
                      onChange={(k) => onChangeParams({ ...params, k })}
                    />
                    <ControlSlider
                      label="shear s"
                      valueText={params.p.toFixed(2)}
                      min={0}
                      max={0.8}
                      step={0.05}
                      value={params.p}
                      accentClass="accent-[#C0392B]"
                      onChange={(p) => onChangeParams({ ...params, p })}
                    />
                  </>
                )}

                {levelNumber === 22 && (
                  <>
                    <ControlSlider
                      label="dir θ"
                      valueText={`${params.thetaDeg.toFixed(0)}°`}
                      min={0}
                      max={360}
                      step={5}
                      value={params.thetaDeg}
                      accentClass="accent-[#1D4E89]"
                      onChange={(thetaDeg) => onChangeParams({ ...params, thetaDeg })}
                    />
                    <ControlSlider
                      label="shear p"
                      valueText={params.p.toFixed(2)}
                      min={0.4}
                      max={1.8}
                      step={0.05}
                      value={params.p}
                      accentClass="accent-[#C0392B]"
                      onChange={(p) => onChangeParams({ ...params, p })}
                    />
                  </>
                )}

                {levelNumber === 23 && (
                  <>
                    <ControlSlider
                      label="Re(z₀)"
                      valueText={params.sigma.toFixed(2)}
                      min={0.3}
                      max={1.6}
                      step={0.05}
                      value={params.sigma}
                      widthClass="w-20"
                      accentClass="accent-[#1D4E89]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                    <ControlSlider
                      label="Im(z₀)"
                      valueText={params.t.toFixed(2)}
                      min={-1.0}
                      max={1.0}
                      step={0.05}
                      value={params.t}
                      widthClass="w-20"
                      accentClass="accent-[#B07D2B]"
                      onChange={(t) => onChangeParams({ ...params, t })}
                    />
                    <ControlSlider
                      label="Box ε"
                      valueText={params.r.toFixed(2)}
                      min={0.04}
                      max={0.32}
                      step={0.02}
                      value={params.r}
                      widthClass="w-20"
                      accentClass="accent-[#2D6A4F]"
                      onChange={(r) => onChangeParams({ ...params, r })}
                    />
                    <ControlSlider
                      label="Shear p"
                      valueText={params.p.toFixed(2)}
                      min={1.0}
                      max={1.6}
                      step={0.05}
                      value={params.p}
                      widthClass="w-20"
                      accentClass="accent-[#C0392B]"
                      onChange={(p) => onChangeParams({ ...params, p })}
                    />
                  </>
                )}

                {levelNumber === 24 && (
                  <>
                    <ControlSlider
                      label="r"
                      valueText={params.r.toFixed(2)}
                      min={0.4}
                      max={1.6}
                      step={0.05}
                      value={params.r}
                      widthClass="w-20"
                      accentClass="accent-[#2D6A4F]"
                      onChange={(r) => onChangeParams({ ...params, r })}
                    />
                    <ControlSlider
                      label="θ"
                      valueText={`${params.thetaDeg.toFixed(0)}°`}
                      min={0}
                      max={180}
                      step={5}
                      value={params.thetaDeg}
                      widthClass="w-20"
                      accentClass="accent-[#1D4E89]"
                      onChange={(thetaDeg) => onChangeParams({ ...params, thetaDeg })}
                    />
                    <ControlSlider
                      label="Shear p"
                      valueText={params.p.toFixed(2)}
                      min={1.0}
                      max={1.6}
                      step={0.05}
                      value={params.p}
                      widthClass="w-20"
                      accentClass="accent-[#C0392B]"
                      onChange={(p) => onChangeParams({ ...params, p })}
                    />
                  </>
                )}

                {levelNumber === 25 && (
                  <>
                    <ControlSlider
                      label="dist r"
                      valueText={params.r.toFixed(2)}
                      min={0}
                      max={1.2}
                      step={0.05}
                      value={params.r}
                      accentClass="accent-[#C0392B]"
                      onChange={(r) => onChangeParams({ ...params, r })}
                    />
                    <ControlSlider
                      label="wedge α"
                      valueText={`${params.thetaDeg.toFixed(0)}°`}
                      min={30}
                      max={120}
                      step={5}
                      value={params.thetaDeg}
                      accentClass="accent-[#1D4E89]"
                      onChange={(thetaDeg) => onChangeParams({ ...params, thetaDeg })}
                    />
                  </>
                )}

                {levelNumber === 26 && (
                  <>
                    <ControlSlider
                      label="center x₀"
                      valueText={params.sigma.toFixed(2)}
                      min={-1.0}
                      max={1.0}
                      step={0.05}
                      value={params.sigma}
                      accentClass="accent-[#1D4E89]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                    <ControlSlider
                      label="ring r"
                      valueText={params.r.toFixed(2)}
                      min={0.2}
                      max={0.95}
                      step={0.05}
                      value={params.r}
                      accentClass="accent-[#B07D2B]"
                      onChange={(r) => onChangeParams({ ...params, r })}
                    />
                  </>
                )}

                {levelNumber === 27 && (
                  <>
                    <ControlSlider
                      label="shift k"
                      valueText={params.k.toFixed(2)}
                      min={0}
                      max={1.4}
                      step={0.05}
                      value={params.k}
                      accentClass="accent-[#B07D2B]"
                      onChange={(k) => onChangeParams({ ...params, k })}
                    />
                    <ControlSlider
                      label="angle θ"
                      valueText={`${params.thetaDeg.toFixed(0)}°`}
                      min={0}
                      max={360}
                      step={5}
                      value={params.thetaDeg}
                      accentClass="accent-[#1D4E89]"
                      onChange={(thetaDeg) => onChangeParams({ ...params, thetaDeg })}
                    />
                  </>
                )}

                {levelNumber === 28 && (
                  <>
                    <ControlSlider
                      label="walk θ"
                      valueText={`${params.thetaDeg.toFixed(0)}°`}
                      min={0}
                      max={360}
                      step={5}
                      value={params.thetaDeg}
                      accentClass="accent-[#C0392B]"
                      onChange={(thetaDeg) => onChangeParams({ ...params, thetaDeg })}
                    />
                    <ControlSlider
                      label="radius r"
                      valueText={params.r.toFixed(2)}
                      min={0.25}
                      max={1.1}
                      step={0.05}
                      value={params.r}
                      accentClass="accent-[#1D4E89]"
                      onChange={(r) => onChangeParams({ ...params, r })}
                    />
                  </>
                )}

                {levelNumber === 29 && (
                  <>
                    <ControlSlider
                      label="seam tweak k"
                      valueText={params.k.toFixed(2)}
                      min={0}
                      max={0.6}
                      step={0.02}
                      value={params.k}
                      accentClass="accent-[#C0392B]"
                      onChange={(k) => onChangeParams({ ...params, k })}
                    />
                    <ControlSlider
                      label="shift σ"
                      valueText={params.sigma.toFixed(2)}
                      min={0.3}
                      max={1.0}
                      step={0.05}
                      value={params.sigma}
                      accentClass="accent-[#1D4E89]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                  </>
                )}

                {levelNumber === 30 && (
                  <>
                    <ControlSlider
                      label="σ_min"
                      valueText={params.contMin.toFixed(2)}
                      min={-0.8}
                      max={1.15}
                      step={0.05}
                      value={params.contMin}
                      accentClass="accent-[#B07D2B]"
                      onChange={(contMin) => onChangeParams({ ...params, contMin })}
                    />
                    <ControlSlider
                      label="seam t"
                      valueText={params.t.toFixed(1)}
                      min={1.5}
                      max={8.0}
                      step={0.25}
                      value={params.t}
                      accentClass="accent-[#1D4E89]"
                      onChange={(t) => onChangeParams({ ...params, t })}
                    />
                  </>
                )}

                {levelNumber === 31 && (
                  <>
                    <ControlSlider
                      label="rows n"
                      valueText={String(Math.round(params.n))}
                      min={2}
                      max={12}
                      step={1}
                      value={params.n}
                      accentClass="accent-[#1D4E89]"
                      onChange={(n) =>
                        onChangeParams({ ...params, n, k: Math.min(Math.round(params.k), n) })
                      }
                    />
                    <ControlSlider
                      label="bin k"
                      valueText={String(Math.min(Math.round(params.k), Math.round(params.n)))}
                      min={0}
                      max={Math.max(2, Math.round(params.n))}
                      step={1}
                      value={Math.min(Math.round(params.k), Math.round(params.n))}
                      accentClass="accent-[#B07D2B]"
                      onChange={(k) => onChangeParams({ ...params, k })}
                    />
                  </>
                )}

                {levelNumber === 32 && (
                  <ControlSlider
                    label="rows n"
                    valueText={String(Math.round(params.n))}
                    min={4}
                    max={48}
                    step={2}
                    value={params.n}
                    widthClass="w-32"
                    accentClass="accent-[#1D4E89]"
                    onChange={(n) => onChangeParams({ ...params, n })}
                  />
                )}

                {levelNumber === 33 && (
                  <ControlSlider
                    label="radius R"
                    valueText={params.r.toFixed(2)}
                    min={0.2}
                    max={2.6}
                    step={0.05}
                    value={params.r}
                    widthClass="w-32"
                    accentClass="accent-[#B07D2B]"
                    onChange={(r) => onChangeParams({ ...params, r })}
                  />
                )}

                {levelNumber === 34 && (
                  <>
                    <ControlSlider
                      label="s"
                      valueText={params.sigma.toFixed(2)}
                      min={0.5}
                      max={5.5}
                      step={0.05}
                      value={params.sigma}
                      widthClass="w-28"
                      accentClass="accent-[#B07D2B]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                    <ControlSlider
                      label="time t"
                      valueText={params.t.toFixed(2)}
                      min={0.2}
                      max={9.5}
                      step={0.1}
                      value={params.t}
                      widthClass="w-28"
                      accentClass="accent-[#1D4E89]"
                      onChange={(t) => onChangeParams({ ...params, t })}
                    />
                  </>
                )}

                {levelNumber === 35 && (
                  <ControlSlider
                    label="s"
                    valueText={params.sigma.toFixed(2)}
                    min={0.5}
                    max={4.2}
                    step={0.1}
                    value={params.sigma}
                    widthClass="w-32"
                    accentClass="accent-[#2D6A4F]"
                    onChange={(sigma) => onChangeParams({ ...params, sigma })}
                  />
                )}

                {levelNumber === 36 && (
                  <ControlSlider
                    label="s"
                    valueText={params.sigma.toFixed(2)}
                    min={0.15}
                    max={4.2}
                    step={0.05}
                    value={params.sigma}
                    widthClass="w-32"
                    accentClass="accent-[#B07D2B]"
                    onChange={(sigma) => onChangeParams({ ...params, sigma })}
                  />
                )}

                {levelNumber === 37 && (
                  <ControlSlider
                    label="s"
                    valueText={params.sigma.toFixed(2)}
                    min={-3.5}
                    max={3.0}
                    step={0.05}
                    value={params.sigma}
                    widthClass="w-32"
                    accentClass="accent-[#C0392B]"
                    onChange={(sigma) => onChangeParams({ ...params, sigma })}
                  />
                )}

                {levelNumber === 38 && (
                  <>
                    <ControlSlider
                      label="a"
                      valueText={params.sigma.toFixed(2)}
                      min={0.5}
                      max={4.0}
                      step={0.1}
                      value={params.sigma}
                      accentClass="accent-[#1D4E89]"
                      onChange={(sigma) => onChangeParams({ ...params, sigma })}
                    />
                    <ControlSlider
                      label="b"
                      valueText={params.r.toFixed(2)}
                      min={0.5}
                      max={4.0}
                      step={0.1}
                      value={params.r}
                      accentClass="accent-[#B07D2B]"
                      onChange={(r) => onChangeParams({ ...params, r })}
                    />
                  </>
                )}

                {levelNumber === 39 && (
                  <ControlSlider
                    label="s"
                    valueText={params.sigma.toFixed(2)}
                    min={-2.4}
                    max={2.4}
                    step={0.05}
                    value={params.sigma}
                    widthClass="w-32"
                    accentClass="accent-[#2D6A4F]"
                    onChange={(sigma) => onChangeParams({ ...params, sigma })}
                  />
                )}

                {levelNumber === 40 && (
                  <ControlSlider
                    label="s"
                    valueText={params.sigma.toFixed(2)}
                    min={0.4}
                    max={5.0}
                    step={0.1}
                    value={params.sigma}
                    widthClass="w-32"
                    accentClass="accent-[#2D6A4F]"
                    onChange={(sigma) => onChangeParams({ ...params, sigma })}
                  />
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
