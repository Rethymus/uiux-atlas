// Verify the V16 delivery archive and optionally regenerate its SHA-256 manifest.
// Usage: node scripts/verify-v16-archive.mjs [--write]
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const manifestPath = join(root, "out", "v16-evidence-manifest.json");
const writeMode = process.argv.includes("--write");
const failures = [];
let checks = 0;

const check = (name, ok, detail = "") => {
  checks += 1;
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures.push(`${name}${detail ? " — " + detail : ""}`);
};
const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const sha256 = (path) => createHash("sha256").update(readFileSync(join(root, path))).digest("hex");

const required = [
  "out/v16-check-all.log",
  "out/v16-check-demos-all.log",
  "out/v16-delivery-report.md",
  "out/v16-visual-review.md",
  "out/plan-v16.md",
  "out/design-study/23-precision-slider-lab.md",
  "out/demo-gate-baseline.json",
  "out/demo-gate-proof/demo-gate-summary.json",
  "out/selection-lab-proof/summary.json",
  "src/components/SelectionLab.astro",
  "src/components/HomeView.astro",
  "src/lib/selection-lab/model.mjs",
  "src/lib/selection-lab/model.d.mts",
  "src/lib/selection-lab/scene.ts",
  "src/lib/selection-lab/runtime.ts",
  "src/styles/selection-lab.css",
  "src/i18n/ui.ts",
  "scripts/check-precision-model.mjs",
  "scripts/check-selection-lab.mjs",
  "scripts/fixtures/precision-lab-trace.json",
  "scripts/lib/demo-recipes.mjs",
  "scripts/check-demos.mjs",
  "scripts/verify-v16-archive.mjs",
  "out/agent-surface-proof/summary.json",
  "out/nav-fx-proof/summary.json",
  "out/v14-recorder-proof/summary.json",
  "out/v14-a11y-proof/summary.json",
  "out/prompt-test/report.json",
  "out/prompt-test/v2-report.json",
  "dist/registry/graph.json",
  "public/registry/index.json",
  "skills/uiux-atlas/SKILL.md",
  "public/skills/uiux-atlas/SKILL.md",
  "README.md",
  "README.en.md",
  "docs/design-spec.md",
  "package.json",
];
for (const path of required) check(`required ${path}`, existsSync(join(root, path)));

const demo = readJson("out/demo-gate-proof/demo-gate-summary.json");
const baseline = readJson("out/demo-gate-baseline.json");
check("demo totals", demo.totals.entries === 247 && demo.totals.checked === 247 && demo.totals.passed === 247 && demo.totals.failed === 0 && demo.totals.harnessErrors === 0, JSON.stringify(demo.totals));
check("demo baseline empty", baseline.entries === 247 && Object.keys(baseline.failures).length === 0, JSON.stringify(baseline.failures));
check("demo recipe count", demo.stimulusCounts.recipe === 18, JSON.stringify(demo.stimulusCounts));

const selection = readJson("out/selection-lab-proof/summary.json");
check("selection lab", selection.checks === 37 && selection.failures.length === 0, `checks=${selection.checks}`);
check("selection determinism", [72, 216, 360, 520, 600, 719].every((step) => {
  const hashes = selection.hashes.map((row) => row[step]);
  return hashes.length === 3 && hashes.every((hash) => hash === hashes[0]);
}), JSON.stringify(selection.hashes));

const agent = readJson("out/agent-surface-proof/summary.json");
check("agent surface", agent.entries === 247 && agent.checks === 2600 && agent.failures.length === 0);
const nav = readJson("out/nav-fx-proof/summary.json");
check("nav fx", nav.checks === 15 && nav.failures.length === 0);
const recorder = readJson("out/v14-recorder-proof/summary.json");
check("recorder", recorder.checks === 17 && recorder.failures.length === 0);
const a11y = readJson("out/v14-a11y-proof/summary.json");
check("v14 browser a11y", a11y.checks === 91 && a11y.failures.length === 0);
const promptV2 = readJson("out/prompt-test/v2-report.json");
check("prompt v2", promptV2.checks.length === 94 && promptV2.checks.every((item) => item.ok));
const promptFixtures = readJson("out/prompt-test/report.json");
const states = Object.values(promptFixtures.entries).reduce((acc, entry) => ({ ...acc, [entry.state]: (acc[entry.state] ?? 0) + 1 }), {});
check("prompt fixture roster", states.verified === 4 && states.unverified === 243 && !states.verifying, JSON.stringify(states));

const graph = readJson("dist/registry/graph.json");
check("graph counts", graph.entryCount === 247 && graph.nodes.length === 262 && graph.edges.length === 597 && graph.recipes.length === 9 && graph.paths.length === 6);
check("registry count", readJson("public/registry/index.json").length === 54);
check("skill identity", sha256("skills/uiux-atlas/SKILL.md") === sha256("public/skills/uiux-atlas/SKILL.md"));

const rawLog = readFileSync(join(root, "out", "v16-check-all.log"), "utf8");
const log = rawLog.replace(/\x1b\[[0-9;]*m/g, "");
for (const marker of [
  "Result (398 files):",
  "- 0 errors",
  "- 0 warnings",
  "557 page(s) built",
  "check-precision-model: 13 checks, 0 failures",
  "check-selection-lab: 37 checks, 0 failures",
  "check-perf: PASS",
  "check-v14-a11y: 91 checks, 0 failures",
  "check-visual:PASS — 16 页全部通过视觉基线对比",
  "check-visual(--readme):PASS — 9 页全部通过 README 截图对比",
  "check-graph:PASS — 37 项断言全部通过",
  "test-mcp-server: PASS (39/39 assertions)",
  "check-demos:PASS — 相对基线无新增失败(基线内既有失败 0 条)",
]) check(`log marker ${marker}`, log.includes(marker));

const artifactPaths = [...required].sort((a, b) => a.localeCompare(b));
if (!writeMode) {
  check("manifest exists", existsSync(manifestPath));
  if (existsSync(manifestPath)) {
    const manifest = readJson("out/v16-evidence-manifest.json");
    check("manifest status", manifest.status === "pass" && manifest.failures.length === 0);
    check("manifest artifact count", manifest.artifacts.length === artifactPaths.length, `expected=${artifactPaths.length}, actual=${manifest.artifacts.length}`);
    for (const artifact of manifest.artifacts) {
      const path = artifact.path;
      check(`hash ${path}`, existsSync(join(root, path)) && sha256(path) === artifact.sha256);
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
      visualPages: 16,
      readmeScreenshots: 9,
      typecheckFiles,
      typecheckHints: 26,
      buildSeconds,
      precisionModelChecks: 13,
      selectionLabChecks: 37,
      interactionRecipes: 25,
      phaseAwareRecipes: 9,
      demoPassed: 247,
      demoFailures: 0,
      demoHarnessErrors: 0,
    },
    artifacts: artifactPaths.map((path) => ({ path, bytes: readFileSync(join(root, path)).length, sha256: sha256(path) })),
  };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`manifest written: ${relative(root, manifestPath)} (${manifest.artifacts.length} artifacts)`);
}

console.log(`\nverify-v16-archive: ${checks} checks, ${failures.length} failures`);
if (failures.length) process.exit(1);
