// Prompt v2 gate: section completeness, exact site↔MCP parity, legacy byte compatibility.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const entriesRoot = join(root, "src", "content", "entries");
const reportPath = join(root, "out", "prompt-test", "v2-report.json");
const serverPath = join(root, "mcp", "server.mjs");
const base = (readFileSync(join(root, "astro.config.mjs"), "utf8").match(/\bbase:\s*["']([^"']+)["']/)?.[1] ?? "/").replace(/\/+$/, "");
const v2Ids = [];
for (const category of readdirSync(entriesRoot, { withFileTypes: true })) {
  if (!category.isDirectory() || category.name.startsWith(".")) continue;
  for (const slug of readdirSync(join(entriesRoot, category.name), { withFileTypes: true })) {
    if (!slug.isDirectory() || slug.name.startsWith(".")) continue;
    const id = `${category.name}/${slug.name}`;
    const schema = JSON.parse(readFileSync(schemaPath(id), "utf8"));
    if (schema.promptTemplate?.schemaVersion === 2) v2Ids.push(id);
  }
}
v2Ids.sort();
const pilotIds = ["components/login-form-mascot", "motion/pointer-guide-expression"];
const failures = [];
const checks = [];
const assert = (name, ok, detail = "") => {
  checks.push({ name, ok: Boolean(ok), ...(detail ? { detail } : {}) });
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
};

function schemaPath(id) {
  return join(entriesRoot, ...id.split("/"), "schema.json");
}

function sourceFor(id) {
  return `${base}/${id}/ (zh) · ${base}/en/${id}/ (en)`;
}

function runStripTypes(scriptPath, args = []) {
  const result = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", scriptPath, ...args], {
    cwd: root,
    encoding: "utf8",
    timeout: 60000,
    maxBuffer: 8 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error((result.stderr || result.stdout || "strip-types failed").slice(-2000));
  return result.stdout;
}

function generateSitePrompts(tmp, locale) {
  const gen = join(tmp, `gen-site-${locale}.mts`);
  writeFileSync(gen, `import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [entriesRoot, promptPath, storePath, base, idsJson, locale] = process.argv.slice(2);
const { buildPrompt } = await import(pathToFileURL(promptPath).href);
const { serializeParamValue } = await import(pathToFileURL(storePath).href);
const out = {};
for (const id of JSON.parse(idsJson)) {
  const schema = JSON.parse(readFileSync(entriesRoot + "/" + id + "/schema.json", "utf8"));
  const snapshot = schema.params.map((p) => ({ name: p.name, value: serializeParamValue(p, structuredClone(p.default)) }));
  const source = base + "/" + id + "/ (zh) · " + base + "/en/" + id + "/ (en)";
  out[id] = buildPrompt(schema, snapshot, locale, source);
}
process.stdout.write(JSON.stringify(out));`);
  return JSON.parse(runStripTypes(gen, [entriesRoot, join(root, "src", "lib", "prompt.ts"), join(root, "src", "lib", "store.ts"), base, JSON.stringify(v2Ids), locale]));
}

function generateLegacyComparison(tmp, id) {
  const legacy = join(tmp, "src", "lib", "prompt-legacy.mts");
  mkdirSync(dirname(legacy), { recursive: true });
  mkdirSync(join(tmp, "src", "data"), { recursive: true });
  writeFileSync(legacy, execFileSync("git", ["show", "HEAD:src/lib/prompt.ts"], { cwd: root, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 }));
  writeFileSync(join(tmp, "src", "data", "techniques.ts"), readFileSync(join(root, "src", "data", "techniques.ts"), "utf8"));
  const gen = join(tmp, "gen-legacy.mts");
  writeFileSync(gen, `import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [schemaPath, storePath, legacyPath, newPath, locale] = process.argv.slice(2);
const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
delete schema.promptTemplate.scene;
delete schema.promptTemplate.schemaVersion;
for (const key of ["creativeDirection", "referenceHierarchy", "specContract", "antiDefaults", "motionChoreography", "characterPerformance", "acceptanceEvidence", "recorder", "interaction", "captureManifest"]) delete schema.promptTemplate[key];
const { serializeParamValue } = await import(pathToFileURL(storePath).href);
const { buildPrompt: oldBuild } = await import(pathToFileURL(legacyPath).href);
const { buildPrompt: newBuild } = await import(pathToFileURL(newPath).href);
const snapshot = schema.params.map((p) => ({ name: p.name, value: serializeParamValue(p, structuredClone(p.default)) }));
process.stdout.write(JSON.stringify({ old: oldBuild(schema, snapshot, locale), new: newBuild(schema, snapshot, locale) }));`);
  return { id, ...JSON.parse(runStripTypes(gen, [schemaPath(id), join(root, "src", "lib", "store.ts"), legacy, join(root, "src", "lib", "prompt.ts"), "zh"])) };
}

function findLegacyEntry() {
  for (const category of readdirSync(entriesRoot)) {
    if (category.startsWith(".") || !statSync(join(entriesRoot, category)).isDirectory()) continue;
    for (const slug of readdirSync(join(entriesRoot, category))) {
      if (slug.startsWith(".")) continue;
      const id = `${category}/${slug}`;
      if (existsSync(schemaPath(id))) return id;
    }
  }
  return null;
}

function createMcpClient() {
  const child = spawn(process.execPath, [serverPath], { stdio: ["pipe", "pipe", "pipe"] });
  const rl = createInterface({ input: child.stdout, terminal: false });
  const waiters = new Map();
  let nextId = 1;
  rl.on("line", (line) => {
    if (!line.trim()) return;
    const message = JSON.parse(line);
    const waiter = waiters.get(message.id);
    if (!waiter) return;
    clearTimeout(waiter.timer);
    waiters.delete(message.id);
    waiter.resolve(message);
  });
  child.stderr.on("data", (data) => process.stderr.write(`[mcp] ${data}`));
  const request = (method, params) => new Promise((resolveRequest, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      waiters.delete(id);
      reject(new Error(`MCP timeout: ${method}`));
    }, 15000);
    waiters.set(id, { resolve: resolveRequest, timer });
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
  });
  return {
    request,
    close: () => {
      for (const { timer } of waiters.values()) clearTimeout(timer);
      child.stdin.end();
      child.kill();
    },
  };
}

async function mcpPrompts(locale) {
  const client = createMcpClient();
  try {
    await client.request("initialize", {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "prompt-v2-parity", version: "1.0.0" },
    });
    const out = {};
    for (const id of v2Ids) {
      const response = await client.request("tools/call", { name: "build_prompt", arguments: { id, locale } });
      if (response.result?.isError) throw new Error(response.result.content?.map((item) => item.text).join("\n"));
      out[id] = (response.result?.content ?? []).map((item) => item.text ?? "").join("\n");
    }
    return out;
  } finally {
    client.close();
  }
}

const requiredSections = {
  zh: [
    "## 目标(Goal)", "## 场景(Scene)", "## 规格(Spec)", "### 参数快照",
    "## 验收(Checks)", "### 结果验收", "## 交互契约(Interaction Contract)",
    "## 捕获清单(Capture Manifest)", "### 验收证据", "## 接口(Interface)", "Done when", "## 出处",
  ],
  en: [
    "## Goal", "## Scene", "## Spec", "### Parameter snapshot",
    "## Checks", "### Outcome criteria", "## Interaction Contract",
    "## Capture Manifest", "### Acceptance evidence", "## Interface", "Done when", "## Source",
  ],
};
const pilotSections = {
  zh: ["### 创意方向", "### 参考层级", "### 时序剧本", "### 非参数规格", "### 反默认约束", "### 动效编排", "### 角色表演", "### 视觉验收", "行为验收", "### 确定性录制契约", "## 技法清单(Techniques)"],
  en: ["### Creative direction", "### Reference hierarchy", "### Timed script", "### Non-parameter contract", "### Anti-default constraints", "### Motion choreography", "### Character performance", "### Visual checks", "Behavioral checks", "### Deterministic recorder contract", "## Techniques"],
};

async function main() {
  const tmp = mkdtempSync(join(tmpdir(), "uiux-prompt-v2-"));
  try {
    const site = { zh: generateSitePrompts(tmp, "zh"), en: generateSitePrompts(tmp, "en") };
    const mcp = { zh: await mcpPrompts("zh"), en: await mcpPrompts("en") };
    for (const locale of ["zh", "en"]) {
      for (const id of v2Ids) {
        const text = site[locale][id];
        for (const section of requiredSections[locale]) {
          assert(`v2-section ${locale} ${id} ${section}`, text.includes(section));
        }
        if (pilotIds.includes(id)) {
          for (const section of pilotSections[locale]) {
            assert(`v2-pilot-section ${locale} ${id} ${section}`, text.includes(section));
          }
        }
        assert(`site-mcp-parity ${locale} ${id}`, text === mcp[locale][id], `site=${text.length}B mcp=${mcp[locale][id]?.length ?? 0}B`);
        assert(`v2-source ${locale} ${id}`, text.includes(sourceFor(id)));
      }
    }
    const legacyId = findLegacyEntry();
    assert("legacy-entry-found", Boolean(legacyId));
    if (legacyId) {
      const legacy = generateLegacyComparison(tmp, legacyId);
      assert("legacy-byte-compatible", legacy.old === legacy.new, `${legacy.old.length}B vs ${legacy.new.length}B`);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const report = {
    generatedAt: new Date().toISOString(),
    method: "node scripts/verify-prompt-v2.mjs · section assertions + exact site/MCP string parity + git HEAD legacy byte comparison",
    v2Ids,
    legacyEntry: findLegacyEntry(),
    checks,
    failures,
  };
  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ checks: checks.length, passed: checks.length - failures.length, failed: failures.length, report: "out/prompt-test/v2-report.json" }, null, 2));
  if (failures.length) {
    for (const failure of failures) console.error(` - ${failure}`);
    process.exit(1);
  }
  console.log("verify-prompt-v2: PASS");
}

main().catch((error) => {
  console.error(error?.stack ?? error);
  process.exit(1);
});
