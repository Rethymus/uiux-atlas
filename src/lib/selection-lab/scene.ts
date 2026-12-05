import {
  DEFAULT_FORCE,
  clamp,
  reduceIntent,
  springStep,
  type PrecisionMode,
  type PrecisionPhase,
  type PrecisionState,
} from "./model.mjs";

export const DURATION_MS = 12_000;
export const FPS = 60;
export const STEPS = 720;
export const MAX_STEP = STEPS - 1;
export const STEP_MS = 1000 / FPS;
export const DEFAULT_STEP = 216;
export const TRACK_PX = 600;

export type SelectionMode = PrecisionMode;

export interface SceneState {
  mode: SelectionMode;
  force: number;
  raw?: number;
  visual?: number;
  activeDetent?: number | null;
  phase?: PrecisionPhase;
  seed: number;
}

export interface DemoFrame {
  mode: SelectionMode;
  raw: number;
  value: number;
  visual: number;
  activeDetent: number | null;
  phase: PrecisionPhase;
}

export interface SceneFrame {
  progress: number;
  active: number;
  mode: SelectionMode;
  raw: number;
  value: number;
  visual: number;
  activeDetent: number | null;
  phase: PrecisionPhase;
}

const MODES: SelectionMode[] = ["direct", "detent", "spring"];
const clampStep = (step: number) => clamp(Math.floor(Number.isFinite(step) ? step : 0), 0, MAX_STEP);

function keyframe(step: number, points: Array<[number, number]>): number {
  if (step <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [nextStep, nextValue] = points[i];
    const [prevStep, prevValue] = points[i - 1];
    if (step <= nextStep) {
      const t = (step - prevStep) / (nextStep - prevStep);
      return prevValue + (nextValue - prevValue) * t;
    }
  }
  return points[points.length - 1][1];
}

function directAt(step: number): number {
  return Math.round(keyframe(step, [[0, 0], [60, 100], [120, 8], [180, 92], [DEFAULT_STEP, DEFAULT_FORCE], [239, DEFAULT_FORCE]]));
}

function detentAt(step: number): Pick<DemoFrame, "raw" | "value" | "activeDetent" | "phase"> {
  let state: PrecisionState = { mode: "detent", raw: 12, value: 12, activeDetent: null, phase: "idle", reducedMotion: false };
  for (let s = 240; s <= step; s += 1) {
    const raw = keyframe(s, [[240, 12], [260, 19], [270, 20], [300, 26], [330, 40], [360, 38], [390, 60], [420, 58], [450, 80], [479, 99]]);
    state = reduceIntent(state, raw, { trackPx: TRACK_PX, range: 100 });
  }
  return { raw: state.raw, value: state.value, activeDetent: state.activeDetent, phase: state.phase };
}

function springAtStep(step: number): Pick<DemoFrame, "raw" | "value" | "visual" | "phase"> {
  let q = 20;
  let v = 0;
  let target = 20;
  let settled = false;
  for (let s = 480; s <= step; s += 1) {
    target = Math.round(keyframe(s, [[480, 20], [540, 80], [600, 30], [660, 95], [719, DEFAULT_FORCE]]));
    const result = springStep({ q, v, target, k: 800, c: 50, h: 1 / FPS, reduced: false });
    q = result.q;
    v = result.v;
    settled = result.settled;
  }
  return { raw: target, value: target, visual: q, phase: settled ? "idle" : "settling" };
}

/** Pure scripted demo frame. No DOM, clock, randomness, network or mutable module state. */
export function demoAt(rawStep: number): DemoFrame {
  const step = clampStep(rawStep);
  if (step < 240) {
    const raw = directAt(step);
    return { mode: "direct", raw, value: raw, visual: raw, activeDetent: null, phase: "idle" };
  }
  if (step < 480) {
    const detent = detentAt(step);
    return { mode: "detent", ...detent, visual: detent.value };
  }
  const spring = springAtStep(step);
  return { mode: "spring", ...spring, activeDetent: null };
}

/** Pure deterministic scene for the current interactive state. */
export function sceneAt(step: number, state: SceneState): SceneFrame {
  const s = clampStep(step);
  const progress = s / MAX_STEP;
  const mode = MODES.includes(state.mode) ? state.mode : "direct";
  const value = clamp(Number.isFinite(state.force) ? state.force : DEFAULT_FORCE, 0, 100);
  void state.seed;
  const active = MODES.indexOf(mode);
  const visual = clamp(typeof state.visual === "number" && Number.isFinite(state.visual) ? state.visual : value, 0, 100);
  const raw = clamp(typeof state.raw === "number" && Number.isFinite(state.raw) ? state.raw : value, 0, 100);
  const activeDetent = typeof state.activeDetent === "number" && Number.isFinite(state.activeDetent) ? state.activeDetent : null;
  const phase = state.phase ?? "idle";

  return { progress, active, mode, raw, value, visual, activeDetent, phase };
}
