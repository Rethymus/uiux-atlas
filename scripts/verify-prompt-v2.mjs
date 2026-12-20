// Prompt v2 门禁(零依赖:仅 node 内建模块 + git;报告落 out/prompt-test/v2-report.json)。
// 用法:node scripts/verify-prompt-v2.mjs(或 pnpm run verify:prompt-v2);任一断言失败 exit 1。
//
// 断言分组:
//  ① 已签审契约(interaction 与 captureManifest 的 provenance 双双 authored + approved):
//     v2 段落完整性 + 站点↔MCP 精确逐字节 parity + 相对修复前渲染器的字节稳定
//     (signed-v2-byte-stable:与修复前代码在同一 schema 上的产物逐字节相同)。
//  ② 未签审契约(全部 derived/pending 等,全量、zh/en 双语):
//     unsigned-site-legacy-parity / unsigned-mcp-legacy-parity —— 站点与 MCP 的输出都必须
//       与旧版渲染逐字节一致;
//     true-old-site-parity / true-old-mcp-parity —— 自基准提交以来四层输入未变的条目,
//       新产物与「旧版代码 × 旧版数据」的真实历史产物逐字节一致;
//     unsigned-no-v2-sections / unsigned-mcp-no-v2-sections —— 不得泄漏任何 v2 专有段;
//     unsigned-noscene-parity —— 无 scene 的 buildLegacyPrompt 路径逐字节一致;
//     unsigned-derived-interface-masked —— 基准提交里没有 interface 的条目,其 interface
//       必须仍被认作迁移脚本派生而屏蔽(否则未签审内容会进「接口」段);
//     unsigned-island-schema-stripped —— 传给客户端岛屿的 schema 已去掉三块契约字段;
//     unsigned-coverage —— 每个分类至少 4 条未签审条目参与断言(10 个分类);
//     derived-interface-template-sync —— 派生 interface 的模板判定在迁移脚本与渲染侧同源。
//  ③ v0-threshold-derived —— V0_URL_MAX_LENGTH 仍等于「四层 Prompt 编码后最大长度 × 1.2
//     与 7,000 中的较小者」。
//
// ── 旧版基准:固定引用提交,不再跟随 HEAD ────────────────────────────────────────────
// LEGACY_PROMPT_REF = f9f7338(「docs: V13b 交付报告归档」)= V14–V18 交接快照之前的最后一个
// 提交;它的 src/lib/prompt.ts 只含四层 / 旧版渲染,相对导入仅 ../data/techniques.ts。
// 为什么不用 `git show HEAD:src/lib/prompt.ts`:基准会随提交漂移——v2 路由一经提交,
// HEAD 的 prompt.ts 就带 `import "./prompt-v2.mjs"`,落到临时目录后模块解析失败
// (ERR_MODULE_NOT_FOUND),门禁自身崩溃,"一提交就坏";即便补齐依赖,提交之后
// "HEAD 对工作区"也只是自己比自己,不再是新旧对比。固定到 f9f7338 后基准不再漂移。
// LEGACY_MCP_REF = 1390c3f(handover 快照)= 修复前的最后状态:mcp/server.mjs 的内联渲染器
// 已含 V14 补齐的 scene / interface 段(与站点四层同构),src/lib/prompt.ts 与
// src/lib/prompt-v2.mjs 即修复前的 v2 渲染。f9f7338 的 MCP 内联渲染器还没有这两段,
// 拿它当 MCP 基准会把 V14 已签收的改进误判成回归,故 MCP 与 v2 字节稳定用 1390c3f。
// 该提交里这三个文件与修复前的 HEAD(15675b7)逐字节相同(git diff 为空)。
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
import { isDeepStrictEqual } from "node:util";
import { isSignedV2Contract, maskUnsignedContract, stripUnsignedIslandSchema } from "../src/lib/prompt-v2.mjs";
import { DEFAULT_CAPTURE_MANIFEST } from "../src/lib/interaction-contract.mjs";
import { readConfigBase } from "./lib/shot.mjs";

const LEGACY_PROMPT_REF = "f9f7338";
const LEGACY_MCP_REF = "1390c3f";
/**
 * 基准提交里没有 interface、之后被人工撰写了 interface 的条目:写在这里。门禁默认要求
 * 这些条目的 interface 仍是迁移脚本派生的模板(因而被屏蔽);人工撰写属于有意的
 * 内容变更,需在此登记才放行——否则 note/fallback 被手改后模板失配、未签审的派生
 * interface 重新进入「接口」段时,无人察觉。
 */
const HAND_AUTHORED_INTERFACE = [
  // components/empty:r36 原位升格(F1空态×F2非阻断格,一层旧条目→六波纪律)时人工撰写
  // interface——栈面(纯 DOM 空态卡+内联 SVG+role=status)与空态伦理三问均为本轮新内容,
  // 非迁移模板派生;登记放行。
  "components/empty",
];

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const entriesRoot = join(root, "src", "content", "entries");
const reportPath = join(root, "out", "prompt-test", "v2-report.json");
const serverPath = join(root, "mcp", "server.mjs");
const base = readConfigBase(root).replace(/\/+$/, ""); // 原口径为原始值(无尾斜杠);单源化保持该语义

/* ── 条目清单与签审分类(判定与站点 / MCP 共用 prompt-v2.mjs 的 isSignedV2Contract)── */
const schemas = new Map();
const categories = new Set();
for (const category of readdirSync(entriesRoot, { withFileTypes: true })) {
  if (!category.isDirectory() || category.name.startsWith(".")) continue;
  for (const slug of readdirSync(join(entriesRoot, category.name), { withFileTypes: true })) {
    if (!slug.isDirectory() || slug.name.startsWith(".")) continue;
    const id = `${category.name}/${slug.name}`;
    const schema = JSON.parse(readFileSync(schemaPath(id), "utf8"));
    // captureManifest 读取时回退默认值(round31 C3):数据层已删逐字重复的 static
    // 清单,字段缺失即 DEFAULT_CAPTURE_MANIFEST——isSignedV2Contract / 岛屿剥离
    // 还原对拍等断言的输入口径与删除前一致。基准提交 schema 不回填(历史原样)。
    if (schema.promptTemplate && schema.promptTemplate.captureManifest === undefined) {
      schema.promptTemplate.captureManifest = DEFAULT_CAPTURE_MANIFEST;
    }
    schemas.set(id, schema);
    categories.add(category.name);
  }
}
const ids = [...schemas.keys()].sort();
const signedIds = ids.filter((id) => isSignedV2Contract(schemas.get(id)));
const unsignedIds = ids.filter((id) => !signedIds.includes(id));

function schemaPath(id) {
  return join(entriesRoot, ...id.split("/"), "schema.json");
}

function sourceFor(id) {
  return `${base}/${id}/ (zh) · ${base}/en/${id}/ (en)`;
}

const failures = [];
const checks = [];
const assert = (name, ok, detail = "") => {
  checks.push({ name, ok: Boolean(ok), ...(detail ? { detail } : {}) });
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
};
const bytes = (text) => (text === null || text === undefined ? 0 : Buffer.byteLength(text, "utf8"));

/* ── git 基准读取 ─────────────────────────────────────────────────────────── */
const gitBlob = (ref, path) => execFileSync("git", ["show", `${ref}:${path}`], { cwd: root, maxBuffer: 64 * 1024 * 1024 });

/** 一次性读出基准提交里的全部 schema.json(git cat-file --batch 单进程;缺失返回 null) */
function readBaseSchemas(ref, list) {
  const result = spawnSync("git", ["cat-file", "--batch"], {
    cwd: root,
    input: list.map((id) => `${ref}:src/content/entries/${id}/schema.json\n`).join(""),
    maxBuffer: 256 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error(`git cat-file --batch ${ref} 失败: ${(result.stderr || "").toString().slice(-500)}`);
  const buf = result.stdout;
  const out = new Map();
  let offset = 0;
  for (const id of list) {
    const end = buf.indexOf(10, offset);
    const header = buf.subarray(offset, end).toString("utf8");
    offset = end + 1;
    if (header.endsWith(" missing")) {
      out.set(id, null);
      continue;
    }
    const size = Number(header.split(" ")[2]);
    out.set(id, JSON.parse(buf.subarray(offset, offset + size).toString("utf8")));
    offset += size + 1; // 对象正文后跟一个换行
  }
  return out;
}

function runStripTypes(scriptPath, args = []) {
  const result = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", scriptPath, ...args], {
    cwd: root,
    encoding: "utf8",
    timeout: 120000,
    maxBuffer: 256 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error((result.stderr || result.stdout || "strip-types failed").slice(-2000));
  return result.stdout;
}

const write = (path, data) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
};
const copyTo = (dest, src) => write(dest, readFileSync(src));

/* ── 站点渲染对比生成器(node --experimental-strip-types 子进程;模板内不用反引号)── */
const SITE_GENERATOR = [
  'import { readFileSync } from "node:fs";',
  'import { pathToFileURL } from "node:url";',
  'const [entriesRoot, baseJsonPath, storePath, promptPath, promptV2Path, legacyPath, prefixPath, base, idsJson, locale] = process.argv.slice(2);',
  'const load = (path) => import(pathToFileURL(path).href);',
  'const { buildPrompt, V0_URL_MAX_LENGTH } = await load(promptPath);',
  'const { maskUnsignedContract, isSignedV2Contract, isDerivedInterface } = await load(promptV2Path);',
  'const { buildPrompt: legacyBuild } = await load(legacyPath);',
  'const { buildPrompt: prefixBuild } = await load(prefixPath);',
  'const { serializeParamValue } = await load(storePath);',
  'const baseSchemas = JSON.parse(readFileSync(baseJsonPath, "utf8"));',
  'const snap = (schema) => schema.params.map((p) => ({ name: p.name, value: serializeParamValue(p, structuredClone(p.default)) }));',
  '// 四层渲染器读取的全部输入(interface 除外:它由 unsigned-derived-interface-masked 单独守)',
  'const inputs = (s) => { const pt = s.promptTemplate ?? {}; return JSON.stringify([pt.goal, pt.acceptance, pt.scene, pt.visualChecks ?? null, s.a11y, s.fallback, s.techniques ?? null, s.browserSupport?.note ?? null, s.params.map((p) => [p.name, p.type, p.unit ?? null, p.effect, p.cssVar ?? null, p.default])]); };',
  'const V2_ONLY = ["scene", "schemaVersion", "creativeDirection", "referenceHierarchy", "specContract", "antiDefaults", "motionChoreography", "characterPerformance", "acceptanceEvidence", "recorder", "interaction", "captureManifest"];',
  '// V20 行为契约段与行为验收接口是有意增量:剥离后须与修复前(1390c3f)渲染器逐字节一致',
  'const dropBehavior = (text) => text.replace(/## (行为契约\\(Behavior Contract\\)|Behavior Contract)\\n[\\s\\S]*?\\n\\n(?=## )/, "").replace(/### (行为验收接口\\(Behavior harness interface\\)|Behavior harness interface)\\n[\\s\\S]*?\\n\\n(?=\\n### |\\n- Done when)/, "");',
  'const out = {};',
  'for (const id of JSON.parse(idsJson)) {',
  '  const schema = JSON.parse(readFileSync(entriesRoot + "/" + id + "/schema.json", "utf8"));',
  '  const baseSchema = baseSchemas[id] ?? null;',
  '  const snapshot = snap(schema);',
  '  const source = base + "/" + id + "/ (zh) · " + base + "/en/" + id + "/ (en)";',
  '  const masked = maskUnsignedContract(schema);',
  '  const noScene = { ...masked, promptTemplate: Object.fromEntries(Object.entries(masked.promptTemplate).filter(([key]) => !V2_ONLY.includes(key))) };',
  '  const signed = isSignedV2Contract(schema);',
  '  const next = buildPrompt(schema, snapshot, locale, source);',
  '  const legacyMasked = legacyBuild(masked, snapshot, locale, source);',
  '  const inputsUnchanged = baseSchema ? inputs(baseSchema) === inputs(schema) : false;',
  '  out[id] = {',
  '    next,',
  '    legacyMasked,',
  '    legacyBase: baseSchema && inputsUnchanged ? legacyBuild(baseSchema, snap(baseSchema), locale, source) : null,',
  '    siteParity: next === legacyMasked,',
  '    signedStable: signed ? dropBehavior(next) === prefixBuild(schema, snapshot, locale, source) : null,',
  '    noSceneParity: legacyBuild(noScene, snapshot, locale, source) === buildPrompt(noScene, snapshot, locale, source),',
  '    inputsUnchanged,',
  '    signed,',
  '    derivedInterface: isDerivedInterface(schema),',
  '    v0Length: ("https://v0.dev/chat?q=" + encodeURIComponent(buildPrompt(schema, snapshot, locale))).length,',
  '  };',
  '}',
  'process.stdout.write(JSON.stringify({ threshold: V0_URL_MAX_LENGTH, out }));',
].join("\n");

/* ── MCP 客户端(换行分隔 JSON-RPC,stdio)──────────────────────────────────── */
function createMcpClient(path) {
  // ATLAS_SITE_ORIGIN 置空:条目地址保持站内路径,与站点侧 sourceFor 同形,parity 才可比
  const child = spawn(process.execPath, [path], { stdio: ["pipe", "pipe", "pipe"], env: { ...process.env, ATLAS_SITE_ORIGIN: "" } });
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

async function promptTexts(client, list, locale) {
  await client.request("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "prompt-v2-parity", version: "1.0.0" } });
  const out = {};
  for (const id of list) {
    const response = await client.request("tools/call", { name: "build_prompt", arguments: { id, locale } });
    if (response.result?.isError) throw new Error(`${id}: ${response.result.content?.map((item) => item.text).join("\n")}`);
    out[id] = (response.result?.content ?? []).map((item) => item.text ?? "").join("\n");
  }
  return out;
}

/** 把一组 schema 铺成旧版 MCP server 可运行的目录树(server 以自身位置推导根目录) */
function materializeLegacyMcp(dir, schemaMap) {
  write(join(dir, "mcp", "server.mjs"), gitBlob(LEGACY_MCP_REF, "mcp/server.mjs"));
  write(join(dir, "src", "lib", "prompt-v2.mjs"), gitBlob(LEGACY_MCP_REF, "src/lib/prompt-v2.mjs")); // server 的静态相对导入
  for (const path of ["package.json", "astro.config.mjs", "src/data/techniques.ts"]) copyTo(join(dir, path), join(root, path));
  for (const [id, schema] of schemaMap) {
    const entryDir = join(dir, "src", "content", "entries", ...id.split("/"));
    write(join(entryDir, "schema.json"), JSON.stringify(schema));
    // 条目谓词要求三件齐全(schema.json + demo/Demo.tsx + zh.mdx);后两件只需存在
    write(join(entryDir, "demo", "Demo.tsx"), "");
    write(join(entryDir, "zh.mdx"), "");
  }
}

/* ── 已签审 v2 的段落断言(沿用)────────────────────────────────────────────── */
const pilotIds = ["components/login-form-mascot", "motion/pointer-guide-expression"];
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
/** 只可能由 v2 渲染产生的段头(四层 / 旧版渲染不会输出):未签审条目一个都不许出现 */
const v2OnlySections = {
  zh: ["## 目标(Goal)", "## 规格(Spec)", "### 参数快照", "## 验收(Checks)", "### 结果验收", "### 视觉验收", "## 交互契约(Interaction Contract)", "## 捕获清单(Capture Manifest)", "### 验收证据", "### 非参数规格", "### 反默认约束", "### 动效编排", "### 角色表演", "### 确定性录制契约", "## 行为契约(Behavior Contract)", "### 行为验收接口(Behavior harness interface)"],
  en: ["## Spec", "### Parameter snapshot", "## Checks", "### Outcome criteria", "### Visual checks", "## Interaction Contract", "## Capture Manifest", "### Acceptance evidence", "### Non-parameter contract", "### Anti-default constraints", "### Motion choreography", "### Character performance", "### Deterministic recorder contract", "## Behavior Contract", "### Behavior harness interface"],
};

/** 行为契约段头(zh|en;携带 schema.behavior 的已签审条目才有,V20 阶段 4) */
const behaviorHeadings = {
  zh: "## 行为契约(Behavior Contract)|### 行为验收接口(Behavior harness interface)",
  en: "## Behavior Contract|### Behavior harness interface",
};

async function main() {
  const baseSchemas = readBaseSchemas(LEGACY_PROMPT_REF, ids);
  const baseIds = ids.filter((id) => baseSchemas.get(id) !== null);

  const tmp = mkdtempSync(join(tmpdir(), "uiux-prompt-v2-"));
  let mcpClients = [];
  const site = {};
  let v0;
  try {
    // 站点侧:旧版(f9f7338)与修复前(1390c3f)渲染器落临时目录,依赖的 techniques.ts 取当前副本
    const legacyDir = join(tmp, "legacy-site");
    const prefixDir = join(tmp, "prefix");
    write(join(legacyDir, "src", "lib", "prompt-legacy.mts"), gitBlob(LEGACY_PROMPT_REF, "src/lib/prompt.ts"));
    write(join(prefixDir, "src", "lib", "prompt.ts"), gitBlob(LEGACY_MCP_REF, "src/lib/prompt.ts"));
    write(join(prefixDir, "src", "lib", "prompt-v2.mjs"), gitBlob(LEGACY_MCP_REF, "src/lib/prompt-v2.mjs"));
    for (const dir of [legacyDir, prefixDir]) copyTo(join(dir, "src", "data", "techniques.ts"), join(root, "src", "data", "techniques.ts"));
    const baseJsonPath = join(tmp, "base-schemas.json");
    write(baseJsonPath, JSON.stringify(Object.fromEntries(baseIds.map((id) => [id, baseSchemas.get(id)]))));
    const gen = join(tmp, "gen-site.mts");
    write(gen, SITE_GENERATOR);

    for (const locale of ["zh", "en"]) {
      const json = JSON.parse(runStripTypes(gen, [entriesRoot, baseJsonPath, join(root, "src", "lib", "store.ts"), join(root, "src", "lib", "prompt.ts"), join(root, "src", "lib", "prompt-v2.mjs"), join(legacyDir, "src", "lib", "prompt-legacy.mts"), join(prefixDir, "src", "lib", "prompt.ts"), base, JSON.stringify(ids), locale]));
      if (!json.out || Object.keys(json.out).length !== ids.length) throw new Error(`站点生成器输出不完整(${locale}): ${Object.keys(json.out ?? {}).length}/${ids.length}`);
      site[locale] = json.out;
      site.threshold ??= json.threshold;
    }

    // MCP 侧:修复后的 server 直接跑;旧版(1390c3f)server 铺两棵树——
    //   cur 经 maskUnsignedContract 后去掉 schemaVersion(逼它走内联渲染;旧版 server 不认
    //   派生 interface,输入视图须与站点侧基准一致)与基准提交的原数据
    const legacyCurDir = join(tmp, "legacy-mcp-cur");
    const legacyBaseDir = join(tmp, "legacy-mcp-base");
    materializeLegacyMcp(legacyCurDir, new Map(unsignedIds.map((id) => [id, { ...maskUnsignedContract(schemas.get(id)), promptTemplate: withoutKeys(maskUnsignedContract(schemas.get(id)).promptTemplate, ["schemaVersion"]) }])));
    materializeLegacyMcp(legacyBaseDir, new Map(baseIds.map((id) => [id, baseSchemas.get(id)])));

    const [current, legacyCur, legacyBase] = [serverPath, join(legacyCurDir, "mcp", "server.mjs"), join(legacyBaseDir, "mcp", "server.mjs")].map(createMcpClient);
    mcpClients = [current, legacyCur, legacyBase];
    const mcp = {};
    for (const locale of ["zh", "en"]) {
      const [nextMcp, legacyMcp, baseMcp] = await Promise.all([
        promptTexts(current, ids, locale),
        promptTexts(legacyCur, unsignedIds, locale),
        promptTexts(legacyBase, baseIds, locale),
      ]);
      mcp[locale] = { next: nextMcp, legacyCur: legacyMcp, legacyBase: baseMcp };
    }
    for (const client of mcpClients) client.close();
    mcpClients = [];

    for (const locale of ["zh", "en"]) {
      // ① 已签审:v2 段落 + 站点↔MCP parity + 字节稳定
      for (const id of signedIds) {
        const text = site[locale][id].next;
        for (const section of requiredSections[locale]) assert(`v2-section ${locale} ${id} ${section}`, text.includes(section));
        if (pilotIds.includes(id)) {
          for (const section of pilotSections[locale]) assert(`v2-pilot-section ${locale} ${id} ${section}`, text.includes(section));
        }
        // 行为契约段(V20):携带 behavior 的条目须整块进 Prompt(站点与 MCP 同源);不携带的一律不得出现
        const behavior = schemas.get(id).behavior;
        assert(
          `v2-behavior-section ${locale} ${id}`,
          behavior
            ? behaviorHeadings[locale].split("|").every((section) => text.includes(section)) && text.includes(JSON.stringify(behavior, null, 2))
            : !behaviorHeadings[locale].split("|").some((section) => text.includes(section)),
          behavior ? `${JSON.stringify(behavior).length} 字符整块入档` : "无 behavior,无行为契约段",
        );
        assert(`site-mcp-parity ${locale} ${id}`, text === mcp[locale].next[id], `site=${bytes(text)}B mcp=${bytes(mcp[locale].next[id])}B`);
        assert(`v2-source ${locale} ${id}`, text.includes(sourceFor(id)));
        assert(`signed-v2-byte-stable ${locale} ${id}`, site[locale][id].signedStable === true, `修复前(1390c3f)渲染器在同一 schema 上的产物与当前不同`);
      }
      // ② 未签审:站点与 MCP 各自与旧版渲染逐字节一致
      for (const id of unsignedIds) {
        const row = site[locale][id];
        const nextMcp = mcp[locale].next[id];
        assert(`unsigned-site-legacy-parity ${locale} ${id}`, row.siteParity, `site=${bytes(row.next)}B legacy=${bytes(row.legacyMasked)}B`);
        assert(`unsigned-mcp-legacy-parity ${locale} ${id}`, nextMcp === mcp[locale].legacyCur[id], `mcp=${bytes(nextMcp)}B legacy=${bytes(mcp[locale].legacyCur[id])}B`);
        assert(`unsigned-no-v2-sections ${locale} ${id}`, v2OnlySections[locale].every((section) => !row.next.includes(section)), `泄漏: ${v2OnlySections[locale].filter((section) => row.next.includes(section)).join(" / ")}`);
        assert(`unsigned-mcp-no-v2-sections ${locale} ${id}`, v2OnlySections[locale].every((section) => !nextMcp.includes(section)), `泄漏: ${v2OnlySections[locale].filter((section) => nextMcp.includes(section)).join(" / ")}`);
        assert(`unsigned-noscene-parity ${locale} ${id}`, row.noSceneParity);
        if (row.inputsUnchanged) {
          assert(`true-old-site-parity ${locale} ${id}`, row.next === row.legacyBase, `site=${bytes(row.next)}B old(f9f7338 数据)=${bytes(row.legacyBase)}B`);
          assert(`true-old-mcp-parity ${locale} ${id}`, nextMcp === mcp[locale].legacyBase[id], `mcp=${bytes(nextMcp)}B old(f9f7338 数据)=${bytes(mcp[locale].legacyBase[id])}B`);
        }
      }
    }
    // 派生 interface 仍被认出并屏蔽(逐条目,与 locale 无关)
    for (const id of unsignedIds) {
      const baseSchema = baseSchemas.get(id);
      const schema = schemas.get(id);
      if (schema.promptTemplate.schemaVersion === 2 && baseSchema && baseSchema.promptTemplate.interface === undefined) {
        assert(`unsigned-derived-interface-masked ${id}`, site.zh[id].derivedInterface || HAND_AUTHORED_INTERFACE.includes(id), "基准提交无 interface,现存 interface 却不是迁移模板——若为人工撰写请登记到 HAND_AUTHORED_INTERFACE");
      }
      const stripped = stripUnsignedIslandSchema(schema);
      const restored = { ...stripped, promptTemplate: { ...stripped.promptTemplate, interaction: schema.promptTemplate.interaction, captureManifest: schema.promptTemplate.captureManifest, acceptanceEvidence: schema.promptTemplate.acceptanceEvidence } };
      assert(
        `unsigned-island-schema-stripped ${id}`,
        stripped !== schema && ["interaction", "captureManifest", "acceptanceEvidence"].every((key) => !(key in stripped.promptTemplate)) && isDeepStrictEqual(restored, schema),
      );
    }
    for (const id of signedIds) assert(`signed-island-schema-kept ${id}`, stripUnsignedIslandSchema(schemas.get(id)) === schemas.get(id));

    // 派生 interface 的识别与迁移脚本同源(两处各有一份模板判定):模板前缀与首句正则必须同时
    // 出现在两份源码里,否则迁移脚本改了模板、渲染侧认不出新派生的 interface,未签审内容会漏进产物
    const migrationPath = join(root, "scripts", "migrate-v18-contracts.mjs");
    if (existsSync(migrationPath)) {
      const migrationSource = readFileSync(migrationPath, "utf8");
      const sharedSource = readFileSync(join(root, "src", "lib", "prompt-v2.mjs"), "utf8");
      for (const [label, fragment] of [
        ["zh 派生前缀", 'it.zh.startsWith("栈与依赖：")'],
        ["en 派生前缀", 'it.en.startsWith("Stack & deps: ")'],
        ["迁移侧 zh 前缀", 'it.zh.startsWith("栈与依赖：")'],
        ["迁移侧 en 前缀", 'it.en.startsWith("Stack & deps: ")'],
      ]) {
        assert(`derived-interface-template-sync ${label}`, migrationSource.includes(fragment) && sharedSource.includes(fragment), `须同时存在于 scripts/migrate-v18-contracts.mjs 与 src/lib/prompt-v2.mjs:${fragment}`);
      }
    }

    // 覆盖面元断言:10 个分类各有 ≥ 4 条未签审条目参与逐字节比对
    const coverage = {};
    for (const category of categories) coverage[category] = unsignedIds.filter((id) => id.startsWith(`${category}/`)).length;
    for (const [category, count] of Object.entries(coverage)) assert(`unsigned-coverage ${category}`, count >= 4, `${count} 条(要求 ≥ 4)`);
    assert("signed-roster-nonempty", signedIds.length > 0, `${signedIds.length} 条已签审`);

    // ③ v0 外链阈值推导
    v0 = { threshold: site.threshold, fourLayerMax: {}, linkKept: {}, explanatory: {} };
    for (const locale of ["zh", "en"]) {
      const lengths = unsignedIds.map((id) => ({ id, length: site[locale][id].v0Length }));
      v0.fourLayerMax[locale] = lengths.reduce((a, b) => (b.length > a.length ? b : a));
      v0.linkKept[locale] = lengths.filter((item) => item.length <= site.threshold).length;
      v0.explanatory[locale] = lengths.length - v0.linkKept[locale];
    }
    const fourLayerMax = Math.max(v0.fourLayerMax.zh.length, v0.fourLayerMax.en.length);
    assert("v0-threshold-derived", Math.min(Math.ceil(fourLayerMax * 1.2), 7000) === site.threshold, `四层编码后最大 ${fourLayerMax} × 1.2 → ${Math.ceil(fourLayerMax * 1.2)},与 7000 取小 = ${Math.min(Math.ceil(fourLayerMax * 1.2), 7000)};常量 = ${site.threshold}`);
  } finally {
    for (const client of mcpClients) client.close();
    rmSync(tmp, { recursive: true, force: true });
  }

  const report = {
    generatedAt: new Date().toISOString(),
    method: "node scripts/verify-prompt-v2.mjs · 已签审:段落 + 站点/MCP parity + 相对修复前字节稳定;未签审:全量站点/MCP 对旧版渲染逐字节(基准 f9f7338 站点渲染器与数据、1390c3f MCP 内联渲染器)",
    refs: { legacyPrompt: LEGACY_PROMPT_REF, legacyMcpAndPrefix: LEGACY_MCP_REF },
    signedIds,
    unsignedIds,
    coverage: Object.fromEntries([...categories].sort().map((category) => [category, unsignedIds.filter((id) => id.startsWith(`${category}/`)).length])),
    trueOldParity: {
      eligibleEntries: unsignedIds.filter((id) => site.zh[id].inputsUnchanged).length,
      editedSinceBase: unsignedIds.filter((id) => baseSchemas.get(id) && !site.zh[id].inputsUnchanged),
      newSinceBase: unsignedIds.filter((id) => baseSchemas.get(id) === null),
    },
    v0,
    checks,
    failures,
  };
  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ checks: checks.length, passed: checks.length - failures.length, failed: failures.length, signed: signedIds.length, unsigned: unsignedIds.length, v0, report: "out/prompt-test/v2-report.json" }, null, 2));
  if (failures.length) {
    for (const failure of failures) console.error(` - ${failure}`);
    process.exit(1);
  }
  console.log("verify-prompt-v2: PASS");
}

function withoutKeys(object, keys) {
  return Object.fromEntries(Object.entries(object).filter(([key]) => !keys.includes(key)));
}

main().catch((error) => {
  console.error(error?.stack ?? error);
  process.exit(1);
});
