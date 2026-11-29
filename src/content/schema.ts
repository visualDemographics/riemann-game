export type TrackId = 1 | 2 | 3;

export type PrologueLessonId = '0.1' | '0.2' | '0.3' | '0.4';

export type ActNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type QuizVisualKind =
  | 'phase-clocks'
  | 'convergence-twin'
  | 'fourier-spectrum'
  | 'lambda-spikes';

export interface TheoryBlock {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly equations: readonly string[];
}

export interface CheckpointOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly feedback: string;
}

export interface CheckpointSpec {
  readonly prompt: string;
  readonly options: readonly CheckpointOption[];
}

export interface UnboxProofChamber {
  readonly chamberCode: string;
  readonly title: string;
  readonly summary: string;
  readonly tex: string;
}

export interface LessonSpec {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly subtitle: string;
  readonly track: TrackId;
  readonly narrativeHook: string;
  readonly explorationPrompt: string;
  readonly theory: TheoryBlock;
  readonly checkpoint: CheckpointSpec;
  readonly unbox?: UnboxProofChamber;
  readonly frontierBridge?: string;
}

export interface PrologueQuizQuestion {
  readonly id: string;
  readonly targetLesson: PrologueLessonId;
  readonly visualKind: QuizVisualKind;
  readonly topic: string;
  readonly prompt: string;
  readonly options: readonly CheckpointOption[];
}

export interface AtlasActMeta {
  readonly act: ActNumber;
  readonly roman: string;
  readonly title: string;
  readonly subtitle: string;
  readonly track: TrackId;
  readonly unboxChamber?: {
    readonly code: string;
    readonly title: string;
  };
}
