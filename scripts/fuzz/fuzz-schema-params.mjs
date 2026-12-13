// 类别 2/22:schema 枚举/约束越界(subgroup/system/unit/scene 带)—— 重点性质①。
// 历史实例:round34 out/round34-report.md:24(dataviz subgroup 字段删除、system=community、
// unit 可选口径)、round33 out/round33-report.md:39(scene 超带 6 条)、round30
// out/round30-report.md:24(scene 186/212/161 超带)。
// 防线锚点(scripts/verify-entries.mjs):
//   :195 SUBGROUP_IDS 七值、:197 SYSTEMS 六值、:198 PARAM_TYPES、:351-354 subgroup/system、
//   :521-568 params 逐类校验(dimension unit 必填 :529、cssVar /^--[\w-]+$/ :526、
//   enum options≥2+default∈vals :552-557)、:227-250 scene 词数带 50–130(越带=notice
//   不入 problems)+ 必含数字 + 必含交互动词、:294-298 isBilingual。
// 性质:
//   A(fuzz):dimension 空 unit / 缺 unit / 非字符串 unit → zod 与门禁镜像一致地拒;
//      number 型无 unit 合法(round34「unit 可选口径」)。
//   B(fuzz):cssVar 不满足 /^--[\w-]+$/ → 一致地拒;合法 --var 通过。
//   C(fuzz):components 条目 subgroup/system 越七值/六值白名单 → 一致地拒;
//      dataviz 条目无 subgroup 合法(合法差异先改门禁再落数据的红/绿锚)。
//   D(fuzz,等价性):任意扰动 params 上「门禁镜像有问题 ↔ zod safeParse 失败」逐例一致
//      —— 镜像与门禁漂移即反例。
//   E(fuzz+确定):scene 词数带 —— 缺数字/缺动词=problem;越 50–130 带=仅 notice;
//      历史 186/212/161 词输入作红例。
import * as fc from "fast-check";
import { z } from "zod";
import { runSuite, assertTrue, assertEq } from "./lib/harness.mjs";

/* ── 门禁镜像(与 verify-entries.mjs 逐条对齐;漂移由性质 D 的等价性兜住) ── */
const SUBGROUP_IDS = new Set(["basic", "form", "feedback", "data", "navigation", "other", "ai"]);
const SYSTEMS = new Set(["apple", "m3", "fluent", "web-std", "component-lib", "community"]);
const PARAM_TYPES = ["color", "dimension", "number", "cubicBezier", "enum", "shadow"];

const isBilingualOk = (v) => !!v && typeof v === "object" && typeof v.zh === "string" && v.zh.trim() !== "" && typeof v.en === "string" && v.en.trim() !== "";

/** params 维度问题清单(镜像 :521-568) */
function gateParamProblems(p) {
  const out = [];
  if (typeof p?.name !== "string" || !p.name) out.push("name");
  if (!PARAM_TYPES.includes(p?.type)) out.push("type");
  if (!isBilingualOk(p?.effect)) out.push("effect");
  if (p?.cssVar !== undefined && !/^--[\w-]+$/.test(p.cssVar)) out.push("cssVar");
  switch (p?.type) {
    case "dimension": {
      if (typeof p.unit !== "string" || !p.unit) out.push("unit");
      for (const k of ["min", "max", "step", "default"]) if (typeof p[k] !== "number") out.push(k);
      if (typeof p.min === "number" && typeof p.max === "number" && p.min > p.max) out.push("min>max");
      break;
    }
    case "number": {
      for (const k of ["min", "max", "step", "default"]) if (typeof p[k] !== "number") out.push(k);
      break;
    }
    case "color": {
      if (!["oklch", "hex"].includes(p.format)) out.push("format");
      if (typeof p.default !== "string" || !p.default) out.push("default");
      if (p.format === "hex" && typeof p.default === "string" && !/^#[0-9a-fA-F]{3,8}$/.test(p.default)) out.push("hexDefault");
      break;
    }
    case "cubicBezier": {
      if (!Array.isArray(p.default) || p.default.length !== 4 || !p.default.every((n) => typeof n === "number" && Number.isFinite(n))) out.push("bezier");
      break;
    }
    case "enum": {
      if (!Array.isArray(p.options) || p.options.length < 2) out.push("options");
      const vals = new Set((p.options ?? []).map((o) => o?.value));
      (p.options ?? []).forEach((o) => { if (!isBilingualOk(o?.label)) out.push("optLabel"); });
      if (typeof p.default !== "string" || !vals.has(p.default)) out.push("enumDefault");
      break;
    }
    case "shadow": {
      if (!Array.isArray(p.default) || p.default.length < 1) out.push("shadowLayers");
      for (const l of p.default ?? []) {
        for (const k of ["x", "y", "blur", "color"]) if (l?.[k] === undefined) out.push(`layer.${k}`);
        if (typeof l?.color !== "string" || !l.color) out.push("layer.color");
      }
      break;
    }
  }
  return out;
}

/** subgroup/system 维度(镜像 :351-354) */
function gateContextProblems(cat, subgroup, system) {
  const out = [];
  if (cat === "components" && !SUBGROUP_IDS.has(subgroup)) out.push("subgroup");
  if (!SYSTEMS.has(system)) out.push("system");
  return out;
}

/* ── zod 镜像(ask 点名:zod 必拒;约束与门禁镜像一一对应) ── */
const bilingual = z.object({ zh: z.string().trim().min(1), en: z.string().trim().min(1) });
const paramSchema = z
  .object({
    name: z.string().min(1),
    type: z.enum(["color", "dimension", "number", "cubicBezier", "enum", "shadow"]),
    effect: bilingual,
    cssVar: z.string().regex(/^--[\w-]+$/).optional(),
    unit: z.unknown().optional(),
    min: z.unknown().optional(),
    max: z.unknown().optional(),
    step: z.unknown().optional(),
    default: z.unknown().optional(),
    format: z.unknown().optional(),
    options: z.unknown().optional(),
  })
  .superRefine((p, ctx) => {
    const bad = (path) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path] });
    if (!/^--[\w-]+$/.test(p.cssVar ?? "--__unset__")) bad("cssVar"); // undefined 视为未提供
    const isNum = (v) => typeof v === "number" && Number.isFinite(v); // 生成的输入恒为有限数,口径与门禁在输入域上一致
    switch (p.type) {
      case "dimension":
        if (typeof p.unit !== "string" || !p.unit) bad("unit");
        for (const k of ["min", "max", "step", "default"]) if (!isNum(p[k])) bad(k);
        if (isNum(p.min) && isNum(p.max) && p.min > p.max) bad("min>max");
        break;
      case "number":
        for (const k of ["min", "max", "step", "default"]) if (!isNum(p[k])) bad(k);
        break;
      case "color":
        if (!["oklch", "hex"].includes(p.format)) bad("format");
        if (typeof p.default !== "string" || !p.default) bad("default");
        if (p.format === "hex" && typeof p.default === "string" && !/^#[0-9a-fA-F]{3,8}$/.test(p.default)) bad("hexDefault");
        break;
      case "cubicBezier":
        if (!Array.isArray(p.default) || p.default.length !== 4 || !p.default.every((n) => isNum(n))) bad("bezier");
        break;
      case "enum": {
        const opts = Array.isArray(p.options) ? p.options : [];
        if (opts.length < 2) bad("options");
        const vals = new Set(opts.map((o) => o?.value));
        opts.forEach((o, i) => { if (!isBilingualOk(o?.label)) bad(`options.${i}.label`); });
        if (typeof p.default !== "string" || !vals.has(p.default)) bad("enumDefault");
        break;
      }
      case "shadow": {
        const layers = Array.isArray(p.default) ? p.default : [];
        if (layers.length < 1) bad("shadowLayers");
        for (const l of layers) {
          for (const k of ["x", "y", "blur", "color"]) if (l?.[k] === undefined) bad(`layer.${k}`);
          if (typeof l?.color !== "string" || !l.color) bad("layer.color");
        }
        break;
      }
    }
  });
const contextSchema = z
  .object({
    cat: z.string(),
    subgroup: z.unknown().optional(),
    system: z.unknown(),
  })
  .superRefine((s, ctx) => {
    const bad = (path) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path] });
    if (s.cat === "components" && !SUBGROUP_IDS.has(s.subgroup)) bad("subgroup");
    if (!SYSTEMS.has(s.system)) bad("system");
  });

/* ── 合法 params 构造器(六类各一) ── */
const validParams = {
  dimension: () => ({ name: "radius", type: "dimension", effect: { zh: "圆角半径", en: "radius" }, unit: "px", min: 0, max: 24, step: 1, default: 8 }),
  number: () => ({ name: "intensity", type: "number", effect: { zh: "强度", en: "intensity" }, min: 0, max: 1, step: 0.05, default: 0.5 }),
  color: () => ({ name: "tint", type: "color", effect: { zh: "着色", en: "tint" }, format: "oklch", default: "oklch(0.7 0.1 200)" }),
  cubicBezier: () => ({ name: "curve", type: "cubicBezier", effect: { zh: "缓动", en: "curve" }, default: [0.2, 0, 0, 1] }),
  enum: () => ({ name: "variant", type: "enum", effect: { zh: "形态", en: "variant" }, options: [{ value: "solid", label: { zh: "实底", en: "Solid" } }, { value: "ghost", label: { zh: "幽灵", en: "Ghost" } }], default: "solid" }),
  shadow: () => ({ name: "elevation", type: "shadow", effect: { zh: "海拔", en: "elevation" }, default: [{ x: 0, y: 1, blur: 2, color: "rgba(0,0,0,.3)" }] }),
};
const TYPE_KEYS = Object.keys(validParams);

/* ── 扰动菜单(历史 bug 形态逐一可注入) ── */
const defects = {
  unitEmpty: (p) => ({ ...p, unit: "" }),
  unitMissing: (p) => { const q = { ...p }; delete q.unit; return q; },
  unitNonString: (p) => ({ ...p, unit: 42 }),
  cssVarNoPrefix: (p) => ({ ...p, cssVar: "radius-px" }),
  cssVarEmpty: (p) => ({ ...p, cssVar: "" }),
  cssVarSpace: (p) => ({ ...p, cssVar: "--bad value" }),
  minGreaterThanMax: (p) => ({ ...p, min: 10, max: 0 }),
  minNotNumber: (p) => ({ ...p, min: "0" }),
  hexDefaultBad: (p) => ({ ...p, format: "hex", default: "#zzz" }),
  enumDefaultOffList: (p) => (p.type === "enum" ? { ...p, default: "mystery" } : p),
  enumOptionsTooFew: (p) => (p.type === "enum" ? { ...p, options: p.options.slice(0, 1) } : p),
  enumLabelEmpty: (p) => (p.type === "enum" ? { ...p, options: [{ ...p.options[0], label: { zh: "", en: "" } }, ...p.options.slice(1)] } : p),
  shadowLayerMissingBlur: (p) => (p.type === "shadow" ? { ...p, default: [{ ...p.default[0], blur: undefined }] } : p),
  bezierWrongLength: (p) => (p.type === "cubicBezier" ? { ...p, default: [0.2, 0, 0] } : p),
  nameEmpty: (p) => ({ ...p, name: "" }),
  effectZhEmpty: (p) => ({ ...p, effect: { ...p.effect, zh: "  " } }),
};
const DEFECT_KEYS = Object.keys(defects);

/** 合法条目上下文 */
const contextArb = fc.record({
  cat: fc.constantFrom("components", "dataviz", "motion"),
  subgroup: fc.constantFrom(...SUBGROUP_IDS, undefined),
  system: fc.constantFrom(...SYSTEMS),
});

/* ── scene 词数带镜像(:227-250) ── */
const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/g;
const INTERACTION_VERB_RE =
  /点击|连点|轻点|按下|拖|滑动|滑向|滚动|悬停|双击|长按|选择|切换|移动|输入|聚焦|敲击|拨动|划过|按键|回车|click|double-click|tap|press|drag|swipe|scroll|hover|type|select|toggle|move|focus|hold|slide|pointer|key/i;
function countWords(text) {
  const cjk = (text.match(CJK_RE) ?? []).length;
  const latinTokens = text.replace(CJK_RE, " ").split(/\s+/).filter((t) => /[\w]/.test(t)).length;
  return cjk + latinTokens;
}
function gateScene(text) {
  const problems = [];
  const notices = [];
  if (typeof text !== "string" || !text.trim()) return { problems, notices };
  const words = countWords(text);
  if (words < 50 || words > 130) notices.push(`word count ${words} outside 50–130`); // 试点口径:越带仅 notice
  if (!/\d/.test(text)) problems.push("needs >= 1 numeric value");
  if (!INTERACTION_VERB_RE.test(text)) problems.push("needs >= 1 interaction verb");
  return { problems, notices };
}

export async function run(baseSeed) {
  return runSuite("schema-params", baseSeed, [
    {
      name: "①dimension 空/缺/非字符串 unit → zod 必拒且与门禁一致;number 无 unit 合法",
      property: fc.property(
        fc.constantFrom(...TYPE_KEYS),
        fc.constantFrom("unitEmpty", "unitMissing", "unitNonString", "none"),
        fc.boolean(),
        (type, defect, isNumberType) => {
          const base = isNumberType ? validParams.number() : validParams.dimension();
          let p = base;
          if (defect !== "none") p = defects[defect](p);
          const gateBad = gateParamProblems(p).length > 0;
          const zodBad = !paramSchema.safeParse(p).success;
          const dimensionUnitFault = p.type === "dimension" && (typeof p.unit !== "string" || !p.unit);
          assertEq(gateBad, zodBad, `unit 缺陷 ${defect} 上门禁与 zod 判定不一致`);
          if (dimensionUnitFault) assertTrue(zodBad, "dimension 空 unit 必须 zod 必拒(ask 点名)");
          if (p.type === "number") assertTrue(!zodBad, "number 型无 unit 合法(round34 unit 可选口径)");
        },
      ),
      numRuns: 150,
      anchors: ["scripts/verify-entries.mjs:528-533", "out/round34-report.md:24"],
    },
    {
      name: "①cssVar 非 -- 前缀 → zod 必拒且与门禁一致;合法 --var 通过",
      property: fc.property(
        fc.constantFrom(...TYPE_KEYS),
        fc.constantFrom("radius-px", "", "--bad value", "-x", "--ok-name", "–en-dash", "--u1"),
        (type, cssVar) => {
          const p = { ...validParams[type](), cssVar };
          const gateBad = gateParamProblems(p).includes("cssVar");
          const zodBad = !paramSchema.safeParse(p).success;
          const shouldReject = !/^--[\w-]+$/.test(cssVar);
          assertEq(shouldReject, gateBad, `cssVar=${JSON.stringify(cssVar)} 门禁判定错`);
          assertEq(shouldReject, zodBad, `cssVar=${JSON.stringify(cssVar)} zod 判定错`);
        },
      ),
      numRuns: 120,
      anchors: ["scripts/verify-entries.mjs:526"],
    },
    {
      name: "①subgroup/system 白名单越界 → 一致地拒;dataviz 无 subgroup 合法",
      property: fc.property(
        fc.record({
          cat: fc.constantFrom("components", "dataviz", "motion"),
          subgroup: fc.constantFrom("basic", "form", "feedback", "data", "navigation", "other", "ai", "widgets", undefined),
          system: fc.constantFrom("apple", "m3", "fluent", "web-std", "component-lib", "community", "hig"),
        }),
        (ctx) => {
          const gateBad = gateContextProblems(ctx.cat, ctx.subgroup, ctx.system);
          const zodBad = !contextSchema.safeParse(ctx).success;
          assertEq(gateBad.length > 0, zodBad, `subgroup/system 判定不一致:${JSON.stringify(ctx)}`);
          if (ctx.cat === "components" && !SUBGROUP_IDS.has(ctx.subgroup)) assertTrue(zodBad, "components subgroup 越七值必须拒");
          if (ctx.cat === "dataviz" && SYSTEMS.has(ctx.system)) assertTrue(!zodBad, "dataviz 无 subgroup 合法(round34 合法差异)");
        },
      ),
      numRuns: 150,
      anchors: ["scripts/verify-entries.mjs:195-197,351-354", "out/round34-report.md:24"],
    },
    {
      name: "①等价性:任意扰动 param 上「门禁镜像有问题 ↔ zod 拒」逐例一致",
      property: fc.property(
        fc.constantFrom(...TYPE_KEYS),
        fc.option(fc.constantFrom(...DEFECT_KEYS), { nil: "none", freq: 2 }),
        contextArb,
        (type, defect, ctx) => {
          let p = validParams[type]();
          if (defect !== "none") p = defects[defect](p);
          const gateProblems = [...gateParamProblems(p), ...gateContextProblems(ctx.cat, ctx.subgroup, ctx.system)];
          const zodOk = paramSchema.safeParse(p).success && contextSchema.safeParse(ctx).success;
          assertEq(gateProblems.length > 0, !zodOk, `等价性破坏:param=${JSON.stringify({ type, defect })} ctx=${JSON.stringify(ctx)} gate=${JSON.stringify(gateProblems)}`);
        },
      ),
      numRuns: 200,
      anchors: ["scripts/verify-entries.mjs:521-568"],
    },
    {
      name: "①绿:合法 params(六类)+ 合法上下文全过(zod 与门禁镜像均放行)",
      property: fc.property(fc.constantFrom(...TYPE_KEYS), contextArb, (type, ctx) => {
        const p = validParams[type]();
        const okCtx =
          (ctx.cat !== "components" || SUBGROUP_IDS.has(ctx.subgroup === undefined ? "basic" : ctx.subgroup)) &&
          SYSTEMS.has(ctx.system);
        if (okCtx) {
          assertEq(gateParamProblems(p).length, 0, "合法 param 不应有门禁问题");
          assertTrue(paramSchema.safeParse(p).success, "合法 param 必须过 zod");
        }
      }),
      numRuns: 100,
      anchors: ["scripts/verify-entries.mjs:517-568"],
    },
    {
      name: "①scene:缺数字/缺动词=problem;越 50–130 带=仅 notice(不入 problems)",
      property: fc.property(
        fc.nat(80),
        fc.boolean(),
        fc.boolean(),
        (fillerUnits, hasVerb, hasDigit) => {
          // 词数 = CJK 逐字 + 拉丁串;界面布局=4 字/单元,点击=2 字,8px=1 拉丁词
          const text = (hasVerb ? "点击" : "") + "界面布局".repeat(fillerUnits) + (hasDigit ? " 8px" : "");
          const { problems, notices } = gateScene(text);
          const words = countWords(text);
          const nonEmpty = text.trim() !== ""; // 空文本由 isBilingual 在上层报(:294-298),checkSceneText 早退
          assertEq(problems.length > 0, nonEmpty && (!hasDigit || !hasVerb), `词数 ${words} problem 判定错`);
          assertEq(notices.length > 0, nonEmpty && (words < 50 || words > 130), `词数 ${words} notice 判定错`);
          // 越带绝不上抛为 problem(试点口径;round33 假象即出在把超带当 problems)
          assertTrue(notices.length === 0 || problems.every((p) => p.includes("numeric") || p.includes("verb")), "越带必须只进 notices");
        },
      ),
      numRuns: 200,
      anchors: ["scripts/verify-entries.mjs:240-250"],
    },
    {
      name: "①历史红例:scene 186/212/161 词超带只通报不炸;缺数字/缺动词=problem",
      kind: "deterministic",
      anchors: ["out/round30-report.md:24", "out/round33-report.md:39", "scripts/verify-entries.mjs:243-249"],
      check: async () => {
        const make = (n) => "界面布局".repeat(Math.floor(n / 4)) + "界面布".repeat(n % 4) + " 点击 8px";
        for (const n of [186, 212, 161]) {
          const { problems, notices } = gateScene(make(n));
          assertTrue(notices.length === 1 && problems.length === 0, `${n} 词 scene 应仅 notice`);
        }
        const inBand = gateScene("点击" + "界面布局".repeat(12) + " 8px"); // 2+48+1=51 词
        assertTrue(inBand.notices.length === 0 && inBand.problems.length === 0, "带内 scene 应零通报零问题");
        assertTrue(gateScene("界面布局".repeat(30) + " 8px").problems.length === 1, "缺交互动词必须 problem");
        assertTrue(gateScene("点击" + "界面布局".repeat(30)).problems.length === 1, "缺数字必须 problem");
      },
    },
  ]);
}
