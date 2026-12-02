import type { ParsedSceneSpec } from '../scene/types.ts';
import { KatexBlock, MathProse } from './KatexBlock.tsx';

interface NarrationPaneProps {
  readonly spec: ParsedSceneSpec;
  readonly stepIndex: number;
}

function formulaAccentClass(label: string, isFinalStep: boolean): string {
  const lower = label.toLowerCase();
  if (
    lower.includes('wall') ||
    lower.includes('pole') ||
    lower.includes('diverg') ||
    lower.includes('explos') ||
    lower.includes('cliff') ||
    lower.includes('break')
  ) {
    return 'border-l-[#C0392B]';
  }
  if (
    isFinalStep ||
    lower.includes('continu') ||
    lower.includes('bridge') ||
    lower.includes('functional') ||
    lower.includes('sneak') ||
    lower.includes('rescue')
  ) {
    return 'border-l-[#B07D2B]';
  }
  return 'border-l-[#1D4E89]';
}

export function NarrationPane({ spec, stepIndex }: NarrationPaneProps) {
  const totalSteps = spec.cues.length;
  const cue = spec.cues[stepIndex] ?? spec.cues[0];
  const narration = spec.narrations[stepIndex] ?? spec.narrations[0];
  const isFinalStep = stepIndex === totalSteps - 1;

  if (!narration || !cue) return null;

  const paragraphs = narration.narrative
    .split(/\s*\/\/\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <aside
      className="narration-pane flex flex-col gap-4 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] p-5 shadow-sm xl:p-6 lg:min-h-[680px]"
      aria-label="Step Narration and Formulas"
    >
      {/* Beat Eyebrow */}
      <div className="font-folio-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B07D2B]">
        BEAT {String(stepIndex + 1).padStart(2, '0')} OF {String(totalSteps).padStart(2, '0')} ·{' '}
        {cue.label}
      </div>

      {/* Mechanism Title */}
      <h1 className="font-folio-serif text-xl font-bold leading-snug text-[#1A1917] xl:text-[23px]">
        <MathProse text={narration.title} />
      </h1>

      {/* Quantitative KaTeX Chips */}
      {narration.chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {narration.chips.map((chip, i) => (
            <span
              key={i}
              className="inline-flex items-center rounded-[2px] border border-[#D8D2C5] bg-[#F7F4EC] px-2.5 py-1 font-folio-mono text-xs text-[#B07D2B]"
            >
              <MathProse text={chip} />
            </span>
          ))}
        </div>
      )}

      {/* Narrative Prose */}
      <div className="flex flex-col gap-3">
        {paragraphs.map((para, idx) => (
          <p key={idx} className="text-[14.5px] leading-[1.65] text-[#36332E]">
            <MathProse text={para} />
          </p>
        ))}
      </div>

      {/* Display KaTeX Formula Card */}
      {narration.formula && (
        <div
          className={`rounded-[2px] border border-[#D8D2C5] border-l-[3px] bg-[#EFECE3] px-4 py-3.5 ${formulaAccentClass(
            narration.formula.label,
            isFinalStep,
          )}`}
        >
          <div className="mb-1.5 font-folio-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#5E5A52]">
            {narration.formula.label}
          </div>
          <KatexBlock tex={narration.formula.tex} display className="text-[15px]" />
        </div>
      )}

      {/* Optional Formula Anatomy Breakdown */}
      {narration.anatomy && narration.anatomy.length > 0 && (
        <div className="flex flex-col gap-2.5 rounded-[2px] border border-[#D8D2C5] bg-[#F7F4EC] p-3.5">
          <div className="font-folio-mono text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#1D4E89]">
            FORMULA ANATOMY
          </div>
          <div className="flex flex-col gap-2">
            {narration.anatomy.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-[105px_1fr] items-baseline gap-2.5 text-[13px] leading-snug text-[#5E5A52]"
              >
                <span className="font-semibold text-[#1A1917]">
                  <MathProse text={item.factor} />
                </span>
                <span>
                  <MathProse text={item.role} />
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Segue / Bridge Note */}
      {narration.segue && (
        <div
          className={
            isFinalStep
              ? 'segue-box mt-auto rounded-[2px] border border-[#D8D2C5] border-l-[3px] border-l-[#B07D2B] bg-[#F7F4EC] px-3.5 py-3'
              : 'segue-box mt-auto border-t border-[#D8D2C5] pt-3'
          }
        >
          {isFinalStep && (
            <div className="mb-1 font-folio-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#B07D2B]">
              SEGUE · NEXT IN THE JOURNEY
            </div>
          )}
          <p className="text-[13px] leading-[1.58] text-[#5E5A52]">
            <MathProse text={narration.segue} />
          </p>
        </div>
      )}
    </aside>
  );
}
