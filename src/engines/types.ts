import type { ParsedSceneSpec } from '../scene/types.ts';

export interface EngineParams {
  readonly k: number;
  readonly sigma: number;
  readonly t: number;
  readonly n: number;
  readonly contMin: number;
  readonly thetaDeg: number;
  readonly r: number;
  readonly p: number;
}

export interface EngineStageProps {
  readonly levelNumber: number;
  readonly spec: ParsedSceneSpec;
  readonly stepIndex: number;
  readonly params: EngineParams;
  readonly inspectorOpen: boolean;
  readonly onOpenDeepDive?: (mode: 1 | 2 | 3 | 4 | 5 | 6) => void;
}
