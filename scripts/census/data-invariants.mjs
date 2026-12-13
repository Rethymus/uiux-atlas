// 数据不变量穷举普查(census)——按 out/invariants.json 的「数据」类逐条落实断言。
//
// 零依赖:仅 node:fs / node:path / node:url;外加同仓库零依赖模块
// src/lib/interaction-contract.mjs(契约默认值与降级注记判定的唯一事实源,
// 不重复实现)。期望 slug 清单不复制,直接从 scripts/verify-entries.mjs
// 解析 EXPECTED(单一事实源;解析失败即普查失败,fail-closed)。
//
// 用法: node scripts/census/data-invariants.mjs
//   全过 → 打印域规模(exit 0);任何违例 → 逐条列明细(exit 1)。
//
// 域:266 条目 × 2 locale(zh.mdx / en.mdx)× 四件套 + 精选关系注册表
// (src/data/relations.ts 内联 + src/data/relations.parts/ 15 个分文件)。
//
// 覆盖 invariants.json 的 INV-01 … INV-51(数据类 51 条);
// 行为类(INV-55/56/57/58/59/60/68)由 scripts/probe 红测试覆盖;
// 流程类(INV-52/53/54/61…67)由既有 dist/registry 门禁覆盖,均不在本普查域。
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CONTRACT_DEFAULTS,
  DEFAULT_CAPTURE_MANIFEST,
  DEGRADATION_EXCLUDED_SLOTS,
  NOT_APPLICABLE,
  isDegradationNote,
} from "../../src/lib/interaction-contract.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..", "..");
const entriesRoot = join(root, "src", "content", "entries");
const relationsFile = join(root, "src", "data", "relations.ts");
const relationsPartsDir = join(root, "src", "data", "relations.parts");
const verifyEntriesFile = join(root, "scripts", "verify-entries.mjs");

/* ── 断言收集 ── */
const violations = []; // { inv, detail }
const stats = {}; // inv -> 检查了多少"单元"(条目/关系/字段)
const violate = (inv, detail) => violations.push({ inv, detail });
const bump = (inv, n = 1) => { stats[inv] = (stats[inv] ?? 0) + n; };

/* ── 台账钉计数器(INV-37 / INV-39)── */
let approvedCount = 0;
let derivedPendingCount = 0;
const capturePartition = { default: 0, deterministic: 0, staticExplicit: 0 };

/* ── 技法封闭词表(verify-entries.mjs:213 同一解析:src/data/techniques.ts 按行正则)── */
const TECHNIQUE_IDS = new Set();
let techniqueDup = 0;
{
  const techSrc = readFileSync(join(root, "src", "data", "techniques.ts"), "utf8");
  for (const m of techSrc.matchAll(/\{\s*id:\s*"([a-z0-9-]+)"/g)) {
    if (TECHNIQUE_IDS.has(m[1])) techniqueDup += 1;
    TECHNIQUE_IDS.add(m[1]);
  }
  bump("INV-23");
  if (TECHNIQUE_IDS.size < 100 || TECHNIQUE_IDS.size > 200) violate("INV-23", `techniques vocabulary size ${TECHNIQUE_IDS.size} outside 100-200`);
  if (techniqueDup > 0) violate("INV-23", `techniques vocabulary duplicate ids (${techniqueDup})`);
}

/* ── 括号配平(check-contracts.mjs:32-41 同一映射)── */
const BRACKET_CLOSERS = new Map([[")", "("], ["）", "（"], ["]", "["], ["】", "【"], ["}", "{"], ["〉", "〈"], ["》", "《"], ["」", "「"], ["』", "『"], ["”", "“"], ["’", "‘"]]);
const BRACKET_OPENERS = new Set(BRACKET_CLOSERS.values());
function bracketsBalanced(text) {
  const stack = [];
  for (const ch of text) {
    if (BRACKET_OPENERS.has(ch)) stack.push(ch);
    else if (BRACKET_CLOSERS.has(ch) && stack.pop() !== BRACKET_CLOSERS.get(ch)) return false;
  }
  return stack.length === 0;
}

/* ── 工具 ── */
const normWs = (s) => s.replace(/\s+/g, " ").trim(); // 与 relations.ts normalizeWhitespace 同口径
const isBilingual = (v) =>
  v !== null && typeof v === "object" && !Array.isArray(v) &&
  typeof v.zh === "string" && v.zh.trim() !== "" &&
  typeof v.en === "string" && v.en.trim() !== "";

// CJK 表意字逐字计 + 拉丁连串分词计(verify-entries.mjs:227-235 同口径)
const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/g;
function countWords(text) {
  const cjk = (text.match(CJK_RE) ?? []).length;
  const latinTokens = text.replace(CJK_RE, " ").split(/\s+/).filter((t) => /[\w]/.test(t)).length;
  return cjk + latinTokens;
}
const INTERACTION_VERB_RE =
  /点击|连点|轻点|按下|拖|滑动|滑向|滚动|悬停|双击|长按|选择|切换|移动|输入|聚焦|敲击|拨动|划过|按键|回车|click|double-click|tap|press|drag|swipe|scroll|hover|type|select|toggle|move|focus|hold|slide|pointer|key/i;

/* ── 从 verify-entries.mjs 解析期望清单(单一事实源,不复制)── */
// 提取 `const NAME = [ ... ];` 字符串数组(处理跨行与字符串字面量)
function extractStringArray(src, varName) {
  const declRe = new RegExp(`const\\s+${varName}\\s*=\\s*\\[`);
  const m = declRe.exec(src);
  if (!m) throw new Error(`verify-entries.mjs 中找不到 const ${varName} = [`);
  let i = m.index + m[0].length - 1; // 指向 '['
  let depth = 0, inStr = false, esc = false;
  const start = i;
  for (; i < src.length; i += 1) {
    const c = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "[") depth += 1;
    else if (c === "]") {
      depth -= 1;
      if (depth === 0) break;
    }
  }
  const body = src.slice(start + 1, i);
  const out = [];
  const strRe = /"((?:[^"\\]|\\.)*)"/g;
  let sm;
  while ((sm = strRe.exec(body))) out.push(sm[1]);
  return out;
}

// 提取 `const EXPECTED = { ... };`:键集已知(十分类),值或为内联字符串数组,
// 或为变量名引用。逐键定位「key: 」后再解析值,避免数组内注释里的冒号干扰。
function extractExpected(src, vars, knownKeys) {
  const declRe = /const\s+EXPECTED\s*=\s*\{/;
  const m = declRe.exec(src);
  if (!m) throw new Error("verify-entries.mjs 中找不到 const EXPECTED = {");
  let i = m.index + m[0].length - 1; // 指向 '{'
  let depth = 0, inStr = false, esc = false;
  const start = i;
  for (; i < src.length; i += 1) {
    const c = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{") depth += 1;
    else if (c === "}") {
      depth -= 1;
      if (depth === 0) break;
    }
  }
  const body = src.slice(start + 1, i);
  const expected = {};
  for (const key of knownKeys) {
    // 键必须在深度 1 出现:简化为「行首空白 + key: 」形态(verify-entries.mjs 的书写形态)
    const keyRe = new RegExp(`(?:^|[\n;{])\\s*${key}\\s*:`);
    const km = keyRe.exec(body);
    if (!km) throw new Error(`EXPECTED 中找不到键 ${key}`);
    let vi = km.index + km[0].length;
    while (vi < body.length && /\s/.test(body[vi])) vi += 1;
    if (body[vi] === "[") {
      // 括号配平提取数组(数组元素只有字符串字面量与注释)
      let d = 0, s2 = false, e2 = false;
      const aStart = vi;
      for (; vi < body.length; vi += 1) {
        const c = body[vi];
        if (s2) {
          if (e2) e2 = false;
          else if (c === "\\") e2 = true;
          else if (c === '"') s2 = false;
          continue;
        }
        if (c === '"') s2 = true;
        else if (c === "[") d += 1;
        else if (c === "]") {
          d -= 1;
          if (d === 0) break;
        }
      }
      const arrBody = body.slice(aStart + 1, vi);
      const items = [];
      const strRe = /"((?:[^"\\]|\\.)*)"/g;
      let sm;
      while ((sm = strRe.exec(arrBody))) items.push(sm[1]);
      expected[key] = items;
    } else {
      const varMatch = /^[A-Z_]+/.exec(body.slice(vi));
      if (!varMatch || !(varMatch[0] in vars)) {
        throw new Error(`EXPECTED.${key} 引用了未知变量「${body.slice(vi, vi + 30)}」`);
      }
      expected[key] = vars[varMatch[0]];
    }
  }
  return expected;
}

let EXPECTED;
const verifySrc = readFileSync(verifyEntriesFile, "utf8");
try {
  const vars = {
    COMPONENT_SLUGS: extractStringArray(verifySrc, "COMPONENT_SLUGS"),
    ICONS_SLUGS: extractStringArray(verifySrc, "ICONS_SLUGS"),
    DATAVIZ_SLUGS: extractStringArray(verifySrc, "DATAVIZ_SLUGS"),
    PRINCIPLES_SLUGS: extractStringArray(verifySrc, "PRINCIPLES_SLUGS"),
  };
  EXPECTED = extractExpected(verifySrc, vars, ["styles", "materials", "motion", "color", "type", "layout", "components", "icons", "dataviz", "principles"]);
} catch (e) {
  console.error(`census: 期望清单解析失败(fail-closed): ${e?.message ?? e}`);
  process.exit(1);
}

/* ── 收集实际条目目录(隐藏目录不算,verify-entries.mjs:259/264 同规则)── */
const actual = {};
for (const cat of readdirSync(entriesRoot)) {
  if (cat.startsWith(".")) continue;
  const catPath = join(entriesRoot, cat);
  if (!statSync(catPath).isDirectory()) continue;
  actual[cat] = readdirSync(catPath).filter((slug) => {
    if (slug.startsWith(".")) return false;
    return statSync(join(catPath, slug)).isDirectory();
  });
}

/* ══ INV-01 / INV-02:清单与分类集合 ══ */
const EXPECTED_CATS = ["styles", "materials", "motion", "color", "type", "layout", "components", "icons", "dataviz", "principles"];
const totalExpected = Object.values(EXPECTED).reduce((n, a) => n + a.length, 0);
for (const cat of Object.keys(EXPECTED)) {
  const have = new Set(actual[cat] ?? []);
  for (const slug of EXPECTED[cat]) {
    bump("INV-01");
    if (!have.has(slug)) violate("INV-01", `missing entry: ${cat}/${slug}`);
  }
  for (const slug of actual[cat] ?? []) {
    bump("INV-01");
    if (!EXPECTED[cat].includes(slug)) violate("INV-01", `unexpected entry: ${cat}/${slug} (not in expected list)`);
  }
  bump("INV-02");
  if (actual[cat] === undefined) violate("INV-02", `分类目录缺失: src/content/entries/${cat}/`);
}
for (const cat of Object.keys(actual)) {
  bump("INV-02");
  if (!EXPECTED[cat]) violate("INV-02", `unexpected category directory: ${cat}`);
}
if (totalExpected !== 266) violate("INV-01", `EXPECTED 总数 ${totalExpected} ≠ 266(计数钉漂移)`);

/* ══ 逐条目数据检查(INV-03 … INV-41)══ */
const entries = new Map(); // id -> { cat, slug, schema, zhMdx, enMdx, demo }
for (const [cat, slugs] of Object.entries(EXPECTED)) {
  for (const slug of slugs) {
    const id = `${cat}/${slug}`;
    const dir = join(entriesRoot, cat, slug);
    const files = ["schema.json", "zh.mdx", "en.mdx", join("demo", "Demo.tsx")];
    let ok4 = true;
    for (const f of files) {
      bump("INV-03");
      if (!existsSync(join(dir, f))) {
        violate("INV-03", `${id}: missing file ${f}`);
        ok4 = false;
      }
    }
    let schema = null;
    let zhRaw = "";
    let enRaw = "";
    try {
      schema = JSON.parse(readFileSync(join(dir, "schema.json"), "utf8"));
    } catch (e) {
      violate("INV-03", `${id}: schema.json not valid JSON (${e?.message ?? e})`);
      ok4 = false;
    }
    if (schema) {
      // INV-39 分区计数须在回填前进行(verify-entries.mjs:338-342 同一回填在其检查前发生)
      const cm = schema.promptTemplate?.captureManifest;
      if (cm === undefined) {
        capturePartition.default += 1;
        // 校验口径与删除前一致(round31 C3):缺省即回填 DEFAULT_CAPTURE_MANIFEST
        schema.promptTemplate.captureManifest = DEFAULT_CAPTURE_MANIFEST;
      } else if (cm.mode === "deterministic") {
        capturePartition.deterministic += 1;
      } else {
        capturePartition.staticExplicit += 1;
      }
    }
    if (existsSync(join(dir, "zh.mdx"))) zhRaw = readFileSync(join(dir, "zh.mdx"), "utf8");
    if (existsSync(join(dir, "en.mdx"))) enRaw = readFileSync(join(dir, "en.mdx"), "utf8");
    const demoPath = join(dir, "demo", "Demo.tsx");
    const demoRaw = existsSync(demoPath) ? readFileSync(demoPath, "utf8") : "";
    if (!ok4) continue;
    entries.set(id, { cat, slug, schema, zhRaw, enRaw, demoRaw });
  }
}

for (const [id, e] of entries) {
  const { cat, slug, schema, zhRaw, enRaw, demoRaw } = e;
  const s = `${id}`;

  /* INV-04/05/06:mdx 与 demo 体积/结构 */
  bump("INV-04");
  if (zhRaw.length < 400) violate("INV-04", `${s}: zh.mdx too short (${zhRaw.length} bytes)`);
  if ((zhRaw.match(/\n## /g) ?? []).length < 3) violate("INV-04", `${s}: zh.mdx needs >= 3 h2 sections`);
  bump("INV-05");
  if (enRaw.length < 400) violate("INV-05", `${s}: en.mdx too short (${enRaw.length} bytes)`);
  if ((enRaw.match(/\n## /g) ?? []).length < 3) violate("INV-05", `${s}: en.mdx needs >= 3 h2 sections`);
  bump("INV-06");
  if (demoRaw.length < 500) violate("INV-06", `${s}: Demo.tsx suspiciously small (${demoRaw.length} bytes)`);

  /* INV-07/08/09/10/11:顶层标量 */
  bump("INV-07");
  if (typeof schema.name !== "string" || !schema.name) violate("INV-07", `${s}: schema.name missing`);
  bump("INV-08");
  if (typeof schema.nameZh !== "string" || !schema.nameZh.trim()) violate("INV-08", `${s}: schema.nameZh missing/empty`);
  bump("INV-09");
  if (schema.category !== cat) violate("INV-09", `${s}: schema.category "${schema.category}" != directory "${cat}"`);
  bump("INV-10");
  if (!["apple", "m3", "fluent", "web-std", "component-lib", "community"].includes(schema.system)) {
    violate("INV-10", `${s}: schema.system "${schema.system}" invalid`);
  }
  bump("INV-11");
  if (!Number.isInteger(schema.star) || schema.star < 1 || schema.star > 3) violate("INV-11", `${s}: schema.star invalid (${schema.star})`);

  /* INV-12/13:双语字段与数组 */
  bump("INV-12", 5);
  for (const [k, v] of [["tagline", schema.tagline], ["origin", schema.origin], ["a11y", schema.a11y], ["browserSupport.note", schema.browserSupport?.note], ["fallback", schema.fallback]]) {
    if (!isBilingual(v)) violate("INV-12", `${s}.${k}: not bilingual`);
  }
  bump("INV-13");
  if (!Array.isArray(schema.aliases)) violate("INV-13", `${s}: aliases not array`);
  if (!Array.isArray(schema.scenarios?.use)) violate("INV-13", `${s}: scenarios.use not array`);
  if (!Array.isArray(schema.scenarios?.avoid)) violate("INV-13", `${s}: scenarios.avoid not array`);
  bump("INV-13", (schema.scenarios?.use?.length ?? 0) + (schema.scenarios?.avoid?.length ?? 0));
  for (const [i, x] of (schema.scenarios?.use ?? []).entries()) if (!isBilingual(x)) violate("INV-13", `${s}.scenarios.use[${i}] not bilingual`);
  for (const [i, x] of (schema.scenarios?.avoid ?? []).entries()) if (!isBilingual(x)) violate("INV-13", `${s}.scenarios.avoid[${i}] not bilingual`);

  /* INV-14:来源 */
  bump("INV-14");
  if (!Array.isArray(schema.sources) || schema.sources.length < 1) violate("INV-14", `${s}: needs >= 1 source`);
  bump("INV-14", schema.sources?.length ?? 0);
  for (const [i, u] of (schema.sources ?? []).entries()) {
    if (typeof u !== "string" || !/^https?:\/\//.test(u)) violate("INV-14", `${s}: sources[${i}] not an http URL`);
  }

  /* INV-15…22:参数 */
  bump("INV-15");
  if (!Array.isArray(schema.params) || schema.params.length < 1) violate("INV-15", `${s}: params missing/empty`);
  bump("INV-15", schema.params?.length ?? 0);
  for (const [i, p] of (schema.params ?? []).entries()) {
    const pp = `${s}.params[${i}](${p?.name ?? "?"})`;
    if (typeof p.name !== "string" || !p.name) violate("INV-15", `${pp}: name missing`);
    if (!["color", "dimension", "number", "cubicBezier", "enum", "shadow"].includes(p.type)) violate("INV-15", `${pp}: type "${p.type}" invalid`);
    if (!isBilingual(p.effect)) violate("INV-15", `${pp}.effect: not bilingual`);
    bump("INV-16");
    if (p.cssVar !== undefined && !/^--[\w-]+$/.test(p.cssVar)) violate("INV-16", `${pp}: cssVar "${p.cssVar}" invalid`);
    switch (p.type) {
      case "dimension": {
        bump("INV-17");
        if (typeof p.unit !== "string" || !p.unit) violate("INV-17", `${pp}: unit missing`);
        for (const k of ["min", "max", "step", "default"]) {
          if (typeof p[k] !== "number") violate("INV-17", `${pp}: ${k} not number`);
        }
        if (typeof p.min === "number" && typeof p.max === "number" && p.min > p.max) violate("INV-17", `${pp}: min > max`);
        break;
      }
      case "number": {
        bump("INV-18");
        for (const k of ["min", "max", "step", "default"]) {
          if (typeof p[k] !== "number") violate("INV-18", `${pp}: ${k} not number`);
        }
        break;
      }
      case "color": {
        bump("INV-19");
        if (!["oklch", "hex"].includes(p.format)) violate("INV-19", `${pp}: format "${p.format}" invalid`);
        if (typeof p.default !== "string" || !p.default) violate("INV-19", `${pp}: default missing`);
        if (p.format === "hex" && typeof p.default === "string" && !/^#[0-9a-fA-F]{3,8}$/.test(p.default)) {
          violate("INV-19", `${pp}: hex default malformed`);
        }
        break;
      }
      case "cubicBezier": {
        bump("INV-20");
        if (!Array.isArray(p.default) || p.default.length !== 4 || !p.default.every((n) => typeof n === "number" && Number.isFinite(n))) {
          violate("INV-20", `${pp}: default must be [x1,y1,x2,y2] numbers`);
        }
        break;
      }
      case "enum": {
        bump("INV-21");
        if (!Array.isArray(p.options) || p.options.length < 2) violate("INV-21", `${pp}: options needs >= 2`);
        const vals = new Set((p.options ?? []).map((o) => o?.value));
        bump("INV-21", p.options?.length ?? 0);
        for (const [j, o] of (p.options ?? []).entries()) if (!isBilingual(o?.label)) violate("INV-21", `${pp}.options[${j}].label not bilingual`);
        if (typeof p.default !== "string" || !vals.has(p.default)) violate("INV-21", `${pp}: default "${p.default}" not in options`);
        break;
      }
      case "shadow": {
        bump("INV-22");
        if (!Array.isArray(p.default) || p.default.length < 1) violate("INV-22", `${pp}: shadow default needs >= 1 layer`);
        bump("INV-22", p.default?.length ?? 0);
        for (const [j, l] of (p.default ?? []).entries()) {
          for (const k of ["x", "y", "blur", "color"]) if (l?.[k] === undefined) violate("INV-22", `${pp}.layers[${j}]: ${k} missing`);
          if (typeof l?.color !== "string" || !l.color) violate("INV-22", `${pp}.layers[${j}]: color missing`);
        }
        break;
      }
    }
  }

  /* INV-23:技法封闭词表 */
  bump("INV-23");
  if (schema.techniques !== undefined) {
    if (!Array.isArray(schema.techniques) || schema.techniques.length < 1) {
      violate("INV-23", `${s}: techniques present but not a non-empty array`);
    } else {
      bump("INV-23", schema.techniques.length);
      for (const [i, t] of schema.techniques.entries()) {
        if (typeof t !== "string" || !TECHNIQUE_IDS.has(t)) violate("INV-23", `${s}: techniques[${i}] "${t}" not in closed vocabulary`);
      }
    }
  }

  /* INV-24:参数皮肤预设 */
  bump("INV-24");
  if (schema.presets !== undefined) {
    if (!Array.isArray(schema.presets) || schema.presets.length < 1) {
      violate("INV-24", `${s}: presets present but not a non-empty array`);
    } else {
      const paramNames = new Set((schema.params ?? []).map((p) => p?.name));
      const presetKeys = new Set();
      bump("INV-24", schema.presets.length);
      for (const [i, preset] of schema.presets.entries()) {
        if (!isBilingual(preset?.name)) violate("INV-24", `${s}.presets[${i}].name not bilingual`);
        const key = typeof preset?.name?.zh === "string" ? preset.name.zh : String(i);
        if (presetKeys.has(key)) violate("INV-24", `${s}: presets[${i}] duplicate preset name "${key}"`);
        presetKeys.add(key);
        if (!preset?.values || typeof preset.values !== "object" || Array.isArray(preset.values)) {
          violate("INV-24", `${s}: presets[${i}].values not a plain object`);
          continue;
        }
        if (Object.keys(preset.values).length < 1) violate("INV-24", `${s}: presets[${i}].values empty`);
        for (const k of Object.keys(preset.values)) {
          if (!paramNames.has(k)) violate("INV-24", `${s}: presets[${i}].values key "${k}" not a param of this entry`);
        }
      }
    }
  }

  /* INV-25:promptTemplate 基线 */
  bump("INV-25");
  const pt = schema.promptTemplate;
  if (!pt) {
    violate("INV-25", `${s}: promptTemplate missing`);
  } else {
    if (!isBilingual(pt.goal)) violate("INV-25", `${s}.promptTemplate.goal not bilingual`);
    if (!Array.isArray(pt.acceptance) || pt.acceptance.length < 1) violate("INV-25", `${s}: promptTemplate.acceptance empty`);
    bump("INV-25", pt.acceptance?.length ?? 0);
    for (const [i, a] of (pt.acceptance ?? []).entries()) if (!isBilingual(a)) violate("INV-25", `${s}.promptTemplate.acceptance[${i}] not bilingual`);

    /* INV-26/27:scene 条件断言 */
    if (pt.scene !== undefined) {
      bump("INV-26", 2);
      if (!isBilingual(pt.scene)) violate("INV-26", `${s}.promptTemplate.scene not bilingual`);
      for (const loc of ["zh", "en"]) {
        const text = pt.scene?.[loc];
        if (typeof text !== "string" || !text.trim()) continue; // 结构问题由 INV-26 双语检查报告
        if (!/\d/.test(text)) violate("INV-26", `${s}.promptTemplate.scene.${loc}: needs >= 1 numeric value`);
        if (!INTERACTION_VERB_RE.test(text)) violate("INV-26", `${s}.promptTemplate.scene.${loc}: needs >= 1 interaction verb`);
        bump("INV-27", 2);
        const words = countWords(text);
        if (words < 50 || words > 130) violate("INV-27", `${s}.promptTemplate.scene.${loc}: word count ${words} outside 50-130`);
      }
    }

    /* INV-28: v2 字段与 schemaVersion 联动 */
    const v2Fields = ["creativeDirection", "referenceHierarchy", "specContract", "antiDefaults", "motionChoreography", "characterPerformance", "acceptanceEvidence", "recorder", "interaction", "captureManifest"];
    bump("INV-28");
    if (pt.schemaVersion !== 2 && v2Fields.some((k) => pt[k] !== undefined)) {
      violate("INV-28", `${s}: v2 prompt fields require promptTemplate.schemaVersion: 2`);
    }

    /* INV-29…36: v2 结构 */
    if (pt.schemaVersion === 2) {
      bump("INV-29");
      for (const key of ["scene", "interface", "interaction", "captureManifest"]) {
        if (pt[key] === undefined) violate("INV-29", `${s}: v2 promptTemplate.${key} missing`);
      }
      for (const key of ["creativeDirection", "referenceHierarchy", "specContract", "motionChoreography", "characterPerformance"]) {
        if (pt[key] !== undefined && !isBilingual(pt[key])) violate("INV-25", `${s}.promptTemplate.${key} not bilingual`);
      }
      bump("INV-30");
      if (pt.antiDefaults !== undefined) {
        const ad = pt.antiDefaults;
        if (!Array.isArray(ad.banned) || !Array.isArray(ad.required) || ad.banned.length < 2 || ad.required.length < 2) {
          violate("INV-30", `${s}: v2 antiDefaults needs >=2 banned and >=2 required rules`);
        }
        bump("INV-30", (ad.banned?.length ?? 0) + (ad.required?.length ?? 0));
        for (const [i, x] of (ad.banned ?? []).entries()) if (!isBilingual(x)) violate("INV-30", `${s}.antiDefaults.banned[${i}] not bilingual`);
        for (const [i, x] of (ad.required ?? []).entries()) if (!isBilingual(x)) violate("INV-30", `${s}.antiDefaults.required[${i}] not bilingual`);
      }

      /* INV-31: 交互契约 */
      bump("INV-31");
      if (pt.interaction !== undefined) {
        const c = pt.interaction;
        if (c.version !== 1) violate("INV-31", `${s}: interaction.version must be 1`);
        bump("INV-31", 9);
        for (const key of ["trigger", "interruption", "keyboard", "pointerTouch", "focus", "feedback", "reducedCalm", "fallback", "character"]) {
          if (!isBilingual(c[key])) violate("INV-31", `${s}.interaction.${key} not bilingual`);
        }
        if (!Array.isArray(c.states) || c.states.length < 1) violate("INV-31", `${s}: interaction.states needs >=1 state`);
        bump("INV-31", c.states?.length ?? 0);
        for (const [i, state] of (c.states ?? []).entries()) if (!isBilingual(state)) violate("INV-31", `${s}.interaction.states[${i}] not bilingual`);
        if (!["static", "standard", "surface", "expressive"].includes(c.motionProfile)) violate("INV-31", `${s}: interaction.motionProfile invalid`);
        if (!["authored", "derived"].includes(c.provenance?.source) || !["approved", "pending"].includes(c.provenance?.review)) {
          violate("INV-31", `${s}: interaction.provenance invalid`);
        }
      }

      /* INV-32/33/39: 捕获清单 */
      bump("INV-32");
      if (pt.captureManifest !== undefined) {
        const c = pt.captureManifest;
        if (c.version !== 1) violate("INV-32", `${s}: captureManifest.version must be 1`);
        if (!["static", "deterministic"].includes(c.mode)) violate("INV-32", `${s}: captureManifest.mode invalid`);
        if (!Number.isInteger(c.fps) || c.fps < 1 || c.fps > 120) violate("INV-32", `${s}: captureManifest.fps invalid`);
        if (!Number.isInteger(c.durationSteps) || c.durationSteps < 1) violate("INV-32", `${s}: captureManifest.durationSteps invalid`);
        if (!Number.isInteger(c.seed) || c.seed < 0) violate("INV-32", `${s}: captureManifest.seed invalid`);
        bump("INV-32", 6);
        for (const key of ["checkpoints", "viewports", "themes", "settleRules", "forbiddenInputs", "artifacts"]) {
          if (!Array.isArray(c[key]) || c[key].length < 1) violate("INV-32", `${s}: captureManifest.${key} needs >=1 item`);
        }
        if (!["authored", "derived"].includes(c.provenance?.source) || !["approved", "pending"].includes(c.provenance?.review)) {
          violate("INV-32", `${s}: captureManifest.provenance invalid`);
        }
        bump("INV-33");
        if (c.mode === "deterministic" && pt.recorder === undefined) violate("INV-33", `${s}: deterministic captureManifest requires recorder`);
      }

      /* INV-35: 验收证据 */
      bump("INV-35");
      if (!Array.isArray(pt.acceptanceEvidence) || pt.acceptanceEvidence.length < 1) {
        violate("INV-35", `${s}: v2 acceptanceEvidence needs >=1 record`);
      } else {
        const ids = new Set();
        bump("INV-35", pt.acceptanceEvidence.length);
        for (const [i, ev] of pt.acceptanceEvidence.entries()) {
          const p = `${s}.promptTemplate.acceptanceEvidence[${i}]`;
          if (!ev || typeof ev.id !== "string" || !ev.id) violate("INV-35", `${p}.id missing`);
          else if (ids.has(ev.id)) violate("INV-35", `${p}.id duplicate: ${ev.id}`);
          else ids.add(ev.id);
          if (!Array.isArray(ev.checkIds) || ev.checkIds.length < 1) violate("INV-35", `${p}.checkIds missing`);
          if (!["computed-style", "screenshot-diff", "pixel-diff", "trace", "static-scan", "hybrid", "manual"].includes(ev.method)) violate("INV-35", `${p}.method invalid`);
          if (!ev.target || !ev.artifact || !ev.environment) violate("INV-35", `${p}: target/artifact/environment required`);
          if (!ev.threshold || typeof ev.threshold !== "object" || Array.isArray(ev.threshold)) violate("INV-35", `${p}.threshold must be an object`);
        }
      }

      /* INV-34: recorder */
      bump("INV-34");
      const r = pt.recorder;
      if (r) {
        if (r.clock !== "integer-step") violate("INV-34", `${s}: recorder.clock must be integer-step`);
        if (!Number.isInteger(r.fps) || r.fps < 1 || r.fps > 120) violate("INV-34", `${s}: recorder.fps invalid`);
        if (!Number.isInteger(r.durationSteps) || r.durationSteps < 1) violate("INV-34", `${s}: recorder.durationSteps invalid`);
        if (!Number.isInteger(r.seed) || r.seed < 0 || r.seed > 0xffffffff) violate("INV-34", `${s}: recorder.seed invalid`);
        bump("INV-34", 5);
        for (const key of ["query", "readyHook", "renderHook", "loopHook", "capture"]) if (!r[key]) violate("INV-34", `${s}: recorder.${key} missing`);
        if (!r.selectors || typeof r.selectors !== "object" || Object.keys(r.selectors).length < 1) violate("INV-34", `${s}: recorder.selectors missing`);
        if (!Array.isArray(r.waitFor) || r.waitFor.length < 1) violate("INV-34", `${s}: recorder.waitFor missing`);
        if (!r.outputs || typeof r.outputs !== "object") violate("INV-34", `${s}: recorder.outputs missing`);
        if (!Array.isArray(r.determinismRules) || r.determinismRules.length < 1) violate("INV-34", `${s}: recorder.determinismRules missing`);
      }
    }

    /* INV-36: visualChecks */
    bump("INV-36");
    if (pt.visualChecks !== undefined) {
      if (!Array.isArray(pt.visualChecks) || pt.visualChecks.length < 1) {
        violate("INV-36", `${s}: promptTemplate.visualChecks needs >= 1 item when present`);
      } else {
        bump("INV-36", pt.visualChecks.length);
        for (const [i, v] of pt.visualChecks.entries()) {
          if (typeof v !== "string" || !v.trim()) violate("INV-36", `${s}.promptTemplate.visualChecks[${i}] empty`);
        }
      }
    }
  }

  /* INV-37: 契约台账钉(provenance census) */
  bump("INV-37");
  const prov = schema.promptTemplate?.interaction?.provenance;
  if (prov?.review === "approved") approvedCount += 1;
  else if (prov?.source === "derived" && prov?.review === "pending") derivedPendingCount += 1;
  else violate("INV-37", `${s}: provenance invalid (${prov?.source ?? "?"}/${prov?.review ?? "?"})`);

  /* INV-38: 契约字段质量(与 check-contracts.mjs 同口径) */
  {
    const contract = schema.promptTemplate?.interaction;
    const EXTRACTED_FIELDS = ["trigger", "interruption", "keyboard", "pointerTouch", "focus", "feedback", "reducedCalm", "character"];
    const fields = [...EXTRACTED_FIELDS, "fallback"].map((name) => [name, contract?.[name]])
      .concat((contract?.states ?? []).map((state, index) => [`states[${index}]`, state]));
    for (const [name, pair] of fields) {
      bump("INV-38", 2);
      const zhT = typeof pair?.zh === "string" ? pair.zh : "";
      const enT = typeof pair?.en === "string" ? pair.en : "";
      const isDefault = (field, locale, text) => text === (CONTRACT_DEFAULTS[field]?.[locale] ?? null);
      const isNA = (locale, text) => NOT_APPLICABLE[locale].test(text);
      if (isDefault(name, "zh", zhT) !== isDefault(name, "en", enT) || isNA("zh", zhT) !== isNA("en", enT)) {
        violate("INV-38", `${s}.${name}: zh/en default-or-not disagrees (bilingual atomic pairing)`);
      }
      for (const locale of ["zh", "en"]) {
        const text = locale === "zh" ? zhT : enT;
        if (/!\s*$/u.test(text)) violate("INV-38", `${s}.${name}.${locale}: ends with '!'`);
        if (!EXTRACTED_FIELDS.includes(name)) continue;
        if (!bracketsBalanced(text)) violate("INV-38", `${s}.${name}.${locale}: brackets unbalanced`);
      }
    }
    for (const slot of DEGRADATION_EXCLUDED_SLOTS) {
      bump("INV-38", 2);
      for (const locale of ["zh", "en"]) {
        if (isDegradationNote(contract?.[slot]?.[locale], locale)) violate("INV-38", `${s}.${slot}.${locale}: degradation note present`);
      }
    }
  }

  /* INV-39: 分区计数已在加载时完成(回填前);此处只断言缺省回填口径 */
  bump("INV-39");
  if (DEFAULT_CAPTURE_MANIFEST.mode !== "static") violate("INV-39", "DEFAULT_CAPTURE_MANIFEST.mode 非 static,缺省口径漂移");

  /* INV-40/41: subgroup 纪律 */
  bump("INV-40");
  if (cat === "components" && !["basic", "form", "feedback", "data", "navigation", "other", "ai"].includes(schema.subgroup)) {
    violate("INV-40", `${s}: schema.subgroup "${schema.subgroup}" invalid (must be one of basic/form/feedback/data/navigation/other/ai)`);
  }
  bump("INV-41");
  if (cat !== "components" && schema.subgroup !== undefined) {
    violate("INV-41", `${s}: 非 components 条目不应带 subgroup 字段 (got "${schema.subgroup}")`);
  }
}

/* INV-37/39 汇总钉 */
if (approvedCount !== 2 || derivedPendingCount !== 264) {
  violate("INV-37", `approved=${approvedCount} derivedPending=${derivedPendingCount},期望 2 + 264(check-contracts.mjs:108 计数钉)`);
}
if (capturePartition.deterministic !== 2) {
  violate("INV-39", `deterministic captureManifest=${capturePartition.deterministic},期望 2(check-contracts.mjs:117 计数钉)`);
}
if (capturePartition.default !== 260 || capturePartition.staticExplicit !== 4) {
  violate("INV-39", `缺省 captureManifest=${capturePartition.default},显式 static=${capturePartition.staticExplicit},期望 260 + 4(实测分区;数据层纪律:仅 round31+ 波次的 6 条显式清单)`);
}

/* ══ 精选关系注册表(INV-42 … INV-49)══ */
// 解析 TS 单引号/双引号字符串字面量中的 P_* 元组常量(处理 \\ \" \t 等转义)
function unescapeTs(s) {
  return s.replace(/\\(.)/g, (m, c) => ({ n: "\n", t: "\t", r: "\r" }[c] ?? c));
}
function parseTupleConsts(src) {
  const map = {};
  const re = /(?:const|export const)\s+(P_[A-Z0-9_]+)\s*=\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(src))) map[m[1]] = unescapeTs(m[2]);
  return map;
}
// 提取 expandCurated({ ... }) 的对象体(括号配平,处理字符串字面量)
function extractExpandCuratedBody(src, from = 0) {
  const start = src.indexOf("expandCurated({", from);
  if (start < 0) return null;
  const objStart = src.indexOf("{", start);
  let depth = 0, inStr = false, esc = false;
  for (let i = objStart; i < src.length; i += 1) {
    const c = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{") depth += 1;
    else if (c === "}") {
      depth -= 1;
      if (depth === 0) return src.slice(objStart, i + 1);
    }
  }
  return null;
}
function parseCuratedKeys(body) {
  const out = {};
  const re = /"([a-z-]+\/[a-z0-9-]+)"\s*:\s*\[([^\]]*)\]/g;
  let m;
  while ((m = re.exec(body))) out[m[1]] = m[2].split(",").map((s) => s.trim()).filter(Boolean);
  return out;
}

const allSlugs = new Set(entries.keys());
const KINDS = new Set(["requires", "extends", "pairs-with", "contrasts"]);
const relationSources = [];
{
  const relSrc = readFileSync(relationsFile, "utf8");
  const inlineBody = extractExpandCuratedBody(relSrc, relSrc.indexOf("expandCurated({"));
  if (!inlineBody) violate("INV-49", "relations.ts 内未找到 inline expandCurated 块(fail-closed)");
  relationSources.push({ file: "src/data/relations.ts(既有内联)", enforceEvidence: false, keys: inlineBody ? parseCuratedKeys(inlineBody) : {}, consts: parseTupleConsts(relSrc) });
  // 与 relations.ts curatedRelationSources 的 15 个 part 同清单顺序
  const PARTS = ["part-layout", "part-components", "part-dataviz-icons", "part-principles-ai", "part-materials-color", "part-theme-liquid", "part-demo-kit", "part-slider-a", "part-slider-b", "part-slider-c", "part-nav-a", "part-nav-b", "part-nav-c", "part-v14", "part-refresh"];
  for (const p of PARTS) {
    const f = join(relationsPartsDir, `${p}.ts`);
    if (!existsSync(f)) {
      violate("INV-42", `relations.part 缺失: ${p}.ts(curatedRelationSources 已登记)`);
      continue;
    }
    const src = readFileSync(f, "utf8");
    const body = extractExpandCuratedBody(src, 0);
    relationSources.push({ file: `src/data/relations.parts/${p}.ts`, enforceEvidence: true, keys: body ? parseCuratedKeys(body) : {}, consts: parseTupleConsts(src) });
  }
}

const perEntryQty = new Map(); // from -> { req, oth }
const symmetricPairs = new Map(); // "A|B"(排序) -> ["A-kind->B", ...](镜像边计数,不判违例:见 invariants.json INV-47 说明)
const exactDupes = new Map(); // "from|target|kind" -> 出现次数
let totalEdges = 0;
let mirrorPairs = 0;
for (const src of relationSources) {
  for (const [from, constNames] of Object.entries(src.keys)) {
    bump("INV-48");
    if (!allSlugs.has(from)) violate("INV-48", `[${src.file}] 精选关系来源条目 "${from}" 不存在于 src/content/entries`);
    if (!perEntryQty.has(from)) perEntryQty.set(from, { req: 0, oth: 0 });
    const qty = perEntryQty.get(from);
    for (const name of constNames) {
      const tup = src.consts[name];
      if (tup === undefined) {
        violate("INV-49", `[${src.file}] 引用了未定义的元组常量 ${name}`);
        continue;
      }
      const f = tup.split("\t");
      bump("INV-49");
      if (f.length !== 5) {
        violate("INV-49", `[${src.file}] ${name}: 元组段数 ${f.length} ≠ 5`);
        continue;
      }
      const [target, kind, , , evidence] = f;
      totalEdges += 1;
      if (kind === "requires") qty.req += 1;
      else qty.oth += 1;
      bump("INV-42");
      if (!/^[a-z-]+\/[a-z0-9-]+$/.test(target)) violate("INV-42", `[${src.file}] ${from} → "${target}": 目标缺分类前缀`);
      else if (!allSlugs.has(target)) violate("INV-42", `[${src.file}] 精选关系目标 "${target}" 不存在于 src/content/entries`);
      bump("INV-43");
      if (!KINDS.has(kind)) violate("INV-43", `[${src.file}] ${from} → ${target}: kind "${kind}" 不在四枚举内`);
      bump("INV-44");
      if (target === from) violate("INV-44", `[${src.file}] 精选关系自环: ${from} → ${target}`);
      if (src.enforceEvidence) {
        bump("INV-46");
        if (!evidence) violate("INV-46", `[${src.file}] ${from} → ${target}: 缺少 evidence(新增精选关系必须带目标条目正文逐字引文)`);
      }
      if (evidence) {
        bump("INV-46", 2);
        if (evidence.length > 60) violate("INV-46", `[${src.file}] ${from} → ${target}: evidence 超 60 字符(实测 ${evidence.length})`);
        const targetId = target;
        const entry = entries.get(targetId);
        if (entry) {
          const zhNorm = normWs(entry.zhRaw);
          const schemaNorm = normWs(JSON.stringify(entry.schema));
          const quote = normWs(evidence);
          if (!zhNorm.includes(quote) && !schemaNorm.includes(quote)) {
            violate("INV-46", `[${src.file}] ${from} → ${target}: 引文「${evidence}」未逐字命中目标条目 zh.mdx 或 schema.json(空白归一子串匹配)`);
          }
        }
      }
      if (kind === "pairs-with" || kind === "contrasts") {
        const key = [from, target].sort().join("|");
        if (!symmetricPairs.has(key)) symmetricPairs.set(key, []);
        symmetricPairs.get(key).push(`${from} --${kind}--> ${target}`);
      }
      const dupeKey = `${from}|${target}|${kind}`;
      exactDupes.set(dupeKey, (exactDupes.get(dupeKey) ?? 0) + 1);
    }
  }
}
for (const [from, qty] of perEntryQty) {
  bump("INV-45");
  if (qty.req > 2 || qty.oth > 5) violate("INV-45", `条目 "${from}" 精选关系超数量纪律(requires ${qty.req}/≤2,其余 ${qty.oth}/≤5)`);
}
for (const [dupeKey, count] of exactDupes) {
  bump("INV-47");
  if (count > 1) violate("INV-47", `完全重复的精选关系边 ${dupeKey} 出现 ${count} 次`);
}
for (const [key, list] of symmetricPairs) {
  if (list.length > 1) mirrorPairs += 1;
}

/* ══ INV-50 / INV-51:计数钉 ══ */
bump("INV-50");
const componentsExpected = EXPECTED.components?.length ?? -1;
const componentsActual = actual.components?.length ?? -1;
if (componentsExpected !== 69) violate("INV-50", `verify-entries COMPONENT 清单 ${componentsExpected} ≠ 69`);
if (componentsActual !== 69) violate("INV-50", `components 目录条目 ${componentsActual} ≠ 69(verify-registry/generate-registry/mcp 三口径同钉)`);
for (const slug of actual.components ?? []) {
  bump("INV-50");
  for (const f of ["schema.json", join("demo", "Demo.tsx"), "zh.mdx"]) {
    if (!existsSync(join(entriesRoot, "components", slug, f))) violate("INV-50", `components/${slug}: 三件套缺 ${f}`);
  }
}

bump("INV-51");
if (totalExpected !== 266 || entries.size !== 266) violate("INV-51", `条目总数 ${entries.size}/期望 ${totalExpected} ≠ 266(计数钉:test-mcp-server.mjs:367-368 等)`);
{
  const motionCount = actual.motion?.length ?? 0;
  bump("INV-51");
  if (motionCount !== 49) violate("INV-51", `motion 条目 ${motionCount} ≠ 49(test-mcp-server.mjs:368 计数钉)`);
  bump("INV-51");
  if ((actual.icons?.length ?? 0) !== EXPECTED.icons?.length) violate("INV-51", `icons ${actual.icons?.length} ≠ 清单 ${EXPECTED.icons?.length}`);
  bump("INV-51");
  if ((actual.dataviz?.length ?? 0) !== EXPECTED.dataviz?.length) violate("INV-51", `dataviz ${actual.dataviz?.length} ≠ 清单 ${EXPECTED.dataviz?.length}`);
}

/* ══ 汇总 ══ */
const localeFiles = entries.size * 2; // zh.mdx + en.mdx
const summary = {
  entries: entries.size,
  expected: totalExpected,
  locales: 2,
  localeFiles,
  relationEdges: totalEdges,
  relationSources: relationSources.length,
  relationMirrorPairs: mirrorPairs,
  capturePartition: capturePartition,
  techniquesVocab: TECHNIQUE_IDS.size,
  invariantIds: Object.keys(stats).sort(),
  checkedUnits: Object.values(stats).reduce((a, b) => a + b, 0),
  violations: violations.length,
};

if (violations.length > 0) {
  console.error(`\n=== ${violations.length} violation(s) ===`);
  for (const v of violations) console.error(` - [${v.inv}] ${v.detail}`);
  console.error(JSON.stringify({ ...summary, ok: false }));
  process.exit(1);
}
console.log(JSON.stringify({ ...summary, ok: true }));
console.log(`census: PASS — 域规模 ${entries.size} 条目 × ${summary.locales} locale(zh/en)= ${localeFiles} 个 locale 文件,关系边 ${totalEdges} 条(来自 ${relationSources.length} 个来源),技法词表 ${TECHNIQUE_IDS.size} 条`);
console.log(`census: 数据类不变量 INV-01…INV-51 全部通过(${Object.keys(stats).length} 个断言组 / ${summary.checkedUnits} 个检查单元)`);
process.exit(0);
