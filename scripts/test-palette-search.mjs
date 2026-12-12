import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { matchItems, normalizePaletteIndex, paletteItemsFromIndex } from "../src/lib/palette-search.mjs";
import { benchReducer, composeBenchPrompt, createBenchState, hasSharedDuration, promptHash } from "../src/lib/specimen-bench.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const checks = [];
const check = (name, fn) => {
  try {
    fn();
    checks.push({ name, ok: true });
    console.log(`  [PASS] ${name}`);
  } catch (error) {
    checks.push({ name, ok: false, error: String(error) });
    console.log(`  [FAIL] ${name} — ${error instanceof Error ? error.message : String(error)}`);
  }
};

const specimens = [
  { entryId: "materials/backdrop-filter", min: 0, max: 40, step: 1, defaultValue: 20, unit: "px", controlLabel: { zh: "模糊", en: "Blur" }, summary: { zh: "背景", en: "Backdrop" }, related: { recipe: "glass-card-pro" } },
  { entryId: "motion/overlay-entrance", min: 100, max: 600, step: 20, defaultValue: 200, unit: "ms", controlLabel: { zh: "入场", en: "Entrance" }, summary: { zh: "浮层", en: "Overlay" }, related: { path: "path-motion-fundamentals" } },
  { entryId: "motion/press-feedback", min: 0, max: 400, step: 10, defaultValue: 120, unit: "ms", controlLabel: { zh: "释放", en: "Release" }, summary: { zh: "按压", en: "Press" }, related: {} },
  { entryId: "components/slider-fill", min: 10, max: 28, step: 2, defaultValue: 20, unit: "px", controlLabel: { zh: "拇指", en: "Thumb" }, summary: { zh: "滑杆", en: "Slider" }, related: {} },
];

const items = [
  { slug: "materials/backdrop-filter", name: "Backdrop Filter", nameZh: "背景滤镜", aliases: ["毛玻璃"], category: "materials", star: 3, kind: "entry" },
  { slug: "styles/glassmorphism", name: "Glassmorphism", nameZh: "玻璃拟态", aliases: ["Frosted Glass"], category: "styles", star: 3, kind: "entry" },
  { slug: "recipe:glass-card-pro", name: "Glass Card Pro", nameZh: "玻璃卡片", aliases: [], category: "resources", star: 3, kind: "destination", group: "recipes" },
  { slug: "components/slider-fill", name: "Native Slider Fill", nameZh: "原生滑杆", aliases: [], category: "components", star: 3, kind: "entry" },
];

check("index shape rejects legacy arrays and malformed objects", () => {
  assert.throws(() => normalizePaletteIndex([]));
  assert.throws(() => normalizePaletteIndex({ version: 2, entries: [], destinations: [], actions: [] }));
  assert.deepEqual(normalizePaletteIndex({ version: 1, entries: [], destinations: [], actions: [] }), { version: 1, entries: [], destinations: [], actions: [] });
});

check("subsequence matches English, Chinese and aliases", () => {
  assert.equal(matchItems(items, "bdf", "subsequence", "en", 12)[0].slug, "materials/backdrop-filter");
  assert.equal(matchItems(items, "背景", "subsequence", "zh", 12)[0].slug, "materials/backdrop-filter");
  assert.equal(matchItems(items, "毛玻璃", "subsequence", "zh", 12)[0].slug, "materials/backdrop-filter");
});

check("prefix mode is stricter than subsequence", () => {
  assert.deepEqual(matchItems(items, "glass", "prefix", "en", 12).map((item) => item.slug), ["styles/glassmorphism", "recipe:glass-card-pro"]);
  assert.deepEqual(matchItems(items, "bdf", "prefix", "en", 12), []);
});

check("exact entry ids are searchable in both locales", () => {
  assert.equal(matchItems(items, "slider-fill", "subsequence", "en", 12)[0]?.slug, "components/slider-fill");
  assert.equal(matchItems(items, "components/slider-fill", "prefix", "en", 12)[0]?.slug, "components/slider-fill");
});

check("empty query preserves curated order and applies limit", () => {
  assert.deepEqual(matchItems(items, "", "subsequence", "en", 2).map((item) => item.slug), ["materials/backdrop-filter", "styles/glassmorphism"]);
});

check("ranking ties are stable by kind, star and slug", () => {
  const tied = [
    { slug: "z/entry", name: "Glass", aliases: [], category: "styles", star: 3, kind: "entry" },
    { slug: "a/entry", name: "Glass", aliases: [], category: "styles", star: 3, kind: "entry" },
    { slug: "recipe:glass", name: "Glass", aliases: [], category: "resources", star: 3, kind: "destination" },
  ];
  assert.deepEqual(matchItems(tied, "glass", "prefix", "en", 10).map((item) => item.slug), ["a/entry", "z/entry", "recipe:glass"]);
});

check("built palette index is versioned and includes four specimens", () => {
  const index = normalizePaletteIndex(JSON.parse(readFileSync(join(root, "dist/registry/palette.json"), "utf8")));
  assert.equal(index.version, 1);
  assert.equal(index.entries.length, 258);
  assert.ok(index.destinations.length >= 15);
  assert.ok(index.actions.length >= 2);
  const flat = paletteItemsFromIndex(index);
  assert.equal(flat[0].kind, "entry");
  for (const id of ["materials/backdrop-filter", "motion/overlay-entrance", "motion/press-feedback", "components/slider-fill"]) {
    assert.equal(flat.find((item) => item.slug === id)?.specimenId, id);
  }
});

check("bench pins at most three and ignores duplicates without mutation", () => {
  let state = createBenchState(specimens);
  state = benchReducer(state, { type: "pin", id: specimens[0].entryId }, specimens);
  state = benchReducer(state, { type: "pin", id: specimens[1].entryId }, specimens);
  state = benchReducer(state, { type: "pin", id: specimens[2].entryId }, specimens);
  const before = structuredClone(state);
  state = benchReducer(state, { type: "pin", id: specimens[3].entryId }, specimens);
  assert.deepEqual(state, before);
  state = benchReducer(state, { type: "pin", id: specimens[0].entryId }, specimens);
  assert.deepEqual(state, before);
});

check("preview values survive pinning and quantize to range", () => {
  let state = createBenchState(specimens);
  state = benchReducer(state, { type: "set-value", id: "materials/backdrop-filter", value: 23.4 }, specimens);
  state = benchReducer(state, { type: "pin", id: "materials/backdrop-filter" }, specimens);
  assert.equal(state.values["materials/backdrop-filter"], 23);
  state = benchReducer(state, { type: "set-value", id: "materials/backdrop-filter", value: 23.4 }, specimens);
  assert.equal(state.values["materials/backdrop-filter"], 23);
  state = benchReducer(state, { type: "set-value", id: "materials/backdrop-filter", value: 999 }, specimens);
  assert.equal(state.values["materials/backdrop-filter"], 40);
});

check("shared duration appears only when both motion specimens are pinned", () => {
  let state = createBenchState(specimens);
  state = benchReducer(state, { type: "pin", id: "motion/overlay-entrance" }, specimens);
  assert.equal(hasSharedDuration(state), false);
  state = benchReducer(state, { type: "set-shared-duration", value: 300 }, specimens);
  assert.equal(state.values["motion/overlay-entrance"], 200);
  state = benchReducer(state, { type: "pin", id: "motion/press-feedback" }, specimens);
  assert.equal(hasSharedDuration(state), true);
  state = benchReducer(state, { type: "set-shared-duration", value: 300 }, specimens);
  assert.equal(state.values["motion/overlay-entrance"], 300);
  assert.equal(state.values["motion/press-feedback"], 300);
});

check("prompt is deterministic, ordered and hash-stable", () => {
  let state = createBenchState(specimens);
  state = benchReducer(state, { type: "pin", id: "motion/press-feedback" }, specimens);
  state = benchReducer(state, { type: "pin", id: "materials/backdrop-filter" }, specimens);
  state = benchReducer(state, { type: "set-value", id: "materials/backdrop-filter", value: 28 }, specimens);
  const a = composeBenchPrompt("en", state, specimens);
  const b = composeBenchPrompt("en", state, specimens);
  assert.equal(a, b);
  assert.equal(promptHash(a), promptHash(b));
  assert.ok(a.indexOf("motion/press-feedback") < a.indexOf("materials/backdrop-filter"));
  assert.match(a, /28px/);
  assert.match(a, /44×44/);
});

const failed = checks.filter((item) => !item.ok);
console.log(`\ntest-palette-search: ${checks.length - failed.length}/${checks.length} checks passed`);
if (failed.length) process.exit(1);
