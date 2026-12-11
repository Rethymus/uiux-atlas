// Generate the reproducible V18 debt ledger from source content and verification artifacts.
// Usage: node scripts/generate-v18-debt-ledger.mjs
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_CAPTURE_MANIFEST } from "../src/lib/interaction-contract.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const entriesRoot = join(root, "src", "content", "entries");
const outputPath = join(root, "out", "v18-debt-ledger.json");
const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const sha256 = (path) => createHash("sha256").update(readFileSync(join(root, path))).digest("hex");

const entries = [];
for (const categoryEntry of readdirSync(entriesRoot, { withFileTypes: true })) {
  if (!categoryEntry.isDirectory()) continue;
  const category = categoryEntry.name;
  const categoryDir = join(entriesRoot, category);
  for (const slug of readdirSync(categoryDir).sort()) {
    const schemaPath = join(categoryDir, slug, "schema.json");
    if (!existsSync(schemaPath)) continue;
    const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
    entries.push({ id: `${category}/${slug}`, category, slug, schema });
  }
}

const graph = readJson("dist/registry/graph.json");
const promptReport = readJson("out/prompt-test/report.json");
const promptStates = Object.values(promptReport.entries).reduce((acc, item) => {
  acc[item.state] = (acc[item.state] ?? 0) + 1;
  return acc;
}, {});

const reachable = new Set();
for (const recipe of graph.recipes ?? []) {
  for (const item of recipe.combines ?? []) if (item.id) reachable.add(item.id);
}
for (const path of graph.paths ?? []) {
  for (const step of path.steps ?? []) if (step.kind === "entry" && step.id) reachable.add(step.id);
}

let verifyOutput = "";
const verifyResult = spawnSync(process.execPath, ["scripts/verify-entries.mjs"], { cwd: root, encoding: "utf8" });
verifyOutput = `${verifyResult.stdout ?? ""}${verifyResult.stderr ?? ""}`;
if (verifyResult.status !== 0) {
  console.error("verify-entries failed while generating V18 ledger");
  process.exit(1);
}
const notices = verifyOutput.split(/\r?\n/).flatMap((line) => {
  const match = line.match(/^\s*~\s+(.+)$/);
  if (!match) return [];
  const text = match[1].trim();
  const entryId = text.match(/^([a-z0-9-]+\/[a-z0-9-]+)/)?.[1] ?? null;
  return [{ entryId, text }];
});

const paramTypes = {};
const categoryCounts = {};
const entryRows = entries.map(({ id, category, slug, schema }) => {
  categoryCounts[category] = (categoryCounts[category] ?? 0) + 1;
  for (const param of schema.params) paramTypes[param.type] = (paramTypes[param.type] ?? 0) + 1;
  const prompt = schema.promptTemplate ?? {};
  return {
    id,
    category,
    slug,
    parameterCount: schema.params.length,
    presetCount: schema.presets?.length ?? 0,
    techniqueCount: schema.techniques?.length ?? 0,
    reachable: reachable.has(id),
    prompt: {
      schemaVersion: prompt.schemaVersion ?? null,
      hasGoal: Boolean(prompt.goal?.zh && prompt.goal?.en),
      hasAcceptance: Boolean(prompt.acceptance?.length),
      hasScene: Boolean(prompt.scene?.zh && prompt.scene?.en),
      hasVisualChecks: Boolean(prompt.visualChecks?.length),
      hasInterface: Boolean(prompt.interface?.zh && prompt.interface?.en),
      hasAcceptanceEvidence: Boolean(prompt.acceptanceEvidence?.length),
      hasRecorder: Boolean(prompt.recorder),
      hasInteraction: Boolean(prompt.interaction),
      // captureManifest 读取时回退默认值(round31 C3):数据层已删 250 条逐字重复
      // 的 static 清单,字段缺失即 DEFAULT_CAPTURE_MANIFEST——账本口径不变。
      hasCaptureManifest: Boolean(prompt.captureManifest ?? DEFAULT_CAPTURE_MANIFEST),
      captureMode: (prompt.captureManifest ?? DEFAULT_CAPTURE_MANIFEST).mode,
    },
  };
});

const metrics = {
  entries: entries.length,
  parameters: entryRows.reduce((sum, row) => sum + row.parameterCount, 0),
  categories: Object.keys(categoryCounts).length,
  promptV2Entries: entryRows.filter((row) => row.prompt.schemaVersion === 2).length,
  promptSceneEntries: entryRows.filter((row) => row.prompt.hasScene).length,
  promptVisualCheckEntries: entryRows.filter((row) => row.prompt.hasVisualChecks).length,
  promptInterfaceEntries: entryRows.filter((row) => row.prompt.hasInterface).length,
  promptEvidenceEntries: entryRows.filter((row) => row.prompt.hasAcceptanceEvidence).length,
  promptRecorderEntries: entryRows.filter((row) => row.prompt.hasRecorder).length,
  interactionContracts: entryRows.filter((row) => row.prompt.hasInteraction).length,
  captureManifests: entryRows.filter((row) => row.prompt.hasCaptureManifest).length,
  deterministicCaptures: entryRows.filter((row) => row.prompt.captureMode === "deterministic").length,
  promptFixtures: {
    verified: promptStates.verified ?? 0,
    unverified: promptStates.unverified ?? 0,
    verifying: promptStates.verifying ?? 0,
  },
  presets: entryRows.reduce((sum, row) => sum + row.presetCount, 0),
  entriesWithPresets: entryRows.filter((row) => row.presetCount > 0).length,
  techniquesVocabulary: 200,
  entriesWithTechniques: entryRows.filter((row) => row.techniqueCount > 0).length,
  reachableEntries: entryRows.filter((row) => row.reachable).length,
  unreachableEntries: entryRows.filter((row) => !row.reachable).length,
  recipes: graph.recipes?.length ?? 0,
  paths: graph.paths?.length ?? 0,
  notices: notices.length,
  problems: 0,
};

const v17Baseline = {
  entries: 247,
  parameters: 860,
  promptV2Entries: 2,
  promptFixturesVerified: 4,
  presets: 0,
  entriesWithTechniques: 22,
  reachableEntries: 54,
  notices: 102,
};
const drift = Object.fromEntries(Object.entries(v17Baseline).map(([key, value]) => {
  const currentKey = key === "promptFixturesVerified" ? null : key;
  const current = currentKey ? metrics[currentKey] : metrics.promptFixtures.verified;
  return [key, { v17: value, current, delta: current - value }];
}));

const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
const ledger = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  head,
  status: "baseline",
  sourceHashes: {
    graph: sha256("dist/registry/graph.json"),
    promptReport: sha256("out/prompt-test/report.json"),
    v17Manifest: sha256("out/v17-evidence-manifest.json"),
  },
  metrics,
  driftFromV17: drift,
  categoryCounts,
  paramTypes,
  entries: entryRows,
  notices,
};

if (graph.entryCount !== entries.length) throw new Error(`graph entryCount ${graph.entryCount} != source entries ${entries.length}`);
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(ledger, null, 2)}\n`);
console.log(`v18-debt-ledger: ${entries.length} entries, ${metrics.parameters} params, ${metrics.presets} presets, ${metrics.entriesWithTechniques} technique-tagged, ${metrics.reachableEntries} reachable, ${metrics.notices} notices`);
console.log(`written: ${outputPath}`);
