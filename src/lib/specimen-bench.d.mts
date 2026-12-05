export interface BenchState {
  pinnedIds: string[];
  values: Record<string, number>;
}

export interface BenchSpecimen {
  entryId: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit: string;
  controlLabel: { zh: string; en: string };
  summary: { zh: string; en: string };
  related: { recipe?: string; path?: string };
}

export type BenchAction =
  | { type: "clear" }
  | { type: "remove"; id: string }
  | { type: "pin"; id: string }
  | { type: "set-value"; id: string; value: number }
  | { type: "set-shared-duration"; value: number };

export const MAX_PINS: 3;
export function createBenchState(specimens?: BenchSpecimen[]): BenchState;
export function benchReducer(state: BenchState, action: BenchAction, specimens?: BenchSpecimen[]): BenchState;
export function hasSharedDuration(state: BenchState): boolean;
export function promptHash(text: string): string;
export function composeBenchPrompt(locale: "zh" | "en", state: BenchState, specimens?: BenchSpecimen[]): string;
