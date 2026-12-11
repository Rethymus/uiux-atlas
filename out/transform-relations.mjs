// ─────────────────────────────────────────────────────────────────────────────
// B5 · relations 层紧凑化一次性变换器(零依赖;27-cleanup 审计 §1 B2 元组方案)
//
// 输入:src/data/relations.ts(既有内联 178 条对象字面量)
//      + src/data/relations.parts/ 15 个分件(372 条)
// 输出:同一批 16 文件原位改写为「单行元组字符串常量 + expandCurated 分组」:
//        const P_<KEY>_<n> = "target\tkind\twhyZh\twhyEn\tevidence";
//        (分件内为 export const;relations.ts 内联常量不新增公共导出面)
//        const partX: Record<string, CuratedRelation[]> = expandCurated({ ... });
//      并生成 src/data/relations-compact.ts(展开器:元组 → 与 CuratedRelation
//      完全同形的对象数组;属性序 slug→kind→why{zh,en}→evidence 与原字面量一致,
//      evidence 空段不落属性 = 既有内联豁免形态)。
//
// 铁律:内容逐字节不变 —— 变换前后 dist/registry/graph.json 必须字节恒等。
// 本脚本内置六重自检,任一失败即 exit 1 不写盘:
//  ① 解析侧:每条记录恰含 slug/kind/why{zh,en}/evidence?,字段序规范;
//  ② 元组段:解码值不含裸 tab / CR / LF(运行时 split("\t") 安全);
//  ③ 转义往返:decode(encode(v)) === v 逐字段成立;
//  ④ 计数对账:总 550 条 / 总 269 来源键;
//  ⑤ 写盘复检:重读输出文件,独立正则提取全部 P_ 常量与分组行,逐文件核对
//     (键序、键 → 常量引用序、元组 5 段逐字段全等);
//  ⑥ relations.ts 头部(1-108 行)与合并/引擎段、分件头注:写盘前后逐字节比对
//     未触区段(头部切片 + 闭合 ';' 之后全文)。
// 注释(文件头注/条目间批注/记录间批注)原样保留;EOL 按各文件现状(CRLF/LF)保持。
// 可复跑审计:变换后重跑会因找不到旧形态声明而报 "already transformed" 退出。
// ─────────────────────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PART_DIR = join(ROOT, "src", "data", "relations.parts");
const COMPACT_OUT = join(ROOT, "src", "data", "relations-compact.ts");

/* ── 词法:双/单引号字符串(含转义解码)、注释、标点、标识符 ── */

function decodeStringLiteral(raw) {
  // raw = 引号内原文(不含首尾引号);仅实现源内实际出现的转义,未知转义直接抛错
  let out = "";
  for (let i = 0; i < raw.length; i += 1) {
    const c = raw[i];
    if (c !== "\\") {
      out += c;
      continue;
    }
    i += 1;
    const e = raw[i];
    switch (e) {
      case '"': out += '"'; break;
      case "'": out += "'"; break;
      case "`": out += "`"; break;
      case "\\": out += "\\"; break;
      case "n": out += "\n"; break;
      case "r": out += "\r"; break;
      case "t": out += "\t"; break;
      case "b": out += "\b"; break;
      case "f": out += "\f"; break;
      case "v": out += "\v"; break;
      case "0": out += "\0"; break;
      case "\n": break; // 行续接
      default:
        throw new Error(`不支持的转义序列 \\${e}(变换器按最小面实现;如需支持请扩展)`);
    }
  }
  return out;
}

function encodeStringLiteral(v) {
  // 与 decodeStringLiteral 精确互逆(对本仓数据只触发 \\" 与 \\\\ 两类)
  let out = "";
  for (const c of v) {
    if (c === "\\") out += "\\\\";
    else if (c === '"') out += '\\"';
    else if (c === "\n") out += "\\n";
    else if (c === "\r") out += "\\r";
    else if (c === "\t") out += "\\t";
    else if (c < " ") out += `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`;
    else out += c;
  }
  return out;
}

/** 顺序扫描 text[start..],产出 token 流 */
function* lex(text, start) {
  let i = start;
  while (i < text.length) {
    const c = text[i];
    if (c === " " || c === "\t" || c === "\r" || c === "\n") { i += 1; continue; }
    if (c === "/" && text[i + 1] === "/") {
      const end = text.indexOf("\n", i);
      const stop = end === -1 ? text.length : end;
      yield { type: "comment", raw: text.slice(i, stop), start: i, end: stop };
      i = stop;
      continue;
    }
    if (c === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      if (end === -1) throw new Error("块注释未闭合");
      yield { type: "comment", raw: text.slice(i, end + 2), start: i, end: end + 2 };
      i = end + 2;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      let raw = "";
      while (j < text.length && text[j] !== c) {
        if (text[j] === "\\") { raw += text[j] + (text[j + 1] ?? ""); j += 2; continue; }
        raw += text[j];
        j += 1;
      }
      if (j >= text.length) throw new Error("字符串字面量未闭合");
      yield { type: "string", value: decodeStringLiteral(raw), start: i, end: j + 1 };
      i = j + 1;
      continue;
    }
    if (c === "`") throw new Error("数据段出现模板字符串(变换器不支持;请人工确认)");
    if (/[A-Za-z_$]/.test(c)) {
      let j = i + 1;
      while (j < text.length && /[A-Za-z0-9_$]/.test(text[j])) j += 1;
      yield { type: "word", value: text.slice(i, j), start: i, end: j };
      i = j;
      continue;
    }
    if ("{}[]():;,<>=".includes(c)) {
      yield { type: "punct", value: c, start: i, end: i + 1 };
      i += 1;
      continue;
    }
    throw new Error(`数据段出现未知字符 ${JSON.stringify(c)} @ offset ${i}`);
  }
}

/* ── 语法:Record<string, CuratedRelation[]> 字面量 → 结构化条目 ──
   entry = { key, leadingComments: string[],
             records: [{ leadingComments, slug, kind, whyZh, whyEn, evidence|null }] } */

function parseRegistry(text, declIdx, label) {
  const objStart = text.indexOf("{", declIdx);
  if (objStart === -1) throw new Error(`${label}: 找不到对象字面量`);
  // 惰性拉取:解析到对象闭合 } 即停,不扫引擎段(其后代码含本词法器不认的 token)
  const it = lex(text, objStart + 1);
  let buf = null;
  let done = false;
  const peek = () => {
    if (done) return null;
    if (buf === null) {
      const n = it.next();
      if (n.done) { done = true; return null; }
      buf = n.value;
    }
    return buf;
  };
  const eat = () => {
    const t = peek();
    if (!t) throw new Error(`${label}: 意外 EOF`);
    buf = null;
    return t;
  };
  const expectPunct = (v) => {
    const t = eat();
    if (t.type !== "punct" || t.value !== v) {
      throw new Error(`${label}: 期望 "${v}" 收到 ${JSON.stringify(t.value ?? t.type)}`);
    }
  };

  const entries = [];
  let pending = []; // 条目级前导注释(来源键行之前)
  let cur = null;

  for (;;) {
    const t = peek();
    if (!t) throw new Error(`${label}: 未找到对象闭合 }`);
    if (t.type === "comment") { pending.push(eat().raw); continue; }
    if (t.type === "punct" && t.value === "}") {
      eat();
      return { entries, closeIdx: t.start };
    }
    if (t.type !== "string") throw new Error(`${label}: 期望来源键,收到 ${JSON.stringify(t.value ?? t.type)}`);
    const keyTok = eat();
    if (keyTok.value.includes('"') || keyTok.value.includes("\\")) throw new Error(`${label}: 来源键含需转义字符`);
    cur = { key: keyTok.value, leadingComments: pending, records: [] };
    pending = [];
    entries.push(cur);
    expectPunct(":");
    expectPunct("[");
    let recPending = []; // 记录级前导注释(记录 { 之前)
    for (;;) {
      const rt = peek();
      if (!rt) throw new Error(`${label}: 未找到条目闭合 ]`);
      if (rt.type === "comment") { recPending.push(eat().raw); continue; }
      if (rt.type === "punct" && rt.value === "]") { eat(); break; }
      if (rt.type !== "punct" || rt.value !== "{") {
        throw new Error(`${label}: 期望记录 {,收到 ${JSON.stringify(rt.value ?? rt.type)}`);
      }
      eat();
      const rec = { leadingComments: recPending, slug: null, kind: null, whyZh: null, whyEn: null, evidence: null };
      recPending = [];
      const saw = [];
      for (;;) {
        const ft = peek();
        if (!ft) throw new Error(`${label}: 未找到记录闭合 }`);
        if (ft.type === "comment") { rec.leadingComments.push(eat().raw); continue; }
        if (ft.type === "punct" && ft.value === "}") { eat(); break; }
        if (ft.type !== "word") throw new Error(`${label}: 期望字段名,收到 ${JSON.stringify(ft.value ?? ft.type)}`);
        const field = eat().value;
        expectPunct(":");
        if (field === "why") {
          expectPunct("{");
          for (const lang of ["zh", "en"]) {
            const lt = eat();
            if (lt.type !== "word" || lt.value !== lang) throw new Error(`${label}: why.${lang} 缺失或乱序`);
            expectPunct(":");
            const vt = eat();
            if (vt.type !== "string") throw new Error(`${label}: why.${lang} 非字符串`);
            rec[lang === "zh" ? "whyZh" : "whyEn"] = vt.value;
            const comma = peek();
            if (comma && comma.type === "punct" && comma.value === ",") eat();
          }
          expectPunct("}");
        } else if (field === "slug" || field === "kind" || field === "evidence") {
          const vt = eat();
          if (vt.type !== "string") throw new Error(`${label}: ${field} 非字符串`);
          rec[field] = vt.value;
        } else {
          throw new Error(`${label}: 未知字段 ${field}`);
        }
        saw.push(field);
        const comma = peek();
        if (comma && comma.type === "punct" && comma.value === ",") eat();
      }
      const wantSaw = rec.evidence === null ? ["slug", "kind", "why"] : ["slug", "kind", "why", "evidence"];
      if (JSON.stringify(saw) !== JSON.stringify(wantSaw)) {
        throw new Error(`${label}: 记录字段序异常 [${saw.join(",")}] @ ${cur.key} → ${rec.slug}`);
      }
      if (rec.slug === null || rec.kind === null || rec.whyZh === null || rec.whyEn === null) {
        throw new Error(`${label}: 记录缺字段 @ ${cur.key}`);
      }
      cur.records.push(rec);
      const comma = peek();
      if (comma && comma.type === "punct" && comma.value === ",") eat();
    }
    const comma = peek();
    if (comma && comma.type === "punct" && comma.value === ",") eat();
  }
}

/* ── 元组生成 ── */

const keyBase = (fromKey) =>
  fromKey.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "KEY";

function buildTupleConsts(entries, eol, isExport) {
  // 返回 { constLines, groupLines };记录级注释随常量行、条目级注释随分组行原样保留
  const constLines = [];
  const groupLines = [];
  const names = new Set();
  for (const entry of entries) {
    const base = keyBase(entry.key);
    const refs = [];
    entry.records.forEach((rec, idx) => {
      const constName = `P_${base}_${idx + 1}`;
      if (names.has(constName)) throw new Error(`常量名冲突 ${constName}`);
      names.add(constName);
      const fields = [rec.slug, rec.kind, rec.whyZh, rec.whyEn, rec.evidence ?? ""];
      for (const v of fields) {
        if (v.includes("\t") || v.includes("\r") || v.includes("\n")) {
          throw new Error(`字段含 tab/换行,元组分隔不安全 @ ${entry.key} → ${rec.slug}`);
        }
      }
      const literal = fields.map(encodeStringLiteral).join("\\t");
      fields.forEach((v, i) => {
        const back = decodeStringLiteral(literal.split("\\t")[i]);
        if (back !== v) throw new Error(`转义往返失败 @ ${entry.key} → ${rec.slug} 段${i}`);
      });
      for (const c of rec.leadingComments) constLines.push(c.replace(/\r?\n/g, eol));
      constLines.push(`${isExport ? "export " : ""}const ${constName} = "${literal}";`);
      refs.push(constName);
    });
    for (const c of entry.leadingComments) groupLines.push(c.replace(/\r?\n/g, eol));
    groupLines.push(`  "${entry.key}": [${refs.join(", ")}],`);
  }
  return { constLines, groupLines };
}

/* ── 变换主流程 ── */

const lineStat = (t) => t.split("\n").length - (t.endsWith("\n") ? 1 : 0);

function fileEol(t) {
  const crlf = t.split("\r\n").length - 1;
  const lfTotal = t.split("\n").length - 1;
  const bareLf = lfTotal - crlf;
  return crlf >= bareLf ? "\r\n" : "\n";
}

const main = () => {
  const relPath = join(ROOT, "src", "data", "relations.ts");
  const relText = readFileSync(relPath, "utf8");
  const partFiles = [];
  for (const m of relText.matchAll(/from "\.\/relations\.parts\/(part-[\w-]+)"/g)) {
    partFiles.push(m[1]);
  }
  if (partFiles.length !== 15) throw new Error(`期望 15 个 part 分件,发现 ${partFiles.length}`);

  const outputs = []; // { path, text, name }
  const verifyJobs = []; // { path, name, entries } 供写盘复检
  let totalRecords = 0;
  const perFile = [];

  /* 1) 15 个分件 */
  for (const name of partFiles) {
    const path = join(PART_DIR, `${name}.ts`);
    const text = readFileSync(path, "utf8");
    const eol = fileEol(text);
    const m = text.match(/^export const (part\w+): Record<string, CuratedRelation\[\]> = \{/m);
    if (!m) {
      if (text.includes("= expandCurated({")) throw new Error(`${name} 已是紧凑形态(already transformed)`);
      throw new Error(`${name}: 找不到导出声明`);
    }
    const prefix = text.slice(0, m.index);
    const parsed = parseRegistry(text, m.index, name);
    const tailRaw = text.slice(parsed.closeIdx + 1); // 以 ';'(原语句结束符)起始
    if (!tailRaw.startsWith(";")) throw new Error(`${name}: 数据段闭合后缺 ';'`);
    const tail = tailRaw.slice(1); // 新语句由 '});' 自行收尾,原 ';' 不再保留(避免 ';;')

    const recCount = parsed.entries.reduce((s, e) => s + e.records.length, 0);
    totalRecords += recCount;
    perFile.push({ file: `src/data/relations.parts/${name}.ts`, records: recCount, keys: parsed.entries.length });

    const { constLines, groupLines } = buildTupleConsts(parsed.entries, eol, true);
    const newPrefix = prefix.replace(
      /^import [^\n]+;\r?\n/,
      `import { expandCurated, type CuratedRelation } from "../relations-compact";${eol}`,
    );
    if (newPrefix === prefix) throw new Error(`${name}: 头部 import 行未命中`);

    const comment =
      "/* 元组字段序:target\\tkind\\twhyZh\\twhyEn\\tevidence(无 evidence 的段留空;展开与形态见 ../relations-compact.ts) */";
    const out =
      newPrefix +
      [comment, ...constLines].join(eol) +
      eol +
      `export const ${m[1]}: Record<string, CuratedRelation[]> = expandCurated({` +
      eol +
      groupLines.join(eol) +
      eol +
      "});" +
      tail;
    outputs.push({ path, text: out, name: `${name}.ts` });
    verifyJobs.push({ path, name: `${name}.ts`, entries: parsed.entries });
  }

  /* 2) relations.ts 内联段(头部 1-108 行与闭合 ';' 之后全文逐字节不动) */
  {
    const eol = fileEol(relText);
    const declM = relText.match(/^const inlineCuratedRelations: Record<string, CuratedRelation\[\]> = \{/m);
    if (!declM) {
      if (relText.includes("= expandCurated({")) throw new Error("relations.ts 已是紧凑形态(already transformed)");
      throw new Error("relations.ts: 找不到 inlineCuratedRelations 声明");
    }
    const declIdx = relText.indexOf(declM[0]);
    const head = relText.slice(0, declIdx);
    const parsed = parseRegistry(relText, declIdx, "relations.ts(内联)");
    const tailRaw = relText.slice(parsed.closeIdx + 1); // 以 ';'(原语句结束符)起始
    if (!tailRaw.startsWith(";")) throw new Error("relations.ts: 数据段闭合后缺 ';'");
    const tail = tailRaw.slice(1); // 新语句由 '});' 自行收尾,原 ';' 不再保留(避免 ';;')

    const recCount = parsed.entries.reduce((s, e) => s + e.records.length, 0);
    totalRecords += recCount;
    perFile.push({ file: "src/data/relations.ts(内联段)", records: recCount, keys: parsed.entries.length });

    const { constLines, groupLines } = buildTupleConsts(parsed.entries, eol, false); // 内联常量不导出
    const comment = [
      "/* ── 人工精选 · 既有内联(B5 元组紧凑形态:out/transform-relations.mjs 一次性变换,",
      "   内容逐字节不变;字段序 target\\tkind\\twhyZh\\twhyEn\\tevidence,展开 = ./relations-compact.ts)── */",
    ].join(eol);
    const section =
      // relations.ts 本地已有 CuratedRelation 声明(头部不动),故只引展开器值;
      // 类型同名冲突会被 astro check 以 ts(2440) 拒绝
      `import { expandCurated } from "./relations-compact";` +
      eol + eol +
      comment + eol +
      constLines.join(eol) + eol +
      `const inlineCuratedRelations: Record<string, CuratedRelation[]> = expandCurated({` +
      eol +
      groupLines.join(eol) +
      eol +
      "});";
    outputs.push({ path: relPath, text: head + section + tail, name: "relations.ts" });
    verifyJobs.push({ path: relPath, name: "relations.ts(内联段)", entries: parsed.entries, fullText: head + section + tail });
  }

  /* 3) 计数对账 */
  const totalKeys = perFile.reduce((s, f) => s + f.keys, 0);
  if (totalRecords !== 550) throw new Error(`关系总数 ${totalRecords} ≠ 550`);
  if (totalKeys !== 269) throw new Error(`来源键总数 ${totalKeys} ≠ 269`);

  /* 4) relations-compact.ts(展开器;LF) */
  const compact = [
    'import type { LocalizedText } from "@/lib/types";',
    'import type { RelationKind } from "./relations";',
    "",
    "/**",
    " * 精选关系 · 紧凑元组展开器(B5 relations 紧凑化,27-cleanup 审计 §1 B2;",
    " * out/transform-relations.mjs 一次性变换的配套展开器)。",
    " *",
    " * 元组字段序固定 5 段:target \\t kind \\t whyZh \\t whyEn \\t evidence",
    " * (tab 分隔;无 evidence 的既有内联条目第 5 段留空)。本文件只做",
    " * 「元组 → 对象」的机械展开:属性序 slug → kind → why{zh,en} → evidence",
    " * 与原对象字面量完全一致;evidence 为空段时不落属性(与既有内联豁免",
    " * 形态一致)。来源键分组与书写顺序由各数据文件 expandCurated 入参的",
    " * 对象字面量保持(键序 = 图谱关系清单与推荐面板顺序)。",
    " * 内容守卫不在本层:kind 四枚举、数量纪律、evidence 逐字引文仍由",
    " * relations.ts 的 assertRelationsValid / assertCuratedEvidence 构建期核对;",
    " * 本展开器仅断言段数恰为 5(段内裸 tab 会让段数异常,构建即失败)。",
    " */",
    "export interface CuratedRelation {",
    "  slug: string;",
    "  kind: RelationKind;",
    "  why: LocalizedText;",
    "  evidence?: string;",
    "}",
    "",
    "/** 展开元组注册表(键 = 来源条目 id「category/slug」,值 = 元组行,书写序保留) */",
    "export function expandCurated(records: Record<string, readonly string[]>): Record<string, CuratedRelation[]> {",
    "  const out: Record<string, CuratedRelation[]> = {};",
    "  for (const [from, tuples] of Object.entries(records)) {",
    "    out[from] = tuples.map((t) => {",
    '      const f = t.split("\\t");',
    "      if (f.length !== 5) {",
    "        throw new Error(",
    '          `relations-compact: 元组必须恰为 5 段(target\\\\tkind\\\\twhyZh\\\\twhyEn\\\\tevidence),from "${from}" 实测 ${f.length} 段:「${t.slice(0, 40)}…」`,',
    "        );",
    "      }",
    "      const slug = f[0]!;",
    "      const kind = f[1]!;",
    "      const whyZh = f[2]!;",
    "      const whyEn = f[3]!;",
    "      const evidence = f[4]!;",
    "      return {",
    "        slug,",
    "        kind: kind as RelationKind,",
    "        why: { zh: whyZh, en: whyEn },",
    "        ...(evidence ? { evidence } : {}),",
    "      };",
    "    });",
    "  }",
    "  return out;",
    "}",
    "",
  ].join("\n");
  outputs.push({ path: COMPACT_OUT, text: compact, name: "relations-compact.ts" });

  /* 5) 写盘 */
  for (const o of outputs) writeFileSync(o.path, o.text, "utf8");

  /* 6) 写盘复检:重读 16 个数据文件,独立正则提取常量与分组行,逐文件核对 */
  for (const job of verifyJobs) {
    const text = readFileSync(job.path, "utf8");
    const local = new Map();
    for (const m of text.matchAll(/(?:export )?const (P_[A-Z0-9_]+) = "((?:[^"\\]|\\.)*)";/g)) {
      if (local.has(m[1])) throw new Error(`复检 ${job.name}: 常量重复 ${m[1]}`);
      local.set(m[1], m[2]);
    }
    const expectedConsts = job.entries.reduce((s, e) => s + e.records.length, 0);
    if (local.size !== expectedConsts) throw new Error(`复检 ${job.name}: 常量数 ${local.size} ≠ ${expectedConsts}`);
    let checked = 0;
    for (const entry of job.entries) {
      entry.records.forEach((rec, idx) => {
        const constName = `P_${keyBase(entry.key)}_${idx + 1}`;
        const raw = local.get(constName);
        if (raw === undefined) throw new Error(`复检 ${job.name}: 缺常量 ${constName}`);
        const parts = decodeStringLiteral(raw).split("\t");
        const want = [rec.slug, rec.kind, rec.whyZh, rec.whyEn, rec.evidence ?? ""];
        if (parts.length !== 5 || parts.some((v, i) => v !== want[i])) {
          throw new Error(`复检 ${job.name}: 元组内容不匹配 ${constName}`);
        }
        checked += 1;
      });
    }
    if (checked !== expectedConsts) throw new Error(`复检 ${job.name}: 核对条数 ${checked} ≠ ${expectedConsts}`);

    // 分组行核对:键序 + 引用序与解析结果一致
    const lines = text.split("\n").map((l) => l.replace(/\r$/, ""));
    const groupRe = /^  "([^"]+)": \[(P_[A-Z0-9_]+(?:, P_[A-Z0-9_]+)*)\],$/;
    const got = [];
    for (const l of lines) {
      const m = l.match(groupRe);
      if (m) got.push({ key: m[1], refs: m[2].split(", ") });
    }
    if (got.length !== job.entries.length) {
      throw new Error(`复检 ${job.name}: 分组键数 ${got.length} ≠ ${job.entries.length}`);
    }
    for (let i = 0; i < got.length; i += 1) {
      const wantEntry = job.entries[i];
      if (got[i].key !== wantEntry.key) throw new Error(`复检 ${job.name}: 键序不符 @${i} ${got[i].key} ≠ ${wantEntry.key}`);
      const wantRefs = wantEntry.records.map((_, idx) => `P_${keyBase(wantEntry.key)}_${idx + 1}`);
      if (JSON.stringify(got[i].refs) !== JSON.stringify(wantRefs)) {
        throw new Error(`复检 ${job.name}: 引用序不符 @ ${wantEntry.key}`);
      }
    }
  }

  /* 7) 汇总 */
  const summary = {
    files: outputs.length,
    perFile,
    relations: totalRecords,
    fromKeys: totalKeys,
    linesAfterPerFile: outputs.map((o) => ({ file: o.name, lines: lineStat(o.text) })),
    compactTsLines: lineStat(compact),
  };
  console.log(JSON.stringify(summary, null, 2));
};

try {
  main();
} catch (e) {
  console.error("transform-relations FAILED:", e?.message ?? e);
  process.exit(1);
}
