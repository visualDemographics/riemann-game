import { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell.tsx';
import { ACT_4_LESSON } from '../content/acts34.ts';
import { EulerSieveWidget } from '../widgets/act4/EulerSieveWidget.tsx';
import { PerronContourWidget } from '../widgets/act4/PerronContourWidget.tsx';
import { PrimeStaircaseHeroWidget } from '../widgets/act4/PrimeStaircaseHeroWidget.tsx';
import { useProgress } from './store.tsx';
import { type Route } from './types.ts';

type Act4Scene = '4.1' | '4.2';

export function Act4View({ onNavigate }: { readonly onNavigate: (route: Route) => void }) {
  const { state, setTrack, markActComplete } = useProgress();
  const [scene, setScene] = useState<Act4Scene>('4.2');

  return (
    <WorkspaceShell
      lesson={ACT_4_LESSON}
      track={state.track}
      onSelectTrack={setTrack}
      onNavigateAtlas={() => onNavigate({ kind: 'atlas' })}
      isCompleted={state.completedActs.includes(4)}
      onLessonCompleted={() => markActComplete(4)}
      nextLabel="Continue to Act V"
      onNext={() => onNavigate({ kind: 'act', act: 5 })}
      unboxWidget={<PerronContourWidget />}
    >
      <div className="space-y-4">
        <div
          className="flex flex-wrap gap-1.5 border-b border-[#D8D2C5] pb-3"
          role="tablist"
          aria-label="Act IV Scenes"
        >
          {(
            [
              { id: '4.1', label: '4.1 Euler Sieve & −ζ′/ζ' },
              { id: '4.2', label: '4.2 Hero: Prime Staircase Tuner' },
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

        {scene === '4.1' && <EulerSieveWidget />}
        {scene === '4.2' && <PrimeStaircaseHeroWidget />}
      </div>
    </WorkspaceShell>
  );
}
