import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Compass, Layers, Maximize2, PanelLeftClose, PanelLeftOpen, ScanSearch } from 'lucide-react';
import { AtlasDrawer } from './app/AtlasDrawer.tsx';
import { ChapterCoverPage, type ChapterNumber } from './components/ChapterCoverPage.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { NarrationPane } from './components/NarrationPane.tsx';
import { StageLightbox } from './components/StageLightbox.tsx';
import { StoryRibbon } from './components/StoryRibbon.tsx';
import type { EngineParams } from './engines/types.ts';
import { getCatalogEntry } from './scene/levelCatalog.ts';
import { getLevelSpec } from './scene/levelRegistry.ts';

const PhasorArmEngine = lazy(() =>
  import('./engines/E1/PhasorArmEngine.tsx').then((m) => ({ default: m.PhasorArmEngine })),
);
const SeriesBlockEngine = lazy(() =>
  import('./engines/E2/SeriesBlockEngine.tsx').then((m) => ({ default: m.SeriesBlockEngine })),
);
const ConformalGridEngine = lazy(() =>
  import('./engines/E3/ConformalGridEngine.tsx').then((m) => ({ default: m.ConformalGridEngine })),
);

type AppRoute =
  | { readonly kind: 'landing' }
  | { readonly kind: 'chapter'; readonly chapter: ChapterNumber }
  | { readonly kind: 'level'; readonly level: number };

function parseRouteFromHash(): AppRoute {
  const hash = window.location.hash;
  if (!hash || hash === '#' || hash === '#/' || hash === '#/landing' || hash === '#/level/000') {
    return { kind: 'landing' };
  }
  const chMatch = hash.match(/^#\/chapter\/([123])$/);
  if (chMatch) {
    return { kind: 'chapter', chapter: Number(chMatch[1]) as ChapterNumber };
  }
  const match = hash.match(/^#\/level\/(\d+)$/);
  if (match) {
    const num = Number(match[1]);
    const entry = getCatalogEntry(num);
    if (entry?.playable) return { kind: 'level', level: num };
  }
  return { kind: 'landing' };
}

function defaultParamsForLevel(levelNum: number): EngineParams {
  if (levelNum === 0) return { k: 1, sigma: 1.5, t: 2.5, n: 3, contMin: -0.4, thetaDeg: 45, r: 0.8, p: 2.0 };
  if (levelNum === 3) return { k: 1.4, sigma: 1.1, t: 0, n: 2, contMin: -0.4, thetaDeg: 45, r: 1.0, p: 2.0 };
  if (levelNum === 4 || levelNum === 5 || levelNum === 6 || levelNum === 7)
    return { k: 1, sigma: 1, t: 0, n: 2, contMin: -0.4, thetaDeg: 60, r: 1.1, p: 2.0 };
  if (levelNum === 8) return { k: 1, sigma: 0.35, t: 6.0, n: 2, contMin: -0.4, thetaDeg: 45, r: 1.0, p: 2.0 };
  if (levelNum === 9) return { k: 1, sigma: 0.2, t: 5.0, n: 2, contMin: -0.4, thetaDeg: 45, r: 1.0, p: 2.0 };
  if (levelNum === 10) return { k: 1, sigma: 0.5, t: 8.0, n: 3, contMin: -0.4, thetaDeg: 45, r: 0.8, p: 2.0 };
  if (levelNum === 11) return { k: 1, sigma: 1.5, t: 6.0, n: 6, contMin: -0.4, thetaDeg: 45, r: 0.5, p: 2.0 };
  if (levelNum === 12) return { k: 1, sigma: 1.5, t: 6.0, n: 6, contMin: -0.4, thetaDeg: 45, r: 0.55, p: 2.0 };
  if (levelNum === 13) return { k: 1, sigma: 1.5, t: 6.0, n: 6, contMin: -0.4, thetaDeg: 45, r: 0.9, p: 2.0 };
  if (levelNum === 14) return { k: 1, sigma: 1.5, t: 6.0, n: 4, contMin: -0.4, thetaDeg: 45, r: 0.5, p: 1.0 };
  if (levelNum === 15) return { k: 1, sigma: 1.5, t: 6.0, n: 6, contMin: -0.4, thetaDeg: 45, r: 0.5, p: 2.0 };
  if (levelNum === 16) return { k: 1, sigma: 1.5, t: 6.0, n: 14, contMin: -0.4, thetaDeg: 45, r: 0.5, p: 1.0 };
  if (levelNum === 17) return { k: 1, sigma: 1.32, t: 3.4, n: 3, contMin: -0.4, thetaDeg: 45, r: 0.5, p: 2.0 };
  if (levelNum === 18) return { k: 1, sigma: 1.35, t: 3.6, n: 3, contMin: -0.4, thetaDeg: 45, r: 0.5, p: 2.0 };
  if (levelNum === 19) return { k: 1, sigma: 0.92, t: 3.6, n: 3, contMin: -0.4, thetaDeg: 45, r: 0.5, p: 2.0 };
  if (levelNum === 20) return { k: 1, sigma: 0.5, t: 14.1347, n: 3, contMin: -0.4, thetaDeg: 45, r: 0.5, p: 2.0 };
  if (levelNum === 21) return { k: 0.4, sigma: 1.0, t: 0.5, n: 3, contMin: -0.4, thetaDeg: 45, r: 1.0, p: 0.45 };
  if (levelNum === 22) return { k: 1, sigma: 1.0, t: 0.5, n: 3, contMin: -0.4, thetaDeg: 18, r: 1.0, p: 1.0 };
  if (levelNum === 23) return { k: 1, sigma: 1.1, t: 0.6, n: 3, contMin: -0.4, thetaDeg: 45, r: 1.0, p: 1.0 };
  if (levelNum === 24) return { k: 1, sigma: 1.0, t: 0.5, n: 3, contMin: -0.4, thetaDeg: 35, r: 1.1, p: 1.0 };
  if (levelNum === 25) return { k: 1, sigma: 1.0, t: 0.5, n: 3, contMin: -0.4, thetaDeg: 90, r: 0.0, p: 1.0 };
  if (levelNum === 26) return { k: 1, sigma: 0.35, t: 0.2, n: 3, contMin: -0.4, thetaDeg: 45, r: 0.55, p: 1.0 };
  if (levelNum === 27) return { k: 0.8, sigma: 0.3, t: 0.2, n: 3, contMin: -0.4, thetaDeg: 30, r: 0.7, p: 1.0 };
  if (levelNum === 28) return { k: 1, sigma: 1.0, t: 0.5, n: 3, contMin: -0.4, thetaDeg: 240, r: 0.55, p: 1.0 };
  if (levelNum === 29) return { k: 0.0, sigma: 0.65, t: 0.5, n: 3, contMin: -0.4, thetaDeg: 45, r: 0.8, p: 1.0 };
  if (levelNum === 30) return { k: 1, sigma: 1.0, t: 3.0, n: 3, contMin: -0.5, thetaDeg: 45, r: 1.0, p: 1.0 };
  return { k: 1.0, sigma: 1.5, t: 6.0, n: 2, contMin: -0.4, thetaDeg: 90, r: 1.0, p: 2.0 };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromHash());
  const levelNumber = route.kind === 'level' ? route.level : 0;
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [params, setParams] = useState<EngineParams>(() =>
    defaultParamsForLevel(levelNumber),
  );
  const [atlasOpen, setAtlasOpen] = useState<boolean>(false);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(false);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [narrationOpen, setNarrationOpen] = useState<boolean>(true);

  const spec = getLevelSpec(levelNumber);
  const catalogEntry = getCatalogEntry(levelNumber);
  const nextEntry = getCatalogEntry(levelNumber + 1);
  const nextPlayable = nextEntry?.playable
    ? { number: nextEntry.number, title: nextEntry.title }
    : undefined;

  const selectLevel = useCallback((nextLevel: number) => {
    window.location.hash = `#/level/${nextLevel}`;
    setRoute({ kind: 'level', level: nextLevel });
    setStepIndex(0);
    setParams(defaultParamsForLevel(nextLevel));
  }, []);

  const goLanding = useCallback(() => {
    window.location.hash = '#/';
    setRoute({ kind: 'landing' });
    setInspectorOpen(false);
    setLightboxOpen(false);
  }, []);

  const selectChapter = useCallback((chapter: ChapterNumber) => {
    window.location.hash = `#/chapter/${chapter}`;
    setRoute({ kind: 'chapter', chapter });
    setInspectorOpen(false);
    setLightboxOpen(false);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteFromHash();
      setRoute(next);
      setStepIndex(0);
      setParams(defaultParamsForLevel(next.kind === 'level' ? next.level : 0));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === 'TEXTAREA' ||
          (target.tagName === 'INPUT' && (target as HTMLInputElement).type !== 'range'));
      if (isTextInput) return;

      if (e.code === 'ArrowRight' || e.code === 'Space') {
        if (target?.tagName === 'INPUT') return;
        e.preventDefault();
        if (!spec) return;
        setStepIndex((prev) => Math.min(spec.cues.length - 1, prev + 1));
      } else if (e.code === 'ArrowLeft') {
        if (target?.tagName === 'INPUT') return;
        e.preventDefault();
        setStepIndex((prev) => Math.max(0, prev - 1));
      } else if (e.code === 'KeyI') {
        e.preventDefault();
        setInspectorOpen((prev) => !prev);
      } else if (e.code === 'KeyN') {
        e.preventDefault();
        setNarrationOpen((prev) => !prev);
      } else if (e.code === 'Escape') {
        setLightboxOpen(false);
        setAtlasOpen(false);
        setInspectorOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [spec]);

  if (route.kind === 'landing') {
    return (
      <>
        <LandingPage
          onStart={() => selectLevel(0)}
          onSelectChapter={selectChapter}
          onOpenAtlas={() => setAtlasOpen(true)}
        />
        <AtlasDrawer
          open={atlasOpen}
          currentLevel={0}
          onSelectLevel={selectLevel}
          onSelectChapter={selectChapter}
          onClose={() => setAtlasOpen(false)}
        />
      </>
    );
  }

  if (route.kind === 'chapter') {
    const startLevel = route.chapter === 1 ? 1 : route.chapter === 2 ? 11 : 21;
    return (
      <>
        <ChapterCoverPage
          chapter={route.chapter}
          onStart={() => selectLevel(startLevel)}
          onOpenAtlas={() => setAtlasOpen(true)}
          onGoLanding={goLanding}
        />
        <AtlasDrawer
          open={atlasOpen}
          currentLevel={startLevel}
          onSelectLevel={selectLevel}
          onSelectChapter={selectChapter}
          onClose={() => setAtlasOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F4EC] text-[#1A1917]">
      {/* Archival Folio Masthead */}
      <header className="flex items-center justify-between border-b border-[#D8D2C5] bg-[#EFECE3] px-5 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={goLanding}
            className="inline-flex cursor-pointer items-center gap-2.5 text-left transition hover:opacity-80"
            title="Return to Level 000 Landing Page"
          >
            <Compass className="h-5 w-5 text-[#B07D2B]" />
            <span className="font-folio-serif text-base font-bold tracking-tight text-[#1A1917]">
              The Prime Frequency
            </span>
          </button>
          <span className="hidden sm:inline-block rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-2.5 py-0.5 font-folio-mono text-xs text-[#1D4E89]">
            L{String(levelNumber).padStart(2, '0')} · {catalogEntry?.title ?? 'Scene'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={narrationOpen}
            onClick={() => setNarrationOpen((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
              narrationOpen
                ? 'border-[#D8D2C5] bg-[#FCFBF7] text-[#1A1917] hover:border-[#B07D2B]'
                : 'border-[#B07D2B] bg-[#B07D2B] text-[#FCFBF7]'
            }`}
            title="Toggle left narration & formula pane (N)"
          >
            {narrationOpen ? (
              <PanelLeftClose className="h-3.5 w-3.5" />
            ) : (
              <PanelLeftOpen className="h-3.5 w-3.5" />
            )}
            Narration (N)
          </button>

          <button
            type="button"
            onClick={() => setInspectorOpen((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
              inspectorOpen
                ? 'border-[#B07D2B] bg-[#B07D2B] text-[#FCFBF7]'
                : 'border-[#D8D2C5] bg-[#FCFBF7] text-[#5E5A52] hover:border-[#B07D2B] hover:text-[#1A1917]'
            }`}
          >
            <ScanSearch className="h-3.5 w-3.5" />
            IDs (I)
          </button>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-2.5 py-1 font-folio-mono text-xs text-[#5E5A52] transition hover:border-[#B07D2B] hover:text-[#1A1917]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            ⛶
          </button>

          <button
            type="button"
            onClick={() => setAtlasOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#1D4E89] bg-[#1D4E89] px-3 py-1 font-folio-mono text-xs text-[#FCFBF7] transition hover:bg-[#163C6A]"
          >
            <Layers className="h-3.5 w-3.5" />
            Atlas (100)
          </button>
        </div>
      </header>

      {/* 2-Column Archival Folio Workspace: Left Narration & Formulas | Right Stage & Navigation */}
      <main
        className={`mx-auto grid w-full flex-1 grid-cols-1 items-start gap-5 px-5 py-4 ${
          narrationOpen
            ? 'max-w-[1560px] lg:grid-cols-[420px_minmax(0,1fr)] xl:grid-cols-[440px_minmax(0,1fr)]'
            : 'max-w-[1320px]'
        }`}
      >
        {/* Left Column: Narration, Display Formulas & Segue */}
        {spec && narrationOpen && <NarrationPane spec={spec} stepIndex={stepIndex} />}

        {/* Right Column: Zero-Bounce 16:9 Stage + Docked Navigation */}
        <div className="flex min-w-0 flex-col gap-3.5">
          {spec ? (
            <div className="overflow-hidden rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] shadow-sm">
              <Suspense
                fallback={
                  <div className="flex aspect-video w-full items-center justify-center bg-[#FCFBF7] font-folio-mono text-xs text-[#5E5A52]">
                    Initializing Archival Plate Engine E1...
                  </div>
                }
              >
                {catalogEntry?.engine === 'E3' ? (
                  <ConformalGridEngine
                    levelNumber={levelNumber}
                    spec={spec}
                    stepIndex={stepIndex}
                    params={params}
                    inspectorOpen={inspectorOpen}
                  />
                ) : catalogEntry?.engine === 'E2' ? (
                  <SeriesBlockEngine
                    levelNumber={levelNumber}
                    spec={spec}
                    stepIndex={stepIndex}
                    params={params}
                    inspectorOpen={inspectorOpen}
                  />
                ) : (
                  <PhasorArmEngine
                    levelNumber={levelNumber}
                    spec={spec}
                    stepIndex={stepIndex}
                    params={params}
                    inspectorOpen={inspectorOpen}
                  />
                )}
              </Suspense>
            </div>
          ) : (
            <div className="flex aspect-video w-full items-center justify-center rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] font-folio-mono text-sm text-[#C0392B]">
              Missing scene spec for Level {levelNumber}.
            </div>
          )}

          {spec && (
            <StoryRibbon
              levelNumber={levelNumber}
              spec={spec}
              stepIndex={stepIndex}
              onSelectStep={setStepIndex}
              params={params}
              onChangeParams={setParams}
              nextLevel={nextPlayable}
              onSelectLevel={selectLevel}
              onSelectChapter={selectChapter}
            />
          )}
        </div>
      </main>

      <AtlasDrawer
        open={atlasOpen}
        currentLevel={levelNumber}
        onSelectLevel={selectLevel}
        onSelectChapter={selectChapter}
        onClose={() => setAtlasOpen(false)}
      />

      <StageLightbox
        open={lightboxOpen}
        title={`L${String(levelNumber).padStart(2, '0')} · ${catalogEntry?.title ?? ''}`}
        onClose={() => setLightboxOpen(false)}
      >
        {spec && (
          <div className="w-full max-w-[1600px] border border-[#D8D2C5] rounded-[2px] overflow-hidden">
            <Suspense fallback={<div className="aspect-video w-full bg-[#FCFBF7]" />}>
              {catalogEntry?.engine === 'E3' ? (
                <ConformalGridEngine
                  levelNumber={levelNumber}
                  spec={spec}
                  stepIndex={stepIndex}
                  params={params}
                  inspectorOpen={inspectorOpen}
                />
              ) : catalogEntry?.engine === 'E2' ? (
                <SeriesBlockEngine
                  levelNumber={levelNumber}
                  spec={spec}
                  stepIndex={stepIndex}
                  params={params}
                  inspectorOpen={inspectorOpen}
                />
              ) : (
                <PhasorArmEngine
                  levelNumber={levelNumber}
                  spec={spec}
                  stepIndex={stepIndex}
                  params={params}
                  inspectorOpen={inspectorOpen}
                />
              )}
            </Suspense>
          </div>
        )}
      </StageLightbox>
    </div>
  );
}
