import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_FORCE,
  DEFAULT_STOPS,
  clamp,
  detentRadii,
  nearestStop,
  quantize,
  reduceIntent,
  releaseIntent,
  springAt,
  springStep,
} from "../src/lib/selection-lab/model.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fixture = JSON.parse(readFileSync(join(root, "scripts/fixtures/precision-lab-trace.json"), "utf8"));
let checks = 0;
const check = (name, fn) => {
  fn();
  checks += 1;
  console.log(`  [PASS] ${name}`);
};

check("clamp finite bounds", () => {
  assert.equal(clamp(Number.NaN), 0);
  assert.equal(clamp(Number.POSITIVE_INFINITY), 100);
  assert.equal(clamp(Number.NEGATIVE_INFINITY), 0);
  assert.equal(clamp(42), 42);
});
check("quantize min-anchored decimal", () => {
  assert.equal(quantize(41.4, 1), 41);
  assert.equal(quantize(0.35, 0.1, 0), 0.4);
  assert.equal(quantize(1.35, 0.1, 1), 1.4);
});
check("nearest stop endpoints", () => {
  assert.equal(nearestStop(-10), 0);
  assert.equal(nearestStop(99), 100);
  assert.equal(nearestStop(31), 40);
});
check("detent radii scale and spacing guard", () => {
  const radii = detentRadii(600, 100);
  assert.ok(Math.abs(radii.enter - 1) < 1e-9);
  assert.ok(Math.abs(radii.exit - (10 / 6)) < 1e-9);
  assert.ok(Math.abs(radii.release - 2) < 1e-9);
  const dense = detentRadii(30, 100, [0, 1, 2]);
  assert.ok(dense.enter <= 1 / 3);
});
check("fixture direct and spring canonical values", () => {
  for (const item of fixture.cases) {
    const state = reduceIntent({ mode: item.mode, raw: 0, value: 0, activeDetent: null, phase: "idle", reducedMotion: true }, item.raw, fixture.geometry);
    assert.equal(state.value, item.expected, item.id);
    assert.equal(state.phase, "interacting", item.id);
  }
});
check("detent hysteresis sequence", () => {
  let state = { mode: "detent", raw: 0, value: 0, activeDetent: null, phase: "idle", reducedMotion: true };
  for (const item of fixture.detentSequence) {
    state = reduceIntent(state, item.raw, fixture.geometry);
    assert.equal(state.value, item.expectedValue);
    assert.equal(state.activeDetent, item.expectedActive);
    if (item.release) {
      state = releaseIntent(state, fixture.geometry);
      assert.equal(state.value, item.expectedAfterRelease);
    }
  }
});
check("detent band does not chatter", () => {
  let state = reduceIntent({ mode: "detent", raw: 0, value: 0, activeDetent: null, phase: "idle", reducedMotion: false }, 18.5, fixture.geometry);
  for (const raw of [19, 19.5, 20, 20.5, 21, 21.4]) {
    state = reduceIntent(state, raw, fixture.geometry);
    assert.equal(state.activeDetent, 20);
    assert.equal(state.value, 20);
  }
});
check("spring settles inside budget", () => {
  const result = springAt({ from: fixture.spring.from, target: fixture.spring.target, elapsedMs: fixture.spring.maxMs, k: fixture.spring.k, c: fixture.spring.c, reduced: false });
  assert.equal(result.settled, true);
  assert.ok(Math.abs(result.q - fixture.spring.target) <= fixture.spring.tolerance);
  assert.ok(result.q >= 0 && result.q <= 100);
});
check("spring frame-rate independence", () => {
  const outputs = [30, 60, 120].map((fps) => springAt({ from: 0, target: 100, elapsedMs: 500, k: 800, c: 50, hz: fps, reduced: false }).q);
  assert.ok(Math.max(...outputs) - Math.min(...outputs) <= 0.1, outputs.join(","));
});
check("spring pathological deltas stay finite", () => {
  for (const h of [0, 10, 1e9]) {
    const result = springStep({ q: 20, v: 5, target: 80, k: 800, c: 50, h, reduced: false });
    assert.ok(Number.isFinite(result.q) && Number.isFinite(result.v));
    assert.ok(result.q >= 0 && result.q <= 100);
  }
});
check("reduced spring has zero substeps", () => {
  const result = springStep({ q: 20, v: 5, target: 80, k: 800, c: 50, h: 1 / 60, reduced: true });
  assert.deepEqual(result, { q: 80, v: 0, settled: true, substeps: 0 });
});
check("deterministic trace bytes", () => {
  const run = () => JSON.stringify(fixture.detentSequence.map((item) => reduceIntent({ mode: "detent", raw: 0, value: 0, activeDetent: null, phase: "idle", reducedMotion: false }, item.raw, fixture.geometry)));
  assert.equal(run(), run());
});
check("public defaults", () => {
  assert.equal(DEFAULT_FORCE, 56);
  assert.deepEqual(DEFAULT_STOPS, [0, 20, 40, 60, 80, 100]);
});

console.log(`\ncheck-precision-model: ${checks} checks, 0 failures`);
