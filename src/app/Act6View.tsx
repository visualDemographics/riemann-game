import { useState } from 'react';
import { Lock, Map as MapIcon } from 'lucide-react';
import { WorkspaceShell } from '../components/WorkspaceShell.tsx';
import { ACT_6_LESSON } from '../content/acts56.ts';
import { Mod4PrimeRaceWidget } from '../widgets/act6/Mod4PrimeRaceWidget.tsx';
import { TrigShieldWidget } from '../widgets/act6/TrigShieldWidget.tsx';
import { ZeroCounterWidget } from '../widgets/act6/ZeroCounterWidget.tsx';
import { useProgress } from './store.tsx';
import { type Route } from './types.ts';

type Act6Scene = '6.1' | '6.2' | '6.3';

export function Act6View({ onNavigate }: { readonly onNavigate: (route: Route) => void }) {
  const { state, setTrack, markActComplete } = useProgress();
  const [scene, setScene] = useState<Act6Scene>('6.1');

  if (state.track < 2) {
    return (
      <div className="min-h-screen bg-[#F7F4EC] text-[#1A1917] p-6">
        <div className="mx-auto max-w-2xl space-y-5">
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'atlas' })}
            className="inline-flex items-center gap-2 border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-1.5 text-xs font-medium hover:border-[#B07D2B] rounded-[2px] cursor-pointer"
          >
            <MapIcon className="h-3.5 w-3.5 text-[#1D4E89]" />
            Back to Atlas
          </button>

          <div className="border border-[#D8D2C5] bg-[#FCFBF7] p-7 rounded-[2px] space-y-4">
            <div className="flex items-center gap-2 font-folio-mono text-xs uppercase tracking-wider text-[#B07D2B]">
              <Lock className="h-4 w-4 text-[#C0392B]" />
              Track II Gate · Classical Rigor
            </div>
            <h1 className="font-folio-serif text-2xl font-bold">
              Act VI requires Track II · Classical Rigor
            </h1>
            <p className="text-sm text-[#5E5A52]">
              You are currently on Track I (Intuitive Core). Switch to Track II to unlock the Trig
              Shield, Riemann–von Mangoldt zero counter, and Dirichlet L-function prime race.
            </p>
            <button
              type="button"
              onClick={() => setTrack(2)}
              className="bg-[#1D4E89] px-4 py-2 text-xs font-medium text-[#FCFBF7] hover:bg-[#163C6A] rounded-[2px] cursor-pointer"
            >
              Switch to Track II &amp; Unlock Act VI
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <WorkspaceShell
      lesson={ACT_6_LESSON}
      track={state.track}
      onSelectTrack={setTrack}
      onNavigateAtlas={() => onNavigate({ kind: 'atlas' })}
      isCompleted={state.completedActs.includes(6)}
      onLessonCompleted={() => markActComplete(6)}
      nextLabel={state.track >= 3 ? 'Continue to Act VII' : 'Return to Atlas'}
      onNext={() =>
        onNavigate(state.track >= 3 ? { kind: 'act', act: 7 } : { kind: 'atlas' })
      }
    >
      <div className="space-y-4">
        <div
          className="flex flex-wrap gap-1.5 border-b border-[#D8D2C5] pb-3"
          role="tablist"
          aria-label="Act VI Scenes"
        >
          {(
            [
              { id: '6.1', label: '6.1 Trig Shield' },
              { id: '6.2', label: '6.2 N(T) Zero Counter' },
              { id: '6.3', label: '6.3 Mod-4 Prime Race' },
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

        {scene === '6.1' && <TrigShieldWidget />}
        {scene === '6.2' && <ZeroCounterWidget />}
        {scene === '6.3' && <Mod4PrimeRaceWidget />}
      </div>
    </WorkspaceShell>
  );
}
