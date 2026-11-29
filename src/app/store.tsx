import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { type ActNumber, type PrologueLessonId, type TrackId } from '../content/schema.ts';
import { type ProgressState } from './types.ts';

export const STORAGE_KEY = 'riemann-game:progress:v1';

const ALL_PROLOGUE: readonly PrologueLessonId[] = ['0.1', '0.2', '0.3', '0.4'];

export const INITIAL_PROGRESS: ProgressState = {
  track: 1,
  flightCheckTaken: false,
  flightCheckPassed: false,
  flightCheckMissed: [],
  completedLessons: [],
  completedActs: [],
};

export function isAct1UnlockedFromState(state: ProgressState): boolean {
  if (state.flightCheckPassed) return true;
  if (
    state.flightCheckTaken &&
    state.flightCheckMissed.length > 0 &&
    state.flightCheckMissed.every((id) => state.completedLessons.includes(id))
  ) {
    return true;
  }
  return ALL_PROLOGUE.every((id) => state.completedLessons.includes(id));
}

export function getNextRemediationLesson(
  state: ProgressState,
  currentId: PrologueLessonId,
): PrologueLessonId | null {
  if (state.flightCheckMissed.length > 0) {
    const remaining = state.flightCheckMissed.filter(
      (id) => id !== currentId && !state.completedLessons.includes(id),
    );
    return remaining[0] ?? null;
  }
  const idx = ALL_PROLOGUE.indexOf(currentId);
  return idx >= 0 && idx + 1 < ALL_PROLOGUE.length ? ALL_PROLOGUE[idx + 1] : null;
}

function loadState(): ProgressState {
  if (typeof window === 'undefined') return INITIAL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      track: parsed.track === 1 || parsed.track === 2 || parsed.track === 3 ? parsed.track : 1,
      flightCheckTaken: Boolean(parsed.flightCheckTaken),
      flightCheckPassed: Boolean(parsed.flightCheckPassed),
      flightCheckMissed: Array.isArray(parsed.flightCheckMissed) ? parsed.flightCheckMissed : [],
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      completedActs: Array.isArray(parsed.completedActs) ? parsed.completedActs : [],
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

interface ProgressContextValue {
  readonly state: ProgressState;
  readonly isAct1Unlocked: boolean;
  readonly setTrack: (track: TrackId) => void;
  readonly recordFlightCheck: (missed: readonly PrologueLessonId[]) => void;
  readonly markLessonComplete: (id: PrologueLessonId) => void;
  readonly markActComplete: (act: ActNumber) => void;
  readonly resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { readonly children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }, [state]);

  const setTrack = useCallback((track: TrackId) => {
    setState((prev) => ({ ...prev, track }));
  }, []);

  const recordFlightCheck = useCallback((missed: readonly PrologueLessonId[]) => {
    setState((prev) => ({
      ...prev,
      flightCheckTaken: true,
      flightCheckPassed: missed.length === 0,
      flightCheckMissed: [...missed],
    }));
  }, []);

  const markLessonComplete = useCallback((id: PrologueLessonId) => {
    setState((prev) =>
      prev.completedLessons.includes(id)
        ? prev
        : { ...prev, completedLessons: [...prev.completedLessons, id] },
    );
  }, []);

  const markActComplete = useCallback((act: ActNumber) => {
    setState((prev) =>
      prev.completedActs.includes(act)
        ? prev
        : { ...prev, completedActs: [...prev.completedActs, act] },
    );
  }, []);

  const resetProgress = useCallback(() => {
    setState(INITIAL_PROGRESS);
  }, []);

  const isAct1Unlocked = isAct1UnlockedFromState(state);

  return (
    <ProgressContext.Provider
      value={{
        state,
        isAct1Unlocked,
        setTrack,
        recordFlightCheck,
        markLessonComplete,
        markActComplete,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
