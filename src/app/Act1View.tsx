import { lazy, Suspense, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell.tsx';
import { ACT_1_LESSON } from '../content/acts12.ts';
import { ConformalProtractorWidget } from '../widgets/act1/ConformalProtractorWidget.tsx';
import { IdentityFogWidget } from '../widgets/act1/IdentityFogWidget.tsx';
import { WindingLassoWidget } from '../widgets/act1/WindingLassoWidget.tsx';
import { useProgress } from './store.tsx';
import { type Route } from './types.ts';

const ModulusSaddle3DWidget = lazy(() =>
  import('../widgets/act1/ModulusSaddle3DWidget.tsx').then((m) => ({
    default: m.ModulusSaddle3DWidget,
  })),
);

type Act1Scene = '1.1' | '1.2' | '1.3';

export function Act1View({ onNavigate }: { readonly onNavigate: (route: Route) => void }) {
  const { state, setTrack, markActComplete } = useProgress();
  const [scene, setScene] = useState<Act1Scene>('1.1');

  return (
    <WorkspaceShell
      lesson={ACT_1_LESSON}
      track={state.track}
      onSelectTrack={setTrack}
      onNavigateAtlas={() => onNavigate({ kind: 'atlas' })}
      isCompleted={state.completedActs.includes(1)}
      onLessonCompleted={() => markActComplete(1)}
      nextLabel="Continue to Act II"
      onNext={() => onNavigate({ kind: 'act', act: 2 })}
      unboxWidget={<WindingLassoWidget />}
    >
      <div className="space-y-4">
        <div
          className="flex flex-wrap gap-1.5 border-b border-[#D8D2C5] pb-3"
          role="tablist"
          aria-label="Act I Scenes"
        >
          {(
            [
              { id: '1.1', label: '1.1 Conformal Protractor' },
              { id: '1.2', label: '1.2 3D Harmonic Saddle & Tent' },
              { id: '1.3', label: '1.3 Identity Fog Lock' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={scene === tab.id}
              onClick={() => setScene(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium border rounded-[2px] cursor-pointer transition-colors ${
                scene === tab.id
                  ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                  : 'border-[#D8D2C5] bg-[#EFECE3]/60 text-[#5E5A52] hover:text-[#1A1917]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {scene === '1.1' && <ConformalProtractorWidget />}
        {scene === '1.2' && (
          <Suspense
            fallback={
              <div className="h-[340px] flex items-center justify-center border border-[#D8D2C5] bg-[#FCFBF7] text-xs text-[#5E5A52]">
                Loading Three.js 3D Surface…
              </div>
            }
          >
            <ModulusSaddle3DWidget />
          </Suspense>
        )}
        {scene === '1.3' && <IdentityFogWidget />}
      </div>
    </WorkspaceShell>
  );
}
