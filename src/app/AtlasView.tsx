import { CheckCircle2, Compass, Lock, Play, RotateCcw, Sparkles } from 'lucide-react';
import { ATLAS_ACTS, PROLOGUE_LESSONS } from '../content/prologue.ts';
import { type PrologueLessonId, type TrackId } from '../content/schema.ts';
import { KatexBlock } from '../components/KatexBlock.tsx';
import { useProgress } from './store.tsx';
import { type Route } from './types.ts';

interface AtlasViewProps {
  readonly onNavigate: (route: Route) => void;
}

const TRACK_INFO: ReadonlyArray<{
  readonly id: TrackId;
  readonly name: string;
  readonly scope: string;
}> = [
  { id: 1, name: 'Track I · Intuitive Core', scope: 'Prologue + Acts I–V' },
  { id: 2, name: 'Track II · Classical Rigor', scope: 'Track I + Unbox I-G–IV-G + Act VI' },
  { id: 3, name: 'Track III · Modern Frontier', scope: 'Track II + Acts VII–IX' },
];

const PROLOGUE_IDS: readonly PrologueLessonId[] = ['0.1', '0.2', '0.3', '0.4'];

export function AtlasView({ onNavigate }: AtlasViewProps) {
  const { state, isAct1Unlocked, setTrack, resetProgress } = useProgress();

  const visibleActs = ATLAS_ACTS.filter((a) => a.track <= state.track);

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#1A1917]">
      {/* Archival Masthead */}
      <header className="border-b border-[#D8D2C5] bg-[#EFECE3] px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-[#D8D2C5] bg-[#FCFBF7] rounded-[2px]">
              <Compass className="h-5 w-5 text-[#B07D2B]" />
            </div>
            <div>
              <h1 className="font-folio-serif text-xl font-bold tracking-tight text-[#1A1917]">
                The Prime Frequency
              </h1>
              <p className="text-xs text-[#5E5A52]">
                An Interactive Mystery of the Complex Plane · Curriculum Atlas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-1 rounded-[2px] text-xs">
              <KatexBlock tex="\zeta(s) = \sum_{n=1}^{\infty} n^{-s}" />
            </div>
            <button
              type="button"
              onClick={resetProgress}
              title="Reset local progress"
              className="inline-flex items-center gap-1.5 border border-[#D8D2C5] bg-[#FCFBF7] px-2.5 py-1.5 text-xs text-[#5E5A52] hover:text-[#C0392B] hover:border-[#C0392B] rounded-[2px] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-7 space-y-8">
        {/* Track Selector */}
        <section className="space-y-3">
          <div className="font-folio-mono text-[11px] uppercase tracking-widest text-[#B07D2B]">
            1 · Select Pedagogical Track
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {TRACK_INFO.map((t) => {
              const active = state.track === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTrack(t.id)}
                  className={`text-left border p-4 rounded-[2px] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1D4E89] bg-[#FCFBF7] ring-1 ring-[#1D4E89]'
                      : 'border-[#D8D2C5] bg-[#EFECE3]/60 hover:bg-[#FCFBF7]'
                  }`}
                >
                  <div className="font-folio-serif text-base font-semibold text-[#1A1917]">
                    {t.name}
                  </div>
                  <div className="font-folio-mono mt-1 text-xs text-[#5E5A52]">{t.scope}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Prologue Mini-Levels & End-of-Prologue Capstone Quiz */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-folio-mono text-[11px] uppercase tracking-widest text-[#B07D2B]">
              2 · Module 0 — Prologue &amp; Capstone Quiz
            </div>
            {isAct1Unlocked ? (
              <span className="inline-flex items-center gap-1.5 font-folio-mono text-xs text-[#2D6A4F]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Act I Unlocked
              </span>
            ) : (
              <span className="font-folio-mono text-xs text-[#5E5A52]">
                Explore 0.1–0.4 or pass the 4-question Capstone Quiz to unlock Act I
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 4 Mini-Levels First */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PROLOGUE_IDS.map((id) => {
                const lesson = PROLOGUE_LESSONS[id];
                const done = state.completedLessons.includes(id);
                const needsRemediation =
                  state.flightCheckTaken && state.flightCheckMissed.includes(id) && !done;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onNavigate({ kind: 'prologue', lessonId: id })}
                    className={`text-left border p-4 rounded-[2px] transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                      needsRemediation
                        ? 'border-[#C0392B] bg-[#FCFBF7]'
                        : 'border-[#D8D2C5] bg-[#FCFBF7] hover:border-[#1D4E89]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-folio-mono text-[11px] uppercase tracking-wider text-[#B07D2B]">
                        {lesson.code}
                      </span>
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-[#2D6A4F]" />
                      ) : needsRemediation ? (
                        <span className="font-folio-mono text-[10px] uppercase text-[#C0392B]">
                          Review
                        </span>
                      ) : (
                        <Play className="h-3.5 w-3.5 text-[#5E5A52]" />
                      )}
                    </div>
                    <div>
                      <div className="font-folio-serif text-base font-semibold text-[#1A1917]">
                        {lesson.title}
                      </div>
                      <div className="text-xs text-[#5E5A52]">{lesson.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* End-of-Prologue Capstone Quiz Card */}
            <div className="lg:col-span-4 border border-[#D8D2C5] border-l-4 border-l-[#1D4E89] bg-[#FCFBF7] p-5 rounded-[2px] flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="font-folio-mono text-[11px] uppercase tracking-wider text-[#1D4E89]">
                  End-of-Prologue Synthesis
                </div>
                <h2 className="font-folio-serif text-lg font-bold">Prologue Capstone Quiz</h2>
                <p className="text-xs leading-relaxed text-[#5E5A52]">
                  4 visual synthesis questions covering 0.1–0.4. Score 4/4 to unlock Act I, or
                  review any missed topic.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'prologue-quiz' })}
                className="inline-flex items-center justify-center gap-2 bg-[#1D4E89] px-4 py-2 text-xs font-medium text-[#FCFBF7] hover:bg-[#163C6A] rounded-[2px] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {state.flightCheckTaken ? 'Retake Prologue Quiz' : 'Start Prologue Quiz'}
              </button>
            </div>
          </div>
        </section>

        {/* Curriculum Skill Tree (Acts I-IX) */}
        <section className="space-y-3">
          <div className="font-folio-mono text-[11px] uppercase tracking-widest text-[#B07D2B]">
            3 · Curriculum Skill Tree ({visibleActs.length} Acts in Track {state.track})
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleActs.map((item) => {
              const unlocked = item.act === 1 ? isAct1Unlocked : isAct1Unlocked;
              const completed = state.completedActs.includes(item.act);
              const showUnbox = Boolean(item.unboxChamber && state.track >= 2);
              return (
                <div
                  key={item.act}
                  className={`border p-4 rounded-[2px] flex flex-col justify-between gap-3 ${
                    unlocked
                      ? 'border-[#D8D2C5] bg-[#FCFBF7]'
                      : 'border-[#D8D2C5] bg-[#EFECE3]/70 opacity-80'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-folio-mono text-[11px] uppercase tracking-wider text-[#1D4E89]">
                        {item.roman} · Track {item.track}
                      </span>
                      {completed ? (
                        <span className="inline-flex items-center gap-1 font-folio-mono text-[10px] uppercase text-[#2D6A4F]">
                          <CheckCircle2 className="h-3 w-3" />
                          Completed
                        </span>
                      ) : unlocked ? (
                        <span className="font-folio-mono text-[10px] uppercase text-[#2D6A4F]">
                          Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-folio-mono text-[10px] uppercase text-[#5E5A52]">
                          <Lock className="h-3 w-3" />
                          Locked
                        </span>
                      )}
                    </div>
                    <h3 className="font-folio-serif text-base font-bold text-[#1A1917]">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#5E5A52]">{item.subtitle}</p>
                  </div>

                  {showUnbox && item.unboxChamber && (
                    <div className="border-l-2 border-[#B07D2B] bg-[#EAE4D5]/70 px-2.5 py-1.5 text-[11px] text-[#38352F]">
                      <span className="font-folio-mono text-[#B07D2B] mr-1">
                        {item.unboxChamber.code}:
                      </span>
                      {item.unboxChamber.title}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onNavigate({ kind: 'act', act: item.act })}
                    className={`w-full py-1.5 text-xs font-medium border rounded-[2px] ${
                      unlocked
                        ? 'border-[#1D4E89] text-[#1D4E89] hover:bg-[#1D4E89] hover:text-[#FCFBF7] cursor-pointer transition-colors'
                        : 'border-[#D8D2C5] text-[#5E5A52] cursor-not-allowed'
                    }`}
                  >
                    {unlocked ? `Open ${item.roman}` : 'Complete Prologue Quiz to Unlock'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
