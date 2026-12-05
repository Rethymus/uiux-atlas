// Verify the V14 delivery archive and optionally regenerate its SHA-256 manifest.
// Usage: node scripts/verify-v14-archive.mjs [--write]
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const manifestPath = join(root, "out", "v14-evidence-manifest.json");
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
const listPng = (dir) => readdirSync(join(root, dir)).filter((name) => name.endsWith(".png")).sort();

const required = [
  "out/v14-check-all.log",
  "out/v14-delivery-report.md",
  "out/plan-v14.md",
  "out/v14-visual-review.md",
  "out/design-study/22-uberdesigner-frontier.md",
  "out/demo-gate-baseline.json",
  "out/demo-gate-proof/demo-gate-summary.json",
  "out/agent-surface-proof/summary.json",
  "out/selection-lab-proof/summary.json",
  "out/nav-fx-proof/summary.json",
  "out/v14-recorder-proof/summary.json",
  "out/v14-a11y-proof/summary.json",
  "out/prompt-test/report.json",
  "out/prompt-test/v2-report.json",
  "dist/registry/graph.json",
  "public/registry/index.json",
  "skills/uiux-atlas/SKILL.md",
  "public/skills/uiux-atlas/SKILL.md",
  "src/components/SelectionLab.astro",
  "src/lib/selection-lab/scene.ts",
  "src/lib/selection-lab/runtime.ts",
  "src/lib/site-fx/nav-indicator.ts",
  "src/lib/site-fx/pointer-guide.ts",
  "src/lib/prompt-v2.mjs",
  "src/lib/dtcg.ts",
  "src/lib/demo-kit/deterministic-recorder.ts",
  "scripts/check-selection-lab.mjs",
  "scripts/check-nav-fx.mjs",
  "scripts/check-v14-recorders.mjs",
  "scripts/check-v14-a11y.mjs",
  "scripts/verify-prompt-v2.mjs",
  "scripts/verify-agent-surface.mjs",
  "scripts/verify-v14-archive.mjs",
];
for (const path of required) check(`required ${path}`, existsSync(join(root, path)));

const demo = readJson("out/demo-gate-proof/demo-gate-summary.json");
const baseline = readJson("out/demo-gate-baseline.json");
const expectedFailures = Object.fromEntries(demo.entries.filter((entry) => !entry.ok).map((entry) => [entry.id, [...entry.reasons].sort()]));
check("demo totals", demo.totals.entries === 247 && demo.totals.checked === 247 && demo.totals.passed === 216 && demo.totals.failed === 31 && demo.totals.harnessErrors === 0, JSON.stringify(demo.totals));
check("demo reason counts", demo.reasonCounts["stage-no-change"] === 31 && Object.keys(demo.reasonCounts).length === 1, JSON.stringify(demo.reasonCounts));
check("baseline matches full run", baseline.entries === 247 && JSON.stringify(baseline.failures) === JSON.stringify(expectedFailures), `entries=${baseline.entries}, failures=${Object.keys(baseline.failures).length}`);

const agent = readJson("out/agent-surface-proof/summary.json");
check("agent surface", agent.entries === 247 && agent.checks === 2600 && agent.failures.length === 0, JSON.stringify({ entries: agent.entries, checks: agent.checks, failures: agent.failures.length }));
const selection = readJson("out/selection-lab-proof/summary.json");
check("selection lab", selection.checks === 21 && selection.failures.length === 0);
const nav = readJson("out/nav-fx-proof/summary.json");
check("nav fx", nav.checks === 15 && nav.failures.length === 0);
const recorder = readJson("out/v14-recorder-proof/summary.json");
check("recorder", recorder.checks === 17 && recorder.failures.length === 0);
const a11y = readJson("out/v14-a11y-proof/summary.json");
check("v14 browser a11y", a11y.checks === 91 && a11y.failures.length === 0);
const promptV2 = readJson("out/prompt-test/v2-report.json");
check("prompt v2", promptV2.checks.length === 94 && promptV2.checks.every((item) => item.ok), `checks=${promptV2.checks.length}`);
const promptFixtures = readJson("out/prompt-test/report.json");
const states = Object.values(promptFixtures.entries).reduce((acc, entry) => ({ ...acc, [entry.state]: (acc[entry.state] ?? 0) + 1 }), {});
check("prompt fixture roster", states.verified === 4 && states.unverified === 243 && !states.verifying, JSON.stringify(states));
for (const fixture of ["glassmorphism", "slot-spring", "login-form-mascot", "pointer-guide-expression"]) {
  check(`prompt fixture ${fixture}`, existsSync(join(root, "out", "prompt-test", `${fixture}.html`)));
}

const graph = readJson("dist/registry/graph.json");
check("graph counts", graph.entryCount === 247 && graph.nodes.length === 262 && graph.edges.length === 597 && graph.recipes.length === 9 && graph.paths.length === 6, JSON.stringify({ entryCount: graph.entryCount, nodes: graph.nodes.length, edges: graph.edges.length, recipes: graph.recipes.length, paths: graph.paths.length }));
const registry = readJson("public/registry/index.json");
check("registry count", registry.length === 54, `items=${registry.length}`);
check("skill identity", sha256("skills/uiux-atlas/SKILL.md") === sha256("public/skills/uiux-atlas/SKILL.md"));

const visual = listPng("docs/visual-baseline");
const screenshots = listPng("docs/screenshots");
check("visual baseline roster", visual.length === 16, `pages=${visual.length}`);
check("README screenshot roster", screenshots.length === 9, `pages=${screenshots.length}`);
const log = readFileSync(join(root, "out", "v14-check-all.log"), "utf8");
for (const marker of [
  "Result (393 files):",
  "557 page(s) built",
  "check-visual:PASS — 16 页全部通过视觉基线对比",
  "check-visual(--readme):PASS — 9 页全部通过 README 截图对比",
  "check-graph:PASS — 37 项断言全部通过",
  "test-mcp-server: PASS (39/39 assertions)",
  "check-demos:PASS — 相对基线无新增失败(基线内既有失败 31 条)",
]) check(`log marker ${marker}`, log.includes(marker));

const artifactPaths = [
  ...required,
  "README.md",
  "README.en.md",
  "docs/design-spec.md",
  "docs/mcp-setup.md",
  "package.json",
  "out/visual-fail/README.md",
  ...visual.map((name) => `docs/visual-baseline/${name}`),
  ...screenshots.map((name) => `docs/screenshots/${name}`),
].sort((a, b) => a.localeCompare(b));

if (!writeMode) {
  check("manifest exists", existsSync(manifestPath));
  if (existsSync(manifestPath)) {
    const manifest = readJson("out/v14-evidence-manifest.json");
    check("manifest status", manifest.status === "pass" && manifest.failures.length === 0);
    check("manifest artifact count", manifest.artifacts.length === artifactPaths.length, `expected=${artifactPaths.length}, actual=${manifest.artifacts.length}`);
    for (const artifact of manifest.artifacts) {
      const path = artifact.path;
      const ok = existsSync(join(root, path)) && sha256(path) === artifact.sha256;
      check(`hash ${path}`, ok);
    }
  }
} else {
  const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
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
      demoPassed: 216,
      demoPreExistingFailures: 31,
      demoNewFailures: 0,
      demoHarnessErrors: 0,
    },
    artifacts: artifactPaths.map((path) => ({ path, bytes: readFileSync(join(root, path)).length, sha256: sha256(path) })),
  };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`manifest written: ${relative(root, manifestPath)} (${manifest.artifacts.length} artifacts)`);
}

console.log(`\nverify-v14-archive: ${checks} checks, ${failures.length} failures`);
if (failures.length) process.exit(1);
