import { type ActNumber, type PrologueLessonId, type TrackId } from '../content/schema.ts';

export type Route =
  | { readonly kind: 'atlas' }
  | { readonly kind: 'prologue-quiz' }
  | { readonly kind: 'prologue'; readonly lessonId: PrologueLessonId }
  | { readonly kind: 'act'; readonly act: ActNumber };

export interface ProgressState {
  readonly track: TrackId;
  readonly flightCheckTaken: boolean;
  readonly flightCheckPassed: boolean;
  readonly flightCheckMissed: readonly PrologueLessonId[];
  readonly completedLessons: readonly PrologueLessonId[];
  readonly completedActs: readonly ActNumber[];
}
