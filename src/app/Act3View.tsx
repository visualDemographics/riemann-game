import { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell.tsx';
import { ACT_3_LESSON } from '../content/acts34.ts';
import { CriticalStripQuartetWidget } from '../widgets/act3/CriticalStripQuartetWidget.tsx';
import { JacobiThetaWidget } from '../widgets/act3/JacobiThetaWidget.tsx';
import { TrivialZeroXrayWidget } from '../widgets/act3/TrivialZeroXrayWidget.tsx';
import { XiMirrorFoldWidget } from '../widgets/act3/XiMirrorFoldWidget.tsx';
import { useProgress } from './store.tsx';
import { type Route } from './types.ts';

type Act3Scene = '3.1' | '3.2' | '3.3';

export function Act3View({ onNavigate }: { readonly onNavigate: (route: Route) => void }) {
  const { state, setTrack, markActComplete } = useProgress();
  const [scene, setScene] = useState<Act3Scene>('3.1');

  return (
    <WorkspaceShell
      lesson={ACT_3_LESSON}
      track={state.track}
      onSelectTrack={setTrack}
      onNavigateAtlas={() => onNavigate({ kind: 'atlas' })}
      isCompleted={state.completedActs.includes(3)}
      onLessonCompleted={() => markActComplete(3)}
      nextLabel="Continue to Act IV (Hero Climax)"
      onNext={() => onNavigate({ kind: 'act', act: 4 })}
      unboxWidget={<JacobiThetaWidget />}
    >
      <div className="space-y-4">
        <div
          className="flex flex-wrap gap-1.5 border-b border-[#D8D2C5] pb-3"
          role="tablist"
          aria-label="Act III Scenes"
        >
          {(
            [
              { id: '3.1', label: '3.1 ξ(s) = ξ(1−s) Fold' },
              { id: '3.2', label: '3.2 Trivial-Zero X-Ray' },
              { id: '3.3', label: '3.3 Critical Strip & Quartet' },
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

        {scene === '3.1' && <XiMirrorFoldWidget />}
        {scene === '3.2' && <TrivialZeroXrayWidget />}
        {scene === '3.3' && <CriticalStripQuartetWidget />}
      </div>
    </WorkspaceShell>
  );
}
