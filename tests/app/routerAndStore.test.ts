import { describe, expect, it } from 'vitest';
import { parseHash, routeToHash } from '../../src/app/router.ts';
import {
  INITIAL_PROGRESS,
  getNextRemediationLesson,
  isAct1UnlockedFromState,
} from '../../src/app/store.tsx';

describe('router.ts and store.tsx', () => {
  it('parses and serializes hash routes cleanly', () => {
    expect(parseHash('')).toEqual({ kind: 'atlas' });
    expect(parseHash('#/atlas')).toEqual({ kind: 'atlas' });
    expect(parseHash('#/prologue/quiz')).toEqual({ kind: 'prologue-quiz' });
    expect(parseHash('#/prologue/flight-check')).toEqual({ kind: 'prologue-quiz' });
    expect(parseHash('#/prologue/0.2')).toEqual({ kind: 'prologue', lessonId: '0.2' });
    expect(parseHash('#/act/4')).toEqual({ kind: 'act', act: 4 });
    expect(parseHash('#/invalid')).toEqual({ kind: 'atlas' });

    expect(routeToHash({ kind: 'atlas' })).toBe('#/atlas');
    expect(routeToHash({ kind: 'prologue-quiz' })).toBe('#/prologue/quiz');
    expect(routeToHash({ kind: 'prologue', lessonId: '0.4' })).toBe('#/prologue/0.4');
    expect(routeToHash({ kind: 'act', act: 8 })).toBe('#/act/8');
  });

  it('enforces Flight Check pass and targeted remediation unlock rules', () => {
    expect(isAct1UnlockedFromState(INITIAL_PROGRESS)).toBe(false);

    // Passing all 4 unlocks Act I immediately
    expect(
      isAct1UnlockedFromState({
        ...INITIAL_PROGRESS,
        flightCheckTaken: true,
        flightCheckPassed: true,
        flightCheckMissed: [],
      }),
    ).toBe(true);

    // Missing 0.2 keeps Act I locked until 0.2 is completed
    const missed02 = {
      ...INITIAL_PROGRESS,
      flightCheckTaken: true,
      flightCheckPassed: false,
      flightCheckMissed: ['0.2'] as const,
    };
    expect(isAct1UnlockedFromState(missed02)).toBe(false);
    expect(
      isAct1UnlockedFromState({
        ...missed02,
        completedLessons: ['0.2'],
      }),
    ).toBe(true);

    // Remediation queue skips already-completed lessons
    expect(
      getNextRemediationLesson(
        {
          ...INITIAL_PROGRESS,
          flightCheckTaken: true,
          flightCheckMissed: ['0.2', '0.4'],
          completedLessons: [],
        },
        '0.2',
      ),
    ).toBe('0.4');
  });
});
