import { WorkspaceShell } from '../components/WorkspaceShell.tsx';
import { PROLOGUE_LESSONS } from '../content/prologue.ts';
import { type PrologueLessonId } from '../content/schema.ts';
import { AtomicSieveWidget } from '../widgets/prologue/AtomicSieveWidget.tsx';
import { CompassWidget } from '../widgets/prologue/CompassWidget.tsx';
import { InfiniteBoxWidget } from '../widgets/prologue/InfiniteBoxWidget.tsx';
import { WaveSynthesizerWidget } from '../widgets/prologue/WaveSynthesizerWidget.tsx';
import { getNextRemediationLesson, isAct1UnlockedFromState, useProgress } from './store.tsx';
import { type Route } from './types.ts';

interface PrologueLessonViewProps {
  readonly lessonId: PrologueLessonId;
  readonly onNavigate: (route: Route) => void;
}

export function PrologueLessonView({ lessonId, onNavigate }: PrologueLessonViewProps) {
  const { state, setTrack, markLessonComplete } = useProgress();
  const lesson = PROLOGUE_LESSONS[lessonId];
  const isCompleted = state.completedLessons.includes(lessonId);

  const nextLesson = getNextRemediationLesson(state, lessonId);
  const simulatedNextUnlocked = isAct1UnlockedFromState({
    ...state,
    completedLessons: isCompleted
      ? state.completedLessons
      : [...state.completedLessons, lessonId],
  });

  const nextLabel = nextLesson
    ? `Next: Prologue ${nextLesson}`
    : state.flightCheckTaken && simulatedNextUnlocked
      ? 'Enter Act I'
      : 'Take Prologue Capstone Quiz';

  const handleNext = () => {
    if (nextLesson) {
      onNavigate({ kind: 'prologue', lessonId: nextLesson });
    } else if (state.flightCheckTaken && simulatedNextUnlocked) {
      onNavigate({ kind: 'act', act: 1 });
    } else {
      onNavigate({ kind: 'prologue-quiz' });
    }
  };

  return (
    <WorkspaceShell
      lesson={lesson}
      track={state.track}
      onSelectTrack={setTrack}
      onNavigateAtlas={() => onNavigate({ kind: 'atlas' })}
      isCompleted={isCompleted}
      onLessonCompleted={() => markLessonComplete(lessonId)}
      nextLabel={nextLabel}
      onNext={handleNext}
    >
      {lessonId === '0.1' && <CompassWidget />}
      {lessonId === '0.2' && <InfiniteBoxWidget />}
      {lessonId === '0.3' && <WaveSynthesizerWidget />}
      {lessonId === '0.4' && <AtomicSieveWidget />}
    </WorkspaceShell>
  );
}
