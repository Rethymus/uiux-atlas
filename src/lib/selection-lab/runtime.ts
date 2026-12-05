import { DemoClock, STEP_MS } from "../demo-kit/clock";
import {
  DEFAULT_FORCE,
  detentRadii,
  reduceIntent,
  releaseIntent,
  springStep,
  type PrecisionState,
} from "./model.mjs";
import {
  DURATION_MS,
  FPS,
  STEPS,
  MAX_STEP,
  DEFAULT_STEP,
  demoAt,
  sceneAt,
  type SelectionMode,
} from "./scene";

interface LabWindow extends Window {
  __LOOP?: Readonly<{ durationMs: number; fps: number; steps: number; maxStep: number; stepMs: number }>;
  __READY?: boolean;
  __TRACE?: Array<Record<string, unknown>>;
  __renderAt?: (tMs: number) => number;
  __render?: (step: number) => number;
  __atlasSelectionLab?: { getDiagnostics: () => Record<string, unknown> };
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const quantizeTime = (tMs: number) => clamp(Math.round(tMs / STEP_MS), 0, MAX_STEP);
const initialState = (mode: SelectionMode = "direct", value: number = DEFAULT_FORCE): PrecisionState => ({
  mode,
  raw: value,
  value,
  activeDetent: null,
  phase: "idle",
  reducedMotion: false,
});

export function initSelectionLab(): () => void {
  const lab = document.querySelector<HTMLElement>("[data-selection-lab]");
  if (!lab) return () => {};
  const win = window as LabWindow;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const params = new URLSearchParams(location.search);
  const rec = params.has("rec");
  const seed = rec ? 17 : clamp(Number(params.get("seed") ?? 17) || 17, 0, 0xffffffff);
  const staticStep = params.has("t") ? quantizeTime(Number(params.get("t")) * STEP_MS) : null;

  const tabs = Array.from(lab.querySelectorAll<HTMLButtonElement>("[data-selection-tab]"));
  const panels = Array.from(lab.querySelectorAll<HTMLElement>("[data-selection-panel]"));
  const range = lab.querySelector<HTMLInputElement>("[data-selection-range]");
  const number = lab.querySelector<HTMLInputElement>("[data-selection-number]");
  const forceMode = lab.querySelector<HTMLElement>("[data-selection-force-mode]");
  const toggle = lab.querySelector<HTMLButtonElement>("[data-selection-toggle]");
  const reset = lab.querySelector<HTMLButtonElement>("[data-selection-reset]");
  const status = lab.querySelector<HTMLElement>("[data-selection-status]");
  const reducedNote = lab.querySelector<HTMLElement>("[data-selection-reduced]");
  const pour = lab.querySelector<HTMLButtonElement>("[data-selection-pour]");
  const stage = lab.querySelector<HTMLElement>(".selection-stage");
  const stageMode = lab.querySelector<HTMLElement>("[data-selection-stage-mode]");
  const stageCaption = lab.querySelector<HTMLElement>("[data-selection-stage-caption]");
  const stageTarget = lab.querySelector<HTMLElement>("[data-selection-stage-target]");
  const stageResponse = lab.querySelector<HTMLElement>("[data-selection-stage-response]");
  const stageTargetValue = lab.querySelector<HTMLElement>("[data-selection-stage-target-value]");
  const stageResponseValue = lab.querySelector<HTMLElement>("[data-selection-stage-response-value]");
  const stageDescription = lab.querySelector<HTMLElement>("[data-selection-stage-description]");
  const stageBand = lab.querySelector<HTMLElement>("[data-selection-stage-band]");
  const stops = Array.from(lab.querySelectorAll<HTMLElement>("[data-stop]"));
  const tabThumb = lab.querySelector<HTMLElement>(".selection-tab-thumb");
  if (!range || !number || !toggle || !reset || !stage) return () => {};

  const boot = staticStep !== null ? demoAt(staticStep) : null;
  let state = initialState(boot?.mode, boot?.value);
  let visual = state.value;
  let velocity = 0;
  let step = staticStep ?? DEFAULT_STEP;
  let visible = true;
  let numberDraft: string | null = null;
  let geometryPx = 600;
  let springRaf = 0;
  let springLast = 0;
  const trace: Array<Record<string, unknown>> = [];
  win.__TRACE = trace;
  win.__LOOP = Object.freeze({ durationMs: DURATION_MS, fps: FPS, steps: STEPS, maxStep: MAX_STEP, stepMs: STEP_MS });

  const activeLabel = () => tabs.find((tab) => tab.dataset.selectionTab === state.mode)?.textContent?.trim() ?? state.mode;
  const setStatus = (message: string) => {
    if (status) status.textContent = message;
  };
  const measureGeometry = () => {
    const rect = range.getBoundingClientRect();
    geometryPx = Math.max(1, rect.width - 24);
  };
  const syncForceUi = () => {
    range.value = String(state.value);
    if (numberDraft === null) number.value = String(state.value);
    const label = `${activeLabel()} · ${state.value}`;
    if (forceMode) forceMode.textContent = activeLabel();
    range.setAttribute("aria-valuetext", label);
    lab.style.setProperty("--selection-force", String(state.value / 100));
    lab.style.setProperty("--selection-visual", String(visual / 100));
  };
  const syncStage = (frame: ReturnType<typeof sceneAt>) => {
    lab.style.setProperty("--selection-progress", frame.progress.toFixed(6));
    lab.style.setProperty("--selection-active", String(frame.active));
    lab.style.setProperty("--selection-value", String(frame.value));
    lab.style.setProperty("--selection-visual", String(frame.visual / 100));
    if (stageMode) stageMode.textContent = activeLabel();
    if (stageTarget) stageTarget.style.left = `${frame.raw}%`;
    if (stageResponse) stageResponse.style.left = `${frame.visual}%`;
    if (stageTargetValue) stageTargetValue.textContent = String(Math.round(frame.raw));
    if (stageResponseValue) stageResponseValue.textContent = String(Math.round(frame.visual));
    if (stageDescription) {
      const target = Math.round(frame.raw);
      const response = Math.round(frame.visual);
      const relation = target === response
        ? String(stage.dataset.relationSame ?? "")
        : String(stage.dataset.relationDifferent ?? "").replace("{target}", String(target)).replace("{response}", String(response));
      stageDescription.textContent = `${activeLabel()}: ${relation}`;
    }
    if (stageBand) {
      const radii = detentRadii(geometryPx, 100);
      const activeDetent = frame.activeDetent;
      const locked = activeDetent !== null;
      stageBand.hidden = !locked;
      if (locked) {
        stageBand.style.left = `${activeDetent - radii.exit}%`;
        stageBand.style.width = `${radii.exit * 2}%`;
      }
    }
    const captionKey = frame.mode === "spring"
      ? frame.phase === "settling" ? "captionSpring" : "captionSettled"
      : frame.mode === "detent"
        ? frame.activeDetent !== null ? "captionDetent" : "captionDetentFree"
        : frame.phase === "idle" ? "captionDirect" : "captionIdle";
    if (stageCaption) stageCaption.textContent = String(stage.dataset[captionKey] ?? "");
    stops.forEach((stop) => {
      stop.dataset.active = Number(stop.dataset.stop) === frame.activeDetent ? "true" : "false";
    });
  };
  const writeFrame = (nextStep: number, scripted = false) => {
    step = clamp(Math.floor(Number.isFinite(nextStep) ? nextStep : 0), 0, MAX_STEP);
    let frame;
    if (scripted) {
      const demo = demoAt(step);
      state = { ...state, mode: demo.mode, raw: demo.raw, value: demo.value, activeDetent: demo.activeDetent, phase: demo.phase };
      visual = demo.visual;
      velocity = 0;
      syncTabs(false);
      syncForceUi();
      frame = sceneAt(step, { mode: state.mode, force: state.value, raw: demo.raw, visual: demo.visual, activeDetent: demo.activeDetent, phase: demo.phase, seed });
      frame = { ...frame, raw: demo.raw, value: demo.value, visual: demo.visual, activeDetent: demo.activeDetent, phase: demo.phase };
    } else {
      frame = sceneAt(step, { mode: state.mode, force: state.value, raw: state.raw, visual, activeDetent: state.activeDetent, phase: state.phase, seed });
      frame = { ...frame, raw: state.raw, value: state.value, visual, activeDetent: state.activeDetent, phase: state.phase };
    }
    lab.dataset.labStep = String(step);
    lab.dataset.mode = state.mode;
    lab.dataset.labPhase = state.phase;
    syncStage(frame);
    const entry = {
      step,
      tMs: Number((step * STEP_MS).toFixed(3)),
      mode: state.mode,
      seed,
      raw: frame.raw,
      value: frame.value,
      visual: Number(frame.visual.toFixed(6)),
      activeDetent: frame.activeDetent,
      phase: frame.phase,
      progress: frame.progress,
    };
    const last = trace[trace.length - 1];
    if (last?.step === step && last?.mode === state.mode && last?.value === state.value && last?.visual === entry.visual) trace[trace.length - 1] = entry;
    else {
      trace.push(entry);
      if (trace.length > STEPS) trace.shift();
    }
    return step;
  };
  const renderAt = (tMs: number) => writeFrame(Number.isFinite(tMs) ? quantizeTime(tMs) : 0, true);
  const renderStep = (next: number) => writeFrame(Number.isFinite(next) ? Math.floor(next) : 0, true);
  win.__renderAt = renderAt;
  win.__render = renderStep;

  const clock = new DemoClock({
    durationSteps: MAX_STEP,
    loop: false,
    autoPlay: false,
    onStep: (next) => writeFrame(next, true),
    onState: ({ playing }) => {
      lab.dataset.labPlaying = playing ? "true" : "false";
      toggle.setAttribute("aria-pressed", playing ? "true" : "false");
      toggle.textContent = playing ? toggle.dataset.pauseLabel ?? toggle.textContent : toggle.dataset.playLabel ?? toggle.textContent;
    },
  });

  const pause = () => clock.pause();
  const play = () => {
    if (reduce.matches || staticStep !== null || !visible || document.hidden) return;
    if (step >= MAX_STEP) writeFrame(0, true);
    clock.play();
  };
  const updateTabThumb = () => {
    if (!tabThumb) return;
    const activeTab = tabs.find((tab) => tab.dataset.selectionTab === state.mode);
    if (!activeTab) return;
    const base = Math.max(1, tabThumb.offsetWidth);
    tabThumb.style.transform = `translate3d(${activeTab.offsetLeft}px, 0, 0) scaleX(${activeTab.offsetWidth / base})`;
  };
  function syncTabs(focus = false) {
    updateTabThumb();
    tabs.forEach((tab) => {
      const selected = tab.dataset.selectionTab === state.mode;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.selectionPanel !== state.mode;
    });
  }
  const cancelSpring = () => {
    if (springRaf) cancelAnimationFrame(springRaf);
    springRaf = 0;
    springLast = 0;
  };
  const springTick = (now: number) => {
    if (reduce.matches || state.mode !== "spring" || state.phase !== "settling") {
      springRaf = 0;
      return;
    }
    const dt = springLast ? clamp(now - springLast, 0, 50) : STEP_MS;
    springLast = now;
    const result = springStep({ q: visual, v: velocity, target: state.value, k: 800, c: 50, h: dt / 1000, reduced: false });
    visual = result.q;
    velocity = result.v;
    if (result.settled) {
      state = { ...state, phase: "idle" };
      springRaf = 0;
      springLast = 0;
    } else {
      springRaf = requestAnimationFrame(springTick);
    }
    syncForceUi();
    writeFrame(step);
  };
  const startSpring = () => {
    cancelSpring();
    if (reduce.matches || state.mode !== "spring") {
      visual = state.value;
      velocity = 0;
      state = { ...state, phase: "idle" };
      return;
    }
    state = { ...state, phase: "settling" };
    springRaf = requestAnimationFrame(springTick);
  };
  const selectMode = (next: SelectionMode, focus = false) => {
    pause();
    cancelSpring();
    state = { ...state, mode: next, activeDetent: null, phase: "idle", raw: state.value };
    visual = state.value;
    velocity = 0;
    lab.dataset.mode = next;
    syncTabs(focus);
    syncForceUi();
    writeFrame(step);
    setStatus(`${activeLabel()} · ${state.value}`);
  };
  const applyRaw = (raw: number, commit = false) => {
    pause();
    measureGeometry();
    state = reduceIntent(state, raw, { trackPx: geometryPx, range: 100 });
    if (commit) state = releaseIntent(state, { trackPx: geometryPx, range: 100 });
    if (state.mode === "spring") startSpring();
    else {
      visual = state.value;
      velocity = 0;
    }
    syncForceUi();
    writeFrame(step);
    if (commit) setStatus(`${activeLabel()} · ${state.value}`);
  };
  const commitNumber = () => {
    if (numberDraft === null) return;
    const raw = Number(numberDraft);
    numberDraft = null;
    if (!Number.isFinite(raw)) {
      number.value = String(state.value);
      setStatus(`${activeLabel()} · ${state.value}`);
      return;
    }
    applyRaw(raw, true);
    number.value = String(state.value);
  };

  tabs.forEach((tab, index) => {
    tab.disabled = false;
    tab.addEventListener("click", () => selectMode(tab.dataset.selectionTab as SelectionMode));
    tab.addEventListener("keydown", (event) => {
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      selectMode(tabs[next].dataset.selectionTab as SelectionMode, true);
    });
  });
  range.disabled = false;
  number.disabled = false;
  toggle.disabled = reduce.matches || staticStep !== null;
  reset.disabled = false;
  if (pour) pour.disabled = false;
  range.addEventListener("pointerdown", measureGeometry, { passive: true });
  range.addEventListener("keydown", measureGeometry);
  range.addEventListener("input", () => applyRaw(Number(range.value)));
  range.addEventListener("change", () => applyRaw(Number(range.value), true));
  number.addEventListener("input", () => {
    numberDraft = number.value;
  });
  number.addEventListener("blur", commitNumber);
  number.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitNumber();
    } else if (event.key === "Escape") {
      event.preventDefault();
      numberDraft = null;
      number.value = String(state.value);
    }
  });
  toggle.addEventListener("click", () => (clock.playing ? pause() : play()));
  reset.addEventListener("click", () => {
    pause();
    cancelSpring();
    state = initialState();
    visual = state.value;
    velocity = 0;
    step = DEFAULT_STEP;
    syncTabs(false);
    syncForceUi();
    writeFrame(step);
    setStatus(`${activeLabel()} · ${state.value}`);
  });
  pour?.addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("atlas:theme-toggle", { detail: { origin: pour } }));
  });
  lab.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, button, a, select, textarea, [contenteditable='true']")) return;
    if (event.code === "Space") {
      event.preventDefault();
      clock.playing ? pause() : play();
    } else if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      reset.click();
    }
  });
  const onSnapshot = (event: CustomEvent<{ active: boolean }>) => {
    if (event.detail.active) pause();
  };
  window.addEventListener("atlas:liquid-snapshot", onSnapshot as EventListener);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  const invalidateGeometry = () => {
    geometryPx = 600;
    updateTabThumb();
  };
  window.addEventListener("resize", invalidateGeometry, { passive: true });
  document.fonts?.ready.then(updateTabThumb).catch(() => {});
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting === true;
      lab.dataset.labVisible = visible ? "true" : "false";
      if (!visible) pause();
    });
    io.observe(lab);
  }
  const syncReduced = () => {
    state = { ...state, reducedMotion: reduce.matches };
    reducedNote?.toggleAttribute("hidden", !reduce.matches);
    toggle.disabled = reduce.matches || staticStep !== null;
    if (reduce.matches) {
      pause();
      cancelSpring();
      visual = state.value;
      velocity = 0;
      state = { ...state, phase: "idle" };
      writeFrame(step);
    }
  };
  reduce.addEventListener?.("change", syncReduced);
  syncReduced();
  if (boot) {
    state = { ...state, raw: boot.raw, value: boot.value, activeDetent: boot.activeDetent, phase: boot.phase };
    visual = boot.visual;
  }
  syncTabs(false);
  syncForceUi();
  writeFrame(step);
  lab.dataset.labReady = "true";
  win.__READY = true;
  win.__atlasSelectionLab = {
    getDiagnostics: () => ({
      step,
      mode: state.mode,
      force: state.value,
      raw: state.raw,
      value: state.value,
      visual: Number(visual.toFixed(6)),
      activeDetent: state.activeDetent,
      phase: state.phase,
      seed,
      playing: clock.playing,
      visible,
      reduced: reduce.matches,
      trace: trace.length,
    }),
  };

  return () => {
    pause();
    cancelSpring();
    clock.dispose();
    range.removeEventListener("pointerdown", measureGeometry);
    range.removeEventListener("keydown", measureGeometry);
    window.removeEventListener("resize", invalidateGeometry);
    window.removeEventListener("atlas:liquid-snapshot", onSnapshot as EventListener);
    reduce.removeEventListener?.("change", syncReduced);
  };
}
