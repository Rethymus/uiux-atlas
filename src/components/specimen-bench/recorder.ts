export const BENCH_RECORDER_STEPS = 120;
export const BENCH_RECORDER_SEED = 17;

export type BenchRecorderView = "results" | "preview" | "compare";

export interface BenchRecorderFrame {
  step: number;
  view: BenchRecorderView;
  query: string;
  activeId: string | null;
  pinnedIds: string[];
  values: Record<string, number>;
  sharedControl: boolean;
  status: string;
}

/** Fixed, deterministic palette/bench timeline. No clock, randomness or I/O. */
export function recorderFrameAt(rawStep: number): BenchRecorderFrame {
  const step = Math.max(0, Math.min(BENCH_RECORDER_STEPS - 1, Math.floor(Number.isFinite(rawStep) ? rawStep : 0)));
  if (step < 30) {
    return { step, view: "results", query: "glass", activeId: "materials/backdrop-filter", pinnedIds: [], values: {}, sharedControl: false, status: "results-ready" };
  }
  if (step < 60) {
    return { step, view: "preview", query: "glass", activeId: "materials/backdrop-filter", pinnedIds: [], values: { "materials/backdrop-filter": 24 }, sharedControl: false, status: "preview-ready" };
  }
  if (step < 90) {
    return {
      step,
      view: "compare",
      query: "glass",
      activeId: "materials/backdrop-filter",
      pinnedIds: ["materials/backdrop-filter", "motion/overlay-entrance", "motion/press-feedback"],
      values: { "materials/backdrop-filter": 24, "motion/overlay-entrance": 240, "motion/press-feedback": 180 },
      sharedControl: true,
      status: "compare-ready",
    };
  }
  return {
    step,
    view: "compare",
    query: "glass",
    activeId: "materials/backdrop-filter",
    pinnedIds: ["motion/overlay-entrance", "motion/press-feedback", "components/slider-fill"],
    values: { "motion/overlay-entrance": 300, "motion/press-feedback": 300, "components/slider-fill": 24 },
    sharedControl: true,
    status: "compare-ready",
  };
}
