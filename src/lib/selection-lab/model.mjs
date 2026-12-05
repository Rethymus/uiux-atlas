export const DEFAULT_FORCE = 56;
export const DEFAULT_STOPS = Object.freeze([0, 20, 40, 60, 80, 100]);

export function clamp(value, min = 0, max = 100) {
  if (Number.isNaN(value)) return min;
  if (value === Number.POSITIVE_INFINITY) return max;
  if (value === Number.NEGATIVE_INFINITY) return min;
  return Math.min(max, Math.max(min, value));
}

function decimalPlaces(value) {
  const text = String(value);
  if (text.includes("e-")) return Number(text.split("e-")[1]);
  return text.includes(".") ? text.split(".")[1].length : 0;
}

export function quantize(value, step = 1, min = 0) {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeValue = Number.isFinite(value) ? value : safeMin;
  const precision = Math.min(12, Math.max(decimalPlaces(safeStep), decimalPlaces(safeMin)));
  const units = (safeValue - safeMin) / safeStep;
  const snapped = safeMin + Math.round(units + Math.sign(units) * 1e-10) * safeStep;
  return Number(snapped.toFixed(precision));
}

export function nearestStop(value, stops = DEFAULT_STOPS) {
  const list = Array.isArray(stops) && stops.length ? stops.filter(Number.isFinite) : DEFAULT_STOPS;
  const safeValue = Number.isFinite(value) ? value : 0;
  return list.reduce((best, stop) => (Math.abs(stop - safeValue) < Math.abs(best - safeValue) ? stop : best), list[0]);
}

export function detentRadii(trackPx, range = 100, stops = DEFAULT_STOPS) {
  const usable = Number.isFinite(trackPx) && trackPx > 0 ? trackPx : 1;
  const safeRange = Number.isFinite(range) && range > 0 ? range : 100;
  const list = Array.isArray(stops) && stops.length > 1 ? stops.filter(Number.isFinite) : DEFAULT_STOPS;
  const spacing = Math.min(...list.slice(1).map((stop, index) => stop - list[index]));
  const enter = Math.min((6 / usable) * safeRange, spacing / 3);
  return {
    enter,
    exit: (10 / usable) * safeRange,
    release: (12 / usable) * safeRange,
  };
}

function baseState(state) {
  return {
    mode: ["direct", "detent", "spring"].includes(state?.mode) ? state.mode : "direct",
    raw: Number.isFinite(state?.raw) ? state.raw : 0,
    value: Number.isFinite(state?.value) ? state.value : 0,
    activeDetent: Number.isFinite(state?.activeDetent) ? state.activeDetent : null,
    phase: ["idle", "interacting", "settling"].includes(state?.phase) ? state.phase : "idle",
    reducedMotion: state?.reducedMotion === true,
  };
}

export function reduceIntent(state, raw, geometry = {}) {
  const current = baseState(state);
  const safeRaw = clamp(Number.isFinite(raw) ? raw : current.raw);
  if (current.mode !== "detent") {
    return { ...current, raw: safeRaw, value: quantize(safeRaw), activeDetent: null, phase: "interacting" };
  }

  const radii = detentRadii(geometry.trackPx, geometry.range);
  const nearest = nearestStop(safeRaw);
  let activeDetent = current.activeDetent;
  if (activeDetent !== null && Math.abs(safeRaw - activeDetent) >= radii.exit) activeDetent = null;
  if (activeDetent === null && Math.abs(safeRaw - nearest) <= radii.enter) activeDetent = nearest;
  return {
    ...current,
    raw: safeRaw,
    value: activeDetent ?? quantize(safeRaw),
    activeDetent,
    phase: "interacting",
  };
}

export function releaseIntent(state, geometry = {}) {
  const current = baseState(state);
  if (current.mode !== "detent") {
    return { ...current, value: quantize(current.raw), activeDetent: null, phase: "idle" };
  }
  const radii = detentRadii(geometry.trackPx, geometry.range);
  const nearest = nearestStop(current.raw);
  const value = current.activeDetent ?? (Math.abs(current.raw - nearest) <= radii.release ? nearest : quantize(current.raw));
  return { ...current, raw: value, value, activeDetent: null, phase: "idle" };
}

export function springStep({ q, v, target, k = 800, c = 50, h = 1 / 120, reduced = false }) {
  const safeTarget = clamp(Number.isFinite(target) ? target : 0);
  if (reduced) return { q: safeTarget, v: 0, settled: true, substeps: 0 };
  const safeQ = clamp(Number.isFinite(q) ? q : 0);
  const safeV = Number.isFinite(v) ? v : 0;
  const safeK = Number.isFinite(k) && k > 0 ? k : 800;
  const safeC = Number.isFinite(c) && c >= 0 ? c : 50;
  const safeH = clamp(Number.isFinite(h) ? h : 0, 0, 0.05);
  const substeps = Math.max(1, Math.ceil(safeH / (1 / 120)));
  const dt = safeH / substeps;
  let nextQ = safeQ;
  let nextV = safeV;
  for (let i = 0; i < substeps; i += 1) {
    const acceleration = safeK * (safeTarget - nextQ) - safeC * nextV;
    nextV += acceleration * dt;
    nextQ += nextV * dt;
    if (nextQ <= 0 && nextV < 0) nextV = 0;
    if (nextQ >= 100 && nextV > 0) nextV = 0;
    nextQ = clamp(nextQ);
  }
  const settled = Math.abs(nextQ - safeTarget) <= 0.1 && Math.abs(nextV) <= 1;
  return {
    q: Number(nextQ.toFixed(6)),
    v: Number(nextV.toFixed(6)),
    settled,
    substeps: safeH > 0 ? substeps : 0,
  };
}

export function springAt({ from = 0, target = 0, elapsedMs = 0, k = 800, c = 50, hz = 60, reduced = false }) {
  const safeTarget = clamp(Number.isFinite(target) ? target : 0);
  if (reduced) return { q: safeTarget, v: 0, settled: true, substeps: 0 };
  const fps = Number.isFinite(hz) && hz > 0 ? hz : 60;
  const frames = Math.max(0, Math.floor((Number.isFinite(elapsedMs) ? elapsedMs : 0) / (1000 / fps)));
  let result = { q: clamp(Number.isFinite(from) ? from : 0), v: 0, settled: false, substeps: 0 };
  for (let i = 0; i < frames; i += 1) {
    result = springStep({ q: result.q, v: result.v, target: safeTarget, k, c, h: 1 / fps, reduced: false });
    if (result.settled) break;
  }
  return result;
}
