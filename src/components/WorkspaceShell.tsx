import { type ReactNode, useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronRight, Compass, Maximize2, Map as MapIcon, X } from 'lucide-react';
import { type LessonSpec, type TrackId } from '../content/schema.ts';
import { KatexBlock, MathProse } from './KatexBlock.tsx';

interface WorkspaceShellProps {
  readonly lesson: LessonSpec;
  readonly track: TrackId;
  readonly onSelectTrack: (track: TrackId) => void;
  readonly onNavigateAtlas: () => void;
  readonly isCompleted: boolean;
  readonly onLessonCompleted: () => void;
  readonly nextLabel?: string;
  readonly onNext?: () => void;
  readonly unboxWidget?: ReactNode;
  readonly children: ReactNode;
}

const TRACK_LABELS: Record<TrackId, string> = {
  1: 'Track I · Intuitive',
  2: 'Track II · Classical',
  3: 'Track III · Frontier',
};

export function WorkspaceShell({
  lesson,
  track,
  onSelectTrack,
  onNavigateAtlas,
  isCompleted,
  onLessonCompleted,
  nextLabel,
  onNext,
  unboxWidget,
  children,
}: WorkspaceShellProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submittedCorrect, setSubmittedCorrect] = useState<boolean>(isCompleted);
  const [unboxOpen, setUnboxOpen] = useState<boolean>(false);
  const [chamberModalOpen, setChamberModalOpen] = useState<boolean>(false);

  // Reset local quiz state when navigating between lessons
  useEffect(() => {
    setSelectedOptionId(null);
    setSubmittedCorrect(isCompleted);
    setUnboxOpen(false);
    setChamberModalOpen(false);
  }, [lesson.id, isCompleted]);

  const selectedOption = lesson.checkpoint.options.find((o) => o.id === selectedOptionId) ?? null;

  const handleSelectOption = (optionId: string) => {
    setSelectedOptionId(optionId);
    const opt = lesson.checkpoint.options.find((o) => o.id === optionId);
    if (opt?.isCorrect) {
      setSubmittedCorrect(true);
      onLessonCompleted();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#1A1917]">
      {/* Archival Masthead */}
      <header className="border-b border-[#D8D2C5] bg-[#EFECE3] px-5 py-3">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateAtlas}
              className="flex items-center gap-2 border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-1.5 text-xs font-medium text-[#1A1917] hover:border-[#B07D2B] rounded-[2px] transition-colors cursor-pointer"
            >
              <MapIcon className="h-3.5 w-3.5 text-[#1D4E89]" />
              Atlas
            </button>
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#B07D2B]" />
              <span className="font-folio-serif text-base font-semibold tracking-tight">
                The Prime Frequency
              </span>
            </div>
            <span className="text-[#D8D2C5]">|</span>
            <span className="font-folio-mono text-xs uppercase tracking-wider text-[#5E5A52]">
              {lesson.code} · {lesson.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Track Selector">
            {([1, 2, 3] as const).map((t) => {
              const active = track === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onSelectTrack(t)}
                  className={`px-2.5 py-1 text-xs font-medium border rounded-[2px] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                      : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#5E5A52] hover:text-[#1A1917]'
                  }`}
                >
                  {TRACK_LABELS[t]}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 3-Zone Workspace Body */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 p-5">
        {/* Zone 1: Left Pane — Narrative Hook + Exploration Prompt + Rigorous Theory */}
        <section className="lg:col-span-4 flex flex-col gap-4 border border-[#D8D2C5] bg-[#FCFBF7] p-5 rounded-[2px]">
          <div>
            <div className="font-folio-mono text-[11px] uppercase tracking-widest text-[#B07D2B]">
              {lesson.code} · {lesson.subtitle}
            </div>
            <h1 className="font-folio-serif mt-1 text-2xl font-bold tracking-tight text-[#1A1917]">
              {lesson.title}
            </h1>
          </div>

          {/* 1. Narrative Hook */}
          <p className="font-folio-serif text-[15px] leading-relaxed text-[#1A1917]">
            <MathProse text={lesson.narrativeHook} />
          </p>

          {/* 2. Interactive Exploration Prompt */}
          <div className="border-l-2 border-[#B07D2B] bg-[#EFECE3]/70 px-3.5 py-2.5">
            <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#B07D2B] mb-1">
              Interactive Exploration
            </div>
            <p className="text-sm leading-relaxed text-[#1A1917]">
              <MathProse text={lesson.explorationPrompt} />
            </p>
          </div>

          {/* 3. Rigorous Theory Block */}
          <div className="border-t border-[#D8D2C5] pt-4 space-y-3">
            <div className="flex items-center gap-1.5 font-folio-mono text-[11px] uppercase tracking-wider text-[#5E5A52]">
              <BookOpen className="h-3.5 w-3.5 text-[#1D4E89]" />
              {lesson.theory.heading}
            </div>
            {lesson.theory.paragraphs.map((p, idx) => (
              <p key={idx} className="text-sm leading-relaxed text-[#38352F]">
                <MathProse text={p} />
              </p>
            ))}
            {lesson.theory.equations.length > 0 && (
              <div className="space-y-2 border border-[#D8D2C5] bg-[#F7F4EC] px-3 py-2.5 rounded-[2px]">
                {lesson.theory.equations.map((eq, idx) => (
                  <KatexBlock key={idx} tex={eq} display />
                ))}
              </div>
            )}
          </div>

          {/* 5. Track-Aware Unbox Grad Proof & Track III Frontier Bridge */}
          {lesson.unbox && (
            <div className="mt-auto border-t border-[#D8D2C5] pt-4 space-y-3">
              {track === 1 ? (
                <div className="flex items-center justify-between gap-2 border border-dashed border-[#D8D2C5] bg-[#EFECE3]/60 px-3.5 py-2.5 rounded-[2px]">
                  <span className="font-folio-mono text-[11px] text-[#5E5A52]">
                    Graduate proof ({lesson.unbox.chamberCode}) available in Track II
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTrack(2)}
                    className="font-folio-mono text-[11px] font-medium text-[#1D4E89] hover:underline cursor-pointer shrink-0"
                  >
                    Switch to Track II
                  </button>
                </div>
              ) : (
                <div className="border border-[#D8D2C5] bg-[#EAE4D5] rounded-[2px]">
                  <button
                    type="button"
                    onClick={() => setUnboxOpen((o) => !o)}
                    aria-expanded={unboxOpen}
                    className="w-full flex items-center justify-between px-4 py-3 text-left cursor-pointer hover:bg-[#E2DBCA] transition-colors"
                  >
                    <div>
                      <div className="font-folio-mono text-[10px] uppercase tracking-widest text-[#B07D2B]">
                        Unbox Grad Proof · {lesson.unbox.chamberCode}
                      </div>
                      <div className="font-folio-serif text-sm font-semibold text-[#1A1917]">
                        {lesson.unbox.title}
                      </div>
                    </div>
                    {unboxOpen ? (
                      <ChevronDown className="h-4 w-4 text-[#5E5A52]" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-[#5E5A52]" />
                    )}
                  </button>
                  {unboxOpen && (
                    <div className="border-t border-[#D8D2C5] border-l-2 border-l-[#B07D2B] bg-[#F7F4EC] p-4 space-y-2.5">
                      <p className="text-xs leading-relaxed text-[#38352F]">
                        <MathProse text={lesson.unbox.summary} />
                      </p>
                      <div className="border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-2 rounded-[2px]">
                        <KatexBlock tex={lesson.unbox.tex} display />
                      </div>
                      {unboxWidget && (
                        <button
                          type="button"
                          onClick={() => setChamberModalOpen(true)}
                          className="w-full inline-flex items-center justify-center gap-1.5 border border-[#B07D2B] bg-[#EAE4D5] px-3 py-2 text-xs font-medium text-[#1A1917] hover:bg-[#E0D8C3] rounded-[2px] cursor-pointer"
                        >
                          <Maximize2 className="h-3.5 w-3.5 text-[#B07D2B]" />
                          Open Interactive Chamber
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {track === 3 && lesson.frontierBridge && (
                <div className="border-l-2 border-[#1D4E89] bg-[#EFECE3]/80 px-3.5 py-2.5">
                  <div className="font-folio-mono text-[10px] uppercase tracking-widest text-[#1D4E89] mb-1">
                    Frontier Bridge · Track III
                  </div>
                  <p className="text-xs leading-relaxed text-[#38352F]">
                    <MathProse text={lesson.frontierBridge} />
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Zone 2 & Zone 3 Column */}
        <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
          {/* Zone 2: Center Pane — Interactive Mathematical Widget */}
          <section className="border border-[#D8D2C5] bg-[#FCFBF7] p-5 rounded-[2px]">
            {children}
          </section>

          {/* Zone 3: Full-Width Interactive Checkpoint */}
          <section className="border border-[#D8D2C5] bg-[#FCFBF7] p-5 rounded-[2px] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-folio-mono text-[11px] uppercase tracking-widest text-[#1D4E89]">
                  Checkpoint Verification
                </span>
                {submittedCorrect && (
                  <span className="inline-flex items-center gap-1 font-folio-mono text-xs text-[#2D6A4F]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified
                  </span>
                )}
              </div>

              <p className="font-folio-serif text-[15px] font-medium text-[#1A1917]">
                <MathProse text={lesson.checkpoint.prompt} />
              </p>

              <div className="grid grid-cols-1 gap-2">
                {lesson.checkpoint.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  let borderCls = 'border-[#D8D2C5] bg-[#F7F4EC] hover:border-[#1D4E89]';
                  if (isSelected && opt.isCorrect) {
                    borderCls = 'border-[#2D6A4F] bg-[#2D6A4F]/10';
                  } else if (isSelected && !opt.isCorrect) {
                    borderCls = 'border-[#C0392B] bg-[#C0392B]/10';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(opt.id)}
                      className={`text-left px-3.5 py-2.5 border text-sm rounded-[2px] transition-colors cursor-pointer ${borderCls}`}
                    >
                      <span className="font-folio-mono mr-2 text-xs text-[#5E5A52]">
                        [{opt.id.toUpperCase()}]
                      </span>
                      <MathProse text={opt.label} />
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <div
                  className={`border-l-2 px-3.5 py-2.5 text-sm leading-relaxed ${
                    selectedOption.isCorrect
                      ? 'border-[#2D6A4F] bg-[#2D6A4F]/8 text-[#1A1917]'
                      : 'border-[#C0392B] bg-[#C0392B]/8 text-[#1A1917]'
                  }`}
                >
                  <MathProse text={selectedOption.feedback} />
                </div>
              )}

              {submittedCorrect && onNext && (
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex items-center gap-1.5 bg-[#1D4E89] px-4 py-2 text-xs font-medium text-[#FCFBF7] hover:bg-[#163C6A] rounded-[2px] cursor-pointer"
                  >
                    {nextLabel ?? 'Continue'}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
          </section>
        </div>
      </main>

      {/* Interactive Unbox Chamber Modal */}
      {chamberModalOpen && lesson.unbox && unboxWidget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Interactive Chamber ${lesson.unbox.chamberCode}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1917]/55 p-4"
        >
          <div className="w-full max-w-4xl border border-[#D8D2C5] bg-[#F7F4EC] rounded-[2px] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#D8D2C5] bg-[#EAE4D5] px-5 py-3">
              <div>
                <div className="font-folio-mono text-[11px] uppercase tracking-widest text-[#B07D2B]">
                  Unbox Grad Proof · Chamber {lesson.unbox.chamberCode}
                </div>
                <h2 className="font-folio-serif text-lg font-bold text-[#1A1917]">
                  {lesson.unbox.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setChamberModalOpen(false)}
                aria-label="Close chamber"
                className="inline-flex items-center gap-1 border border-[#D8D2C5] bg-[#FCFBF7] px-2.5 py-1 text-xs text-[#5E5A52] hover:text-[#1A1917] rounded-[2px] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Close
              </button>
            </div>
            <div className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border border-[#D8D2C5] bg-[#FCFBF7] p-4 rounded-[2px]">
                <p className="md:col-span-7 text-xs leading-relaxed text-[#38352F]">
                  <MathProse text={lesson.unbox.summary} />
                </p>
                <div className="md:col-span-5 border-l border-[#D8D2C5] pl-3">
                  <KatexBlock tex={lesson.unbox.tex} display />
                </div>
              </div>
              <div className="border border-[#D8D2C5] bg-[#FCFBF7] p-4 rounded-[2px]">
                {unboxWidget}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
