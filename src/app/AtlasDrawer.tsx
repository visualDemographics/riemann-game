import { Lock, Play, X } from 'lucide-react';
import type { ChapterNumber } from '../components/ChapterCoverPage.tsx';
import { LEVEL_CATALOG } from '../scene/levelCatalog.ts';

interface AtlasDrawerProps {
  readonly open: boolean;
  readonly currentLevel: number;
  readonly onSelectLevel: (levelNum: number) => void;
  readonly onSelectChapter?: (chapter: ChapterNumber) => void;
  readonly onOpenDeepDive?: () => void;
  readonly onClose: () => void;
}

export function AtlasDrawer({
  open,
  currentLevel,
  onSelectLevel,
  onSelectChapter,
  onOpenDeepDive,
  onClose,
}: AtlasDrawerProps) {
  if (!open) return null;

  const overture = LEVEL_CATALOG.filter((l) => l.world === 0);
  const worlds = Array.from({ length: 10 }, (_, i) => {
    const worldNum = i + 1;
    const levels = LEVEL_CATALOG.filter((l) => l.world === worldNum);
    return {
      worldNum,
      worldTitle: levels[0]?.worldTitle ?? `World ${worldNum}`,
      levels,
    };
  });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1917]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="100-Level Curriculum Atlas"
    >
      <div className="flex h-full w-full max-w-4xl flex-col border-l border-[#D8D2C5] bg-[#F7F4EC] text-[#1A1917] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D8D2C5] bg-[#EFECE3] px-6 py-4">
          <div>
            <div className="font-folio-mono text-[11px] uppercase tracking-widest text-[#B07D2B]">
              10 Worlds × 10 Micro-Levels
            </div>
            <h2 className="font-folio-serif text-xl font-bold text-[#1A1917]">
              The Prime Frequency — 100-Level Atlas
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-1.5 font-folio-mono text-xs text-[#1A1917] hover:border-[#B07D2B]"
          >
            <X className="h-4 w-4" />
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {overture.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="font-folio-mono text-xs font-semibold uppercase tracking-wider text-[#B07D2B]">
                Overture · Conformal Map &amp; Analytic Continuation
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {overture.map((lvl) => {
                  const isCurrent = lvl.number === currentLevel;
                  return (
                    <button
                      key={lvl.number}
                      type="button"
                      onClick={() => {
                        onSelectLevel(lvl.number);
                        onClose();
                      }}
                      className={`flex flex-col justify-between rounded-[2px] border p-3 text-left transition cursor-pointer ${
                        isCurrent
                          ? 'border-[#1D4E89] bg-[#FCFBF7] ring-1 ring-[#1D4E89]'
                          : 'border-[#B07D2B]/60 bg-[#FCFBF7] hover:border-[#1D4E89]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 font-folio-mono text-[10px]">
                        <span className="text-[#B07D2B]">L00 · OVERTURE · {lvl.engine}</span>
                        <Play className="h-3 w-3 text-[#1D4E89]" />
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#1A1917]">{lvl.title}</div>
                      <div className="mt-0.5 text-xs text-[#5E5A52]">{lvl.subtitle}</div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {worlds.map((w) => (
            <section key={w.worldNum} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-folio-mono text-xs font-semibold uppercase tracking-wider text-[#1D4E89]">
                  World {w.worldNum} · {w.worldTitle}
                </h3>
                {(w.worldNum === 1 || w.worldNum === 2 || w.worldNum === 3 || w.worldNum === 4) && onSelectChapter && (
                  <div className="flex items-center gap-2">
                    {w.worldNum === 3 && onOpenDeepDive && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenDeepDive();
                          onClose();
                        }}
                        className="cursor-pointer rounded-[2px] border border-[#B07D2B] bg-[#FCFBF7] px-2.5 py-0.5 font-folio-mono text-[11px] font-semibold text-[#B07D2B] transition hover:bg-[#B07D2B] hover:text-[#FCFBF7]"
                      >
                        Deep Dive: 4D z² →
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChapter(w.worldNum as ChapterNumber);
                        onClose();
                      }}
                      className="cursor-pointer rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-2.5 py-0.5 font-folio-mono text-[11px] text-[#B07D2B] transition hover:border-[#B07D2B]"
                    >
                      Chapter {w.worldNum} Cover →
                    </button>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {w.levels.map((lvl) => {
                  const isCurrent = lvl.number === currentLevel;
                  return (
                    <button
                      key={lvl.number}
                      type="button"
                      disabled={!lvl.playable}
                      onClick={() => {
                        onSelectLevel(lvl.number);
                        onClose();
                      }}
                      className={`flex flex-col justify-between rounded-[2px] border p-2.5 text-left transition ${
                        isCurrent
                          ? 'border-[#1D4E89] bg-[#FCFBF7] ring-1 ring-[#1D4E89]'
                          : lvl.playable
                            ? 'cursor-pointer border-[#D8D2C5] bg-[#FCFBF7] hover:border-[#B07D2B]'
                            : 'cursor-not-allowed border-[#D8D2C5]/70 bg-[#EFECE3]/60 opacity-65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 font-folio-mono text-[10px]">
                        <span className={lvl.playable ? 'text-[#B07D2B]' : 'text-[#5E5A52]'}>
                          L{String(lvl.number).padStart(2, '0')} · {lvl.engine}
                        </span>
                        {lvl.playable ? (
                          <Play className="h-3 w-3 text-[#1D4E89]" />
                        ) : (
                          <Lock className="h-3 w-3 text-[#5E5A52]" />
                        )}
                      </div>
                      <div className="mt-1.5 text-xs font-medium leading-snug text-[#1A1917]">
                        {lvl.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
