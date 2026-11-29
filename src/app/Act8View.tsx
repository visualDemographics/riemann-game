import { Lock, Map as MapIcon } from 'lucide-react';
import { WorkspaceShell } from '../components/WorkspaceShell.tsx';
import { ACT_8_LESSON } from '../content/acts789.ts';
import { FrobeniusRadarWidget } from '../widgets/act8/FrobeniusRadarWidget.tsx';
import { useProgress } from './store.tsx';
import { type Route } from './types.ts';

export function Act8View({ onNavigate }: { readonly onNavigate: (route: Route) => void }) {
  const { state, setTrack, markActComplete } = useProgress();

  if (state.track < 3) {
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
              Track III Gate · Modern Graduate Frontier
            </div>
            <h1 className="font-folio-serif text-2xl font-bold">
              Act VIII requires Track III · Modern Graduate Frontier
            </h1>
            <p className="text-sm text-[#5E5A52]">
              Switch to Track III to unlock the Frobenius Radar and explore the finite-field
              Riemann Hypothesis for elliptic curves over F_q.
            </p>
            <button
              type="button"
              onClick={() => setTrack(3)}
              className="bg-[#1D4E89] px-4 py-2 text-xs font-medium text-[#FCFBF7] hover:bg-[#163C6A] rounded-[2px] cursor-pointer"
            >
              Switch to Track III &amp; Unlock Act VIII
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <WorkspaceShell
      lesson={ACT_8_LESSON}
      track={state.track}
      onSelectTrack={setTrack}
      onNavigateAtlas={() => onNavigate({ kind: 'atlas' })}
      isCompleted={state.completedActs.includes(8)}
      onLessonCompleted={() => markActComplete(8)}
      nextLabel="Continue to Act IX"
      onNext={() => onNavigate({ kind: 'act', act: 9 })}
    >
      <FrobeniusRadarWidget />
    </WorkspaceShell>
  );
}
