import { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Map as MapIcon, XCircle } from 'lucide-react';
import { PROLOGUE_LESSONS, PROLOGUE_QUIZ_QUESTIONS } from '../content/prologue.ts';
import { type PrologueLessonId } from '../content/schema.ts';
import { MathProse } from '../components/KatexBlock.tsx';
import { PrologueQuizVisual } from '../components/PrologueQuizVisual.tsx';
import { useProgress } from './store.tsx';
import { type Route } from './types.ts';

interface PrologueQuizViewProps {
  readonly onNavigate: (route: Route) => void;
}

export function PrologueQuizView({ onNavigate }: PrologueQuizViewProps) {
  const { recordFlightCheck } = useProgress();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedMissed, setSubmittedMissed] = useState<PrologueLessonId[] | null>(null);

  const allAnswered = PROLOGUE_QUIZ_QUESTIONS.every((q) => Boolean(answers[q.id]));

  const handleSubmit = () => {
    if (!allAnswered) return;
    const missed: PrologueLessonId[] = [];
    for (const q of PROLOGUE_QUIZ_QUESTIONS) {
      const chosenId = answers[q.id];
      const chosen = q.options.find((o) => o.id === chosenId);
      if (!chosen?.isCorrect) {
        missed.push(q.targetLesson);
      }
    }
    recordFlightCheck(missed);
    setSubmittedMissed(missed);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#1A1917]">
      <header className="border-b border-[#D8D2C5] bg-[#EFECE3] px-6 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'atlas' })}
            className="inline-flex items-center gap-2 border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-1.5 text-xs font-medium hover:border-[#B07D2B] rounded-[2px] cursor-pointer"
          >
            <MapIcon className="h-3.5 w-3.5 text-[#1D4E89]" />
            Back to Atlas
          </button>
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#B07D2B]" />
            <span className="font-folio-serif text-sm font-semibold">
              Module 0 · End-of-Prologue Capstone Quiz
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-7 space-y-6">
        <div className="border border-[#D8D2C5] bg-[#FCFBF7] p-5 rounded-[2px] space-y-2">
          <div className="font-folio-mono text-[11px] uppercase tracking-widest text-[#B07D2B]">
            Module 0 Synthesis Gate
          </div>
          <h1 className="font-folio-serif text-2xl font-bold">
            Prologue Capstone Quiz
          </h1>
          <p className="text-sm text-[#5E5A52]">
            Connect the four visual tools from Prologue 0.1–0.4. Scoring 4/4 unlocks Act I
            immediately; any missed concept links directly back to its mini-level for review.
          </p>
        </div>

        <div className="space-y-5">
          {PROLOGUE_QUIZ_QUESTIONS.map((q, idx) => {
            const chosenId = answers[q.id];
            const chosenOpt = q.options.find((o) => o.id === chosenId);
            return (
              <section
                key={q.id}
                className="border border-[#D8D2C5] bg-[#FCFBF7] p-5 rounded-[2px] grid grid-cols-1 md:grid-cols-12 gap-5 items-start"
              >
                <div className="md:col-span-5">
                  <PrologueQuizVisual kind={q.visualKind} />
                </div>

                <div className="md:col-span-7 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-folio-mono text-[11px] uppercase tracking-wider text-[#1D4E89]">
                      Question {idx + 1} · {q.topic} ({q.targetLesson})
                    </span>
                    {submittedMissed !== null &&
                      (chosenOpt?.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 text-[#2D6A4F]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[#C0392B]" />
                      ))}
                  </div>

                  <p className="font-folio-serif text-[15px] font-medium text-[#1A1917]">
                    <MathProse text={q.prompt} />
                  </p>

                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt) => {
                      const selected = chosenId === opt.id;
                      let cls = 'border-[#D8D2C5] bg-[#F7F4EC] hover:border-[#1D4E89]';
                      if (submittedMissed !== null && selected) {
                        cls = opt.isCorrect
                          ? 'border-[#2D6A4F] bg-[#2D6A4F]/10'
                          : 'border-[#C0392B] bg-[#C0392B]/10';
                      } else if (selected) {
                        cls = 'border-[#1D4E89] bg-[#1D4E89]/10';
                      }
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                          }
                          className={`text-left px-3.5 py-2.5 border text-sm rounded-[2px] cursor-pointer transition-colors ${cls}`}
                        >
                          <span className="font-folio-mono mr-2 text-xs text-[#5E5A52]">
                            [{opt.id.toUpperCase()}]
                          </span>
                          <MathProse text={opt.label} />
                        </button>
                      );
                    })}
                  </div>

                  {submittedMissed !== null && chosenOpt && (
                    <div
                      className={`border-l-2 px-3 py-2 text-xs leading-relaxed ${
                        chosenOpt.isCorrect
                          ? 'border-[#2D6A4F] bg-[#2D6A4F]/8'
                          : 'border-[#C0392B] bg-[#C0392B]/8'
                      }`}
                    >
                      <MathProse text={chosenOpt.feedback} />
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Submit / Results Bar */}
        <div className="border border-[#D8D2C5] bg-[#EFECE3] p-5 rounded-[2px] flex flex-wrap items-center justify-between gap-4">
          {submittedMissed === null ? (
            <>
              <span className="text-xs text-[#5E5A52]">
                {Object.keys(answers).length} / 4 answered
              </span>
              <button
                type="button"
                disabled={!allAnswered}
                onClick={handleSubmit}
                className={`px-5 py-2 text-xs font-medium rounded-[2px] ${
                  allAnswered
                    ? 'bg-[#1D4E89] text-[#FCFBF7] hover:bg-[#163C6A] cursor-pointer'
                    : 'bg-[#D8D2C5] text-[#5E5A52] cursor-not-allowed'
                }`}
              >
                Submit Prologue Quiz
              </button>
            </>
          ) : submittedMissed.length === 0 ? (
            <>
              <div className="space-y-1">
                <div className="font-folio-serif text-base font-bold text-[#2D6A4F]">
                  4/4 Mastered — Act I Unlocked
                </div>
                <p className="text-xs text-[#5E5A52]">
                  All Prologue foundations verified. You are cleared to enter Act I.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'act', act: 1 })}
                className="inline-flex items-center gap-1.5 bg-[#2D6A4F] px-4 py-2 text-xs font-medium text-[#FCFBF7] hover:bg-[#23543E] rounded-[2px] cursor-pointer"
              >
                Enter Act I
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <div className="font-folio-serif text-base font-bold text-[#C0392B]">
                  {4 - submittedMissed.length}/4 Passed · Targeted Review Queued
                </div>
                <p className="text-xs text-[#5E5A52]">
                  Review: {submittedMissed.map((id) => `${id} (${PROLOGUE_LESSONS[id].title})`).join(', ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigate({ kind: 'prologue', lessonId: submittedMissed[0] })
                }
                className="inline-flex items-center gap-1.5 bg-[#1D4E89] px-4 py-2 text-xs font-medium text-[#FCFBF7] hover:bg-[#163C6A] rounded-[2px] cursor-pointer"
              >
                Review {PROLOGUE_LESSONS[submittedMissed[0]].code}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
