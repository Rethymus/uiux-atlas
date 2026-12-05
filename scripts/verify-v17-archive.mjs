// Verify the V17 delivery archive and optionally regenerate its SHA-256 manifest.
// Usage: node scripts/verify-v17-archive.mjs [--write]
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const manifestPath = join(root, "out", "v17-evidence-manifest.json");
const writeMode = process.argv.includes("--write");
const failures = [];
let checks = 0;

const check = (name, ok, detail = "") => {
  checks += 1;
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
};
const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const sha256 = (path) => createHash("sha256").update(readFileSync(join(root, path))).digest("hex");
const pngs = (dir) => readdirSync(join(root, dir)).filter((name) => name.endsWith(".png")).sort().map((name) => `${dir}/${name}`);

const required = [
  "out/v17-check-all.log",
  "out/v17-delivery-report.md",
  "out/v17-visual-review.md",
  "out/plan-v17.md",
  "out/specimen-bench-proof/summary.json",
  "out/selection-lab-proof/summary.json",
  "out/nav-fx-proof/summary.json",
  "out/v14-recorder-proof/summary.json",
  "out/v14-a11y-proof/summary.json",
  "out/agent-surface-proof/summary.json",
  "out/prompt-test/report.json",
  "out/prompt-test/v2-report.json",
  "out/demo-gate-baseline.json",
  "out/demo-gate-proof/demo-gate-summary.json",
  "dist/registry/palette.json",
  "dist/registry/graph.json",
  "public/registry/index.json",
  "src/components/CommandPalette.tsx",
  "src/components/PalettePanel.tsx",
  "src/components/SpecimenBench.tsx",
  "src/components/specimen-bench/Previews.tsx",
  "src/components/specimen-bench/recorder.ts",
  "src/components/HomeView.astro",
  "src/layouts/Base.astro",
  "src/data/specimens.ts",
  "src/lib/palette-types.ts",
  "src/lib/palette-search.mjs",
  "src/lib/palette-search.d.mts",
  "src/lib/specimen-bench.mjs",
  "src/lib/specimen-bench.d.mts",
  "src/lib/paletteData.ts",
  "src/pages/registry/palette.json.ts",
  "src/styles/specimen-bench.css",
  "src/styles/global.css",
  "src/i18n/ui.ts",
  "scripts/test-palette-search.mjs",
  "scripts/check-specimen-bench.mjs",
  "scripts/check-layout.mjs",
  "scripts/check-nav-fx.mjs",
  "scripts/check-visual.mjs",
  "scripts/verify-v17-archive.mjs",
  "README.md",
  "README.en.md",
  "docs/design-spec.md",
  "package.json",
  ...pngs("docs/visual-baseline"),
  ...pngs("docs/visual-baseline/specimen-bench"),
  ...pngs("docs/screenshots"),
];
for (const path of required) check(`required ${path}`, existsSync(join(root, path)));

const palette = readJson("dist/registry/palette.json");
check("palette index shape", palette.version === 1 && Array.isArray(palette.entries) && Array.isArray(palette.destinations) && Array.isArray(palette.actions), JSON.stringify({ version: palette.version, entries: palette.entries?.length, destinations: palette.destinations?.length, actions: palette.actions?.length }));
check("palette roster", palette.entries.length === 247 && palette.destinations.length === 18 && palette.actions.length === 2);
const specimenIds = ["materials/backdrop-filter", "motion/overlay-entrance", "motion/press-feedback", "components/slider-fill"];
check("four curated specimens", specimenIds.every((id) => palette.entries.find((item) => item.slug === id)?.specimenId === id));

const bench = readJson("out/specimen-bench-proof/summary.json");
check("specimen bench", bench.checks === 42 && bench.failures.length === 0, `checks=${bench.checks}`);
check("specimen recorder", bench.evidence?.recorderRuns?.length === 2 && bench.evidence.recorderRuns.every((run) => run.loop.durationSteps === 120 && run.loop.seed === 17 && run.clamped === 119));
check("specimen recorder pixel identity", JSON.stringify(bench.evidence?.recorderRuns?.[0]?.frames) === JSON.stringify(bench.evidence?.recorderRuns?.[1]?.frames));

const selection = readJson("out/selection-lab-proof/summary.json");
check("selection lab", selection.checks === 37 && selection.failures.length === 0, `checks=${selection.checks}`);
check("selection determinism", [72, 216, 360, 520, 600, 719].every((step) => {
  const hashes = selection.hashes.map((row) => row[step]);
  return hashes.length === 3 && hashes.every((hash) => hash === hashes[0]);
}));

const nav = readJson("out/nav-fx-proof/summary.json");
check("nav fx", nav.checks === 15 && nav.failures.length === 0);
const recorder = readJson("out/v14-recorder-proof/summary.json");
check("v14 recorder", recorder.checks === 17 && recorder.failures.length === 0);
const a11y = readJson("out/v14-a11y-proof/summary.json");
check("v14 browser a11y", a11y.checks === 91 && a11y.failures.length === 0);
const agent = readJson("out/agent-surface-proof/summary.json");
check("agent surface", agent.entries === 247 && agent.checks === 2600 && agent.failures.length === 0);
const promptV2 = readJson("out/prompt-test/v2-report.json");
check("prompt v2", promptV2.checks.length === 94 && promptV2.checks.every((item) => item.ok));
const promptFixtures = readJson("out/prompt-test/report.json");
const states = Object.values(promptFixtures.entries).reduce((acc, entry) => ({ ...acc, [entry.state]: (acc[entry.state] ?? 0) + 1 }), {});
check("prompt fixture roster", states.verified === 4 && states.unverified === 243 && !states.verifying, JSON.stringify(states));

const demo = readJson("out/demo-gate-proof/demo-gate-summary.json");
const baseline = readJson("out/demo-gate-baseline.json");
check("demo totals", demo.totals.entries === 247 && demo.totals.checked === 247 && demo.totals.passed === 247 && demo.totals.failed === 0 && demo.totals.harnessErrors === 0, JSON.stringify(demo.totals));
check("demo baseline empty", baseline.entries === 247 && Object.keys(baseline.failures).length === 0);

const graph = readJson("dist/registry/graph.json");
check("graph counts", graph.entryCount === 247 && graph.nodes.length === 262 && graph.edges.length === 597 && graph.recipes.length === 9 && graph.paths.length === 6);
check("registry count", readJson("public/registry/index.json").length === 54);
check("visual roster", pngs("docs/visual-baseline").length === 20 && pngs("docs/visual-baseline/specimen-bench").length === 7 && pngs("docs/screenshots").length === 9);

for (const rel of ["dist/index.html", "dist/en/index.html"]) {
  const html = readFileSync(join(root, rel), "utf8");
  const nav = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)?.[0] ?? "";
  const heroAt = html.indexOf('class="hero"');
  const bentoAt = html.indexOf('class="bento"');
  const labAt = html.indexOf("data-selection-lab");
  check(`home structure ${rel}`, (nav.match(/<a href=/g) ?? []).length === 11 && (html.match(/<astro-island\b/g) ?? []).length === 1 && heroAt >= 0 && bentoAt > heroAt && labAt > bentoAt);
}
const v17Source = [
  "src/components/CommandPalette.tsx",
  "src/components/PalettePanel.tsx",
  "src/components/SpecimenBench.tsx",
  "src/components/specimen-bench/Previews.tsx",
  "src/components/specimen-bench/recorder.ts",
  "src/lib/specimen-bench.mjs",
  "src/lib/palette-search.mjs",
].map((path) => readFileSync(join(root, path), "utf8")).join("\n");
check("no new storage or tracking", !/localStorage|sessionStorage|indexedDB|document\.cookie|sendBeacon|gtag\(|analytics/.test(v17Source));
check("recorder namespace isolated", v17Source.includes("__ATLAS_BENCH__") && !v17Source.includes('has("rec")'));

const rawLog = readFileSync(join(root, "out", "v17-check-all.log"), "utf8");
const log = rawLog.replace(/\x1b\[[0-9;]*m/g, "");
for (const marker of [
  "Result (410 files):",
  "- 0 errors",
  "- 0 warnings",
  "557 page(s) built",
  "test-palette-search: 11/11 checks passed",
  "check-specimen-bench: 42/42 checks passed",
  "check-selection-lab: 37 checks, 0 failures",
  "check-perf: PASS",
  "结论:73/73 项布局结构不变量达标",
  "check-nav-fx: 15 checks, 0 failures",
  "check-v14-a11y: 91 checks, 0 failures",
  "check-visual:PASS — 20 页全部通过视觉基线对比",
  "check-visual(--readme):PASS — 9 页全部通过 README 截图对比",
  "check-graph:PASS — 37 项断言全部通过",
  "test-mcp-server: PASS (39/39 assertions)",
  "check-demos:PASS — 相对基线无新增失败(基线内既有失败 0 条)",
]) check(`log marker ${marker}`, log.includes(marker));

const artifactPaths = [...new Set(required)].sort((a, b) => a.localeCompare(b));
if (!writeMode) {
  check("manifest exists", existsSync(manifestPath));
  if (existsSync(manifestPath)) {
    const manifest = readJson("out/v17-evidence-manifest.json");
    check("manifest status", manifest.status === "pass" && manifest.failures.length === 0);
    check("manifest artifact count", manifest.artifacts.length === artifactPaths.length, `expected=${artifactPaths.length}, actual=${manifest.artifacts.length}`);
    for (const artifact of manifest.artifacts) {
      check(`hash ${artifact.path}`, existsSync(join(root, artifact.path)) && sha256(artifact.path) === artifact.sha256);
    }
  }
} else {
  const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
  const typecheckFiles = Number(log.match(/Result \((\d+) files\):/)?.[1] ?? 0);
  const buildSeconds = Number(log.match(/557 page\(s\) built in ([\d.]+)s/)?.[1] ?? 0);
  const manifest = {
    generatedAt: new Date().toISOString(),
    head,
    status: failures.length ? "fail" : "pass",
    checks,
    failures,
    summary: {
      entries: 247,
      components: 54,
      motion: 49,
      htmlPages: 557,
      bilingualEntryPages: 494,
      registryItems: 54,
      recipes: 9,
      paths: 6,
      recommendations: 741,
      graphNodes: 262,
      graphEdges: 597,
      visualPages: 20,
      interactiveVisualPages: 7,
      readmeScreenshots: 9,
      typecheckFiles,
      typecheckHints: 26,
      buildSeconds,
      paletteSearchChecks: 11,
      specimenBenchChecks: 42,
      selectionLabChecks: 37,
      demoPassed: 247,
      demoFailures: 0,
      demoHarnessErrors: 0,
    },
    artifacts: artifactPaths.map((path) => ({ path, bytes: readFileSync(join(root, path)).length, sha256: sha256(path) })),
  };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`manifest written: ${relative(root, manifestPath)} (${manifest.artifacts.length} artifacts)`);
}

console.log(`\nverify-v17-archive: ${checks} checks, ${failures.length} failures`);
if (failures.length) process.exit(1);
