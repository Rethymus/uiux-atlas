export type PrecisionMode = "direct" | "detent" | "spring";
export type PrecisionPhase = "idle" | "interacting" | "settling";

export interface PrecisionState {
  mode: PrecisionMode;
  raw: number;
  value: number;
  activeDetent: number | null;
  phase: PrecisionPhase;
  reducedMotion: boolean;
}

export interface DetentGeometry {
  trackPx?: number;
  range?: number;
}

export interface DetentRadii {
  enter: number;
  exit: number;
  release: number;
}

export interface SpringInput {
  q?: number;
  v?: number;
  target?: number;
  k?: number;
  c?: number;
  h?: number;
  reduced?: boolean;
}

export interface SpringResult {
  q: number;
  v: number;
  settled: boolean;
  substeps: number;
}

export interface SpringAtInput {
  from?: number;
  target?: number;
  elapsedMs?: number;
  k?: number;
  c?: number;
  hz?: number;
  reduced?: boolean;
}

export const DEFAULT_FORCE: 56;
export const DEFAULT_STOPS: readonly number[];
export function clamp(value: number, min?: number, max?: number): number;
export function quantize(value: number, step?: number, min?: number): number;
export function nearestStop(value: number, stops?: readonly number[]): number;
export function detentRadii(trackPx: number, range?: number, stops?: readonly number[]): DetentRadii;
export function reduceIntent(state: PrecisionState, raw: number, geometry?: DetentGeometry): PrecisionState;
export function releaseIntent(state: PrecisionState, geometry?: DetentGeometry): PrecisionState;
export function springStep(input: SpringInput): SpringResult;
export function springAt(input: SpringAtInput): SpringResult;
