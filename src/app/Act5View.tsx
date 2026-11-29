import { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell.tsx';
import { ACT_5_LESSON } from '../content/acts56.ts';
import { ClumpDetectorWidget } from '../widgets/act5/ClumpDetectorWidget.tsx';
import { HermitianTrapWidget } from '../widgets/act5/HermitianTrapWidget.tsx';
import { useProgress } from './store.tsx';
import { type Route } from './types.ts';

type Act5Scene = '5.1' | '5.2';

export function Act5View({ onNavigate }: { readonly onNavigate: (route: Route) => void }) {
  const { state, setTrack, markActComplete } = useProgress();
  const [scene, setScene] = useState<Act5Scene>('5.1');

  return (
    <WorkspaceShell
      lesson={ACT_5_LESSON}
      track={state.track}
      onSelectTrack={setTrack}
      onNavigateAtlas={() => onNavigate({ kind: 'atlas' })}
      isCompleted={state.completedActs.includes(5)}
      onLessonCompleted={() => markActComplete(5)}
      nextLabel={state.track >= 2 ? 'Continue to Act VI' : 'Return to Atlas'}
      onNext={() =>
        onNavigate(state.track >= 2 ? { kind: 'act', act: 6 } : { kind: 'atlas' })
      }
    >
      <div className="space-y-4">
        <div
          className="flex flex-wrap gap-1.5 border-b border-[#D8D2C5] pb-3"
          role="tablist"
          aria-label="Act V Scenes"
        >
          {(
            [
              { id: '5.1', label: '5.1 Hermitian Eigenvalue Trap' },
              { id: '5.2', label: '5.2 GUE vs. Poisson Clump Detector' },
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

        {scene === '5.1' && <HermitianTrapWidget />}
        {scene === '5.2' && <ClumpDetectorWidget />}
      </div>
    </WorkspaceShell>
  );
}
