import { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell.tsx';
import { ACT_2_LESSON } from '../content/acts12.ts';
import { EtaWallBreakerWidget } from '../widgets/act2/EtaWallBreakerWidget.tsx';
import { GammaInspectorWidget } from '../widgets/act2/GammaInspectorWidget.tsx';
import { HankelKeyholeWidget } from '../widgets/act2/HankelKeyholeWidget.tsx';
import { SpiralArmWidget } from '../widgets/act2/SpiralArmWidget.tsx';
import { useProgress } from './store.tsx';
import { type Route } from './types.ts';

type Act2Scene = '2.1' | '2.2' | '2.3';

export function Act2View({ onNavigate }: { readonly onNavigate: (route: Route) => void }) {
  const { state, setTrack, markActComplete } = useProgress();
  const [scene, setScene] = useState<Act2Scene>('2.1');

  return (
    <WorkspaceShell
      lesson={ACT_2_LESSON}
      track={state.track}
      onSelectTrack={setTrack}
      onNavigateAtlas={() => onNavigate({ kind: 'atlas' })}
      isCompleted={state.completedActs.includes(2)}
      onLessonCompleted={() => markActComplete(2)}
      nextLabel="Continue to Act III"
      onNext={() => onNavigate({ kind: 'act', act: 3 })}
      unboxWidget={<HankelKeyholeWidget />}
    >
      <div className="space-y-4">
        <div
          className="flex flex-wrap gap-1.5 border-b border-[#D8D2C5] pb-3"
          role="tablist"
          aria-label="Act II Scenes"
        >
          {(
            [
              { id: '2.1', label: '2.1 ζ vs. η Spiral Arm' },
              { id: '2.2', label: '2.2 Γ(x+1) & Mellin Bridge' },
              { id: '2.3', label: '2.3 η(s)/(1−2¹⁻ˢ) Wall Breaker' },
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

        {scene === '2.1' && <SpiralArmWidget />}
        {scene === '2.2' && <GammaInspectorWidget />}
        {scene === '2.3' && <EtaWallBreakerWidget />}
      </div>
    </WorkspaceShell>
  );
}
