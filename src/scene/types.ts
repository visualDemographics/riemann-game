export interface SceneBBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface SceneObjectSpec {
  readonly id: string;
  readonly kind: string;
  readonly bbox: SceneBBox;
  readonly description: string;
}

export type CameraDirective =
  | { readonly kind: 'full' }
  | { readonly kind: 'fit'; readonly targets: readonly string[]; readonly pad: number };

export type AnimatePrimitive =
  | 'pulse'
  | 'flow'
  | 'grow'
  | 'trace'
  | 'reset'
  | 'spin'
  | 'sweep'
  | 'morph'
  | 'fold';

export interface AnimateAction {
  readonly primitive: AnimatePrimitive;
  readonly args: readonly string[];
}

export interface StepCue {
  readonly step: number;
  readonly label: string;
  readonly camera: CameraDirective;
  readonly show: readonly string[];
  readonly dim: readonly string[];
  readonly hide: readonly string[];
  readonly animate: readonly AnimateAction[];
}

export interface StepFormula {
  readonly label: string;
  readonly tex: string;
}

export interface FormulaAnatomyItem {
  readonly factor: string;
  readonly role: string;
}

export interface StepNarration {
  readonly step: number;
  readonly title: string;
  readonly chips: readonly string[];
  readonly narrative: string;
  readonly formula?: StepFormula;
  readonly segue?: string;
  readonly anatomy?: readonly FormulaAnatomyItem[];
}

export interface ParsedSceneSpec {
  readonly title: string;
  readonly objects: readonly SceneObjectSpec[];
  readonly aliases: Readonly<Record<string, readonly string[]>>;
  readonly cues: readonly StepCue[];
  readonly narrations: readonly StepNarration[];
}

export type EngineId = 'E1' | 'E2' | 'E3' | 'E4' | 'E5' | 'E6' | 'E7' | 'E8';

export interface LevelCatalogEntry {
  readonly number: number;
  readonly world: number;
  readonly worldTitle: string;
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly engine: EngineId;
  readonly playable: boolean;
}
