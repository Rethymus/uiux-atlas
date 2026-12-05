import type { EntrySchema, Locale, SnapshotItem } from "./types";
// 相对导入且显式 .ts 扩展(不用 @/ 别名):本模块会被 scripts/verify-prompt-test.mjs
// 以 node --experimental-strip-types 直接 import 做新旧产物对比——裸 node 解析不了
// tsconfig 路径别名,ESM 也必须显式扩展名(store.ts 的 "./types" 是纯 type 导入,
// strip 后整句擦除无需解析,与此不同);astro tsconfig base 已开
// allowImportingTsExtensions,vite 侧同样可解析。
import { techniqueName } from "../data/techniques.ts";
import { buildV2Prompt as renderV2Prompt } from "./prompt-v2.mjs";

/**
 * 把条目元数据 + 参数快照浓缩成可丢给 AI agent 一比一复刻的结构化 prompt。
 * 叙述语言跟随 locale;参数名/数值/CSS 属性保留英文原词。
 *
 * 四层结构(22 号调研 §2.4 / §2.6,向后兼容 214 条目):
 *   ① 场景 Scene   — schema.promptTemplate.scene 存在时,在「目标」段之后插入;
 *                    缺失时整段跳过。
 *   ② 规格 Spec    — 参数快照每项附 type/unit 与 effect 首句(value 仍是
 *                    store.ts serializeParamValue 序列化后的字符串)。
 *   ③ 验收 Checks  — 既有 acceptance + 可选 visualChecks(视觉验收)+
 *                    a11y/fallback 编译成的逐条行为验收([RM]/[键盘]/[降级]…)。
 *   ④ 接口 Interface — promptTemplate.interface(或 browserSupport.note 提炼)+
 *                    RM 声明 + Done when(把场景剧本逐条演一遍)。
 *
 * 技法清单(22 号调研 §7 R2-3;可选):schema.techniques 非空时,在「验收要点」
 * 之后、「CSS 变量映射」之前附「技法清单」段(值已由封闭词表校验,未知 id
 * 防御性跳过);缺失/为空整段跳过,产物与升级前逐字节一致(向后兼容)。
 *
 * 兼容纪律:scene 缺失的条目走 buildLegacyPrompt(原实现逐字节保留),
 * 产物与升级前完全一致;仅 scene 条目进入四层路径。
 */

/**
 * 技法清单段(R2-3):techniques 缺失/为空 → [](整段跳过);
 * 每行 `- {双语名} ({id})`,读屏/agent 均可检索。
 */
function techniquesSection(schema: EntrySchema, locale: Locale): string[] {
  const ids = schema.techniques ?? [];
  if (ids.length === 0) return [];
  const zh = locale === "zh";
  const items = ids
    .map((id) => {
      const name = techniqueName(id, locale);
      return name === null ? null : `- ${name} (${id})`;
    })
    .filter((line): line is string => line !== null);
  if (items.length === 0) return [];
  return [zh ? "## 技法清单(Techniques)" : "## Techniques", "", ...items];
}
export function buildPrompt(
  schema: EntrySchema,
  snapshot: SnapshotItem[],
  locale: Locale,
  entryUrl?: string,
): string {
  if (schema.promptTemplate.schemaVersion === 2) {
    return renderV2Prompt(schema, snapshot, locale, entryUrl, techniqueName);
  }
  if (schema.promptTemplate.scene) {
    return buildScenePrompt(schema, snapshot, locale, entryUrl);
  }
  return buildLegacyPrompt(schema, snapshot, locale, entryUrl);
}

/** 旧产物路径(2026-11-29 前的实现,逐字节保留):无 scene 条目行为零变化 */
function buildLegacyPrompt(
  schema: EntrySchema,
  snapshot: SnapshotItem[],
  locale: Locale,
  entryUrl?: string,
): string {
  const zh = locale === "zh";

  const goal = schema.promptTemplate.goal[locale];
  const acceptance = schema.promptTemplate.acceptance.map((a) => `- ${a[locale]}`);

  const snapshotJson = JSON.stringify(
    snapshot.map((s) => ({ name: s.name, value: s.value })),
    null,
    2,
  );

  const cssVarHints = schema.params
    .filter((p) => p.cssVar)
    .map((p) => `- ${p.name} → ${p.cssVar}`);

  // 技法清单(可选;缺失/为空 = 不附,产物与升级前逐字节一致)
  const techLines = techniquesSection(schema, locale);

  const lines: string[] = [
    zh ? "## 目标" : "## Goal",
    "",
    goal,
    "",
    zh
      ? "请一比一复刻该设计效果,严格遵循以下参数快照,不要自行调整数值。"
      : "Replicate this design one-to-one. Strictly follow the parameter snapshot below; do not alter the values.",
    "",
    zh ? "## 参数快照(Parameter Snapshot)" : "## Parameter Snapshot",
    "",
    "```json",
    snapshotJson,
    "```",
    "",
    zh ? "## 验收要点" : "## Acceptance Criteria",
    "",
    ...acceptance,
  ];

  // 技法清单(可选;缺失/为空 = 不附,产物与升级前逐字节一致)
  if (techLines.length > 0) {
    lines.push("", ...techLines);
  }

  if (cssVarHints.length > 0) {
    lines.push(
      "",
      zh ? "## 参数 → CSS 变量映射" : "## Parameter → CSS Variable Mapping",
      "",
      ...cssVarHints,
    );
  }

  if (schema.fallback) {
    lines.push(
      "",
      zh ? "## 兼容性回退" : "## Fallback",
      "",
      schema.fallback[locale],
    );
  }

  if (entryUrl) {
    lines.push("", zh ? `## 出处\n\n${entryUrl}` : `## Source\n\n${entryUrl}`);
  }

  return lines.join("\n");
}

/* ───────────────────────────────────────────────────────────────────────────
 * 四层结构路径(仅 scene 条目)
 * ─────────────────────────────────────────────────────────────────────────── */

/** 首句截断:截到第一个句末标点(。!!??… 或英文句点+空白);无句末标点返回全文 */
function firstSentence(text: string): string {
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const latinDot = ch === "." && /\s/.test(text[i + 1] ?? "");
    if (ch === "。" || ch === "!" || ch === "!" || ch === "?" || ch === "?" || ch === "…" || latinDot) {
      return text.slice(0, i + 1).trim();
    }
  }
  return text.trim();
}

/**
 * effect 首句摘要(22 号调研 R1-2「截断到一句」):默认取首句;首句若不含任何
 * 数字(纯定义空句,如「阻尼系数 c。」),补取第二句——保证快照里每项参数都带
 * 可调方向的实质语义(slot-spring 的 ζ/过冲说明正落在 damping 第二句)。
 */
function effectSummary(text: string): string {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return text.trim();
  const first = sentences[0];
  if (/\d/.test(first) || sentences.length === 1) return first;
  // 英文句点结尾补空格再接第二句(zh 句号直接连排)
  return first.endsWith(".") ? `${first} ${sentences[1]}` : `${first}${sentences[1]}`;
}

/** 按句切分(。;;!!?? 与英文句点+空白),空段剔除 */
function splitSentences(text: string): string[] {
  const out: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const latinDot = ch === "." && /\s/.test(text[i + 1] ?? "");
    if (ch === "。" || ch === ";;" || ch === "!" || ch === "!" || ch === "?" || ch === "?" || latinDot) {
      const piece = text.slice(start, i + 1).trim();
      if (piece) out.push(piece);
      start = i + 1;
    }
  }
  const tail = text.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

/** 行为判据标签:按关键词把句子归入 RM / 键盘 / 读屏 / 降级 / 语义 */
function behaviorTag(sentence: string, locale: Locale, source: "a11y" | "fallback"): string {
  const zh = locale === "zh";
  if (/reduced[- ]?motion|prefers-reduced-motion|减动效|动效可关闭|直落/i.test(sentence)) {
    return "RM";
  }
  if (/键盘|方向键|空格|回车|按键|keyboard|arrow|space key|enter|tab key|焦点|focus/i.test(sentence)) {
    return zh ? "键盘" : "Keyboard";
  }
  if (/读屏|screen reader|aria-|sr-only/i.test(sentence)) {
    return zh ? "读屏" : "Screen reader";
  }
  if (/禁用 JS|无 JS|不支持|降级|回退|fallback|without JS|no JS|not supported/i.test(sentence)) {
    return zh ? "降级" : "Fallback";
  }
  return source === "a11y" ? (zh ? "语义" : "Semantics") : zh ? "降级" : "Fallback";
}

/** a11y/fallback → 逐条行为验收(去重;来源顺序 a11y 在前) */
function compileBehaviorChecks(schema: EntrySchema, locale: Locale): string[] {
  const zh = locale === "zh";
  const items: string[] = [];
  const seen = new Set<string>();
  const push = (source: "a11y" | "fallback", text: string | undefined) => {
    if (!text) return;
    for (const s of splitSentences(text)) {
      const key = s.replace(/\s+/g, "");
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(`- [${behaviorTag(s, locale, source)}] ${s}`);
    }
  };
  push("a11y", schema.a11y?.[locale]);
  push("fallback", schema.fallback?.[locale]);
  if (items.length === 0) return [];
  return [zh ? "行为验收(Behavioral Checks):" : "Behavioral checks:", ...items];
}

/** RM 声明句:优先 a11y/fallback 中带 RM 关键词的句子,兜底取 fallback 首句 */
function rmStatement(schema: EntrySchema, locale: Locale): string {
  for (const text of [schema.a11y?.[locale], schema.fallback?.[locale]]) {
    if (!text) continue;
    const hit = splitSentences(text).find((s) => behaviorTag(s, locale, "fallback") === "RM");
    if (hit) return hit;
  }
  const fb = schema.fallback?.[locale];
  return fb ? firstSentence(fb) : "";
}

/** 标准 Done when:把场景剧本逐条演一遍即为复刻完成 */
function doneWhenLine(locale: Locale): string {
  const zh = locale === "zh";
  return zh
    ? `- Done when:把「场景」段的剧本逐条演一遍(含键盘与 reduced-motion 路径),画面与读数和「验收要点」一致,即为复刻完成。`
    : `- Done when: replay the Scene script step by step (including the keyboard and reduced-motion paths); the replication is done when visuals and readouts match the acceptance criteria.`;
}

/** scene 条目的四层产物(22 号调研 §2.4;22a §6 为 slot-spring 参照样例) */
function buildScenePrompt(
  schema: EntrySchema,
  snapshot: SnapshotItem[],
  locale: Locale,
  entryUrl?: string,
): string {
  const zh = locale === "zh";
  const pt = schema.promptTemplate;
  const scene = pt.scene!;

  const goal = pt.goal[locale];
  const acceptance = pt.acceptance.map((a) => `- ${a[locale]}`);

  // ② 规格:快照每项附 type/unit 与 effect 首句;value 保持 store.ts 字符串序列化口径
  const snapshotItems = snapshot.map((s) => {
    const p = schema.params.find((x) => x.name === s.name);
    const item: Record<string, string> = {
      name: s.name,
      type: p?.type ?? "unknown",
      value: s.value,
    };
    if (p && (p.type === "dimension" || p.type === "number") && p.unit) item.unit = p.unit;
    item.effect = p ? effectSummary(p.effect[locale]) : "";
    return item;
  });
  const snapshotJson = JSON.stringify(snapshotItems, null, 2);

  const cssVarHints = schema.params
    .filter((p) => p.cssVar)
    .map((p) => `- ${p.name} → ${p.cssVar}`);

  const lines: string[] = [
    zh ? "## 目标" : "## Goal",
    "",
    goal,
    "",
    // ① 场景:目标段之后插入(scene 缺失时整条走 buildLegacyPrompt,不会到这里)
    zh ? "## 场景(Scene)" : "## Scene",
    "",
    scene[locale],
    "",
    zh
      ? "请一比一复刻该设计效果,严格遵循以下参数快照,不要自行调整数值。"
      : "Replicate this design one-to-one. Strictly follow the parameter snapshot below; do not alter the values.",
    "",
    zh ? "## 参数快照(Parameter Snapshot)" : "## Parameter Snapshot",
    "",
    "```json",
    snapshotJson,
    "```",
    "",
    zh ? "## 验收要点" : "## Acceptance Criteria",
    "",
    ...acceptance,
  ];

  // ③ 验收:视觉验收(可选)+ 行为验收(a11y/fallback 编译)
  if (pt.visualChecks && pt.visualChecks.length > 0) {
    lines.push(zh ? "视觉验收(Visual Checks):" : "Visual checks:", ...pt.visualChecks.map((v) => `- ${v}`));
  }
  lines.push("", ...compileBehaviorChecks(schema, locale));

  if (cssVarHints.length > 0) {
    lines.push(
      "",
      zh ? "## 参数 → CSS 变量映射" : "## Parameter → CSS Variable Mapping",
      "",
      ...cssVarHints,
    );
  }

  // 技法清单(可选;缺失/为空 = 不附,产物与升级前逐字节一致)
  const techLines = techniquesSection(schema, locale);
  if (techLines.length > 0) {
    lines.push("", ...techLines);
  }

  // ④ 接口:显式 interface 字段优先,缺省从 browserSupport.note + RM 声明提炼
  const itfExplicit = pt.interface?.[locale]?.trim();
  lines.push("", zh ? "## 接口(Interface)" : "## Interface", "");
  if (itfExplicit) {
    lines.push(itfExplicit);
  } else {
    const note = schema.browserSupport?.note?.[locale];
    const rm = rmStatement(schema, locale);
    if (note) lines.push(zh ? `- 栈与依赖:${firstSentence(note)}` : `- Stack & deps: ${firstSentence(note)}`);
    if (rm) lines.push(zh ? `- Reduced motion:${rm}` : `- Reduced motion: ${rm}`);
  }
  const itfAll = [itfExplicit, pt.interface?.[locale]].filter(Boolean).join(" ");
  if (!/done[- ]?when/i.test(itfAll)) {
    lines.push(doneWhenLine(locale));
  }

  // 兼容性回退已条目化并入行为验收(信息不丢、密度升);出处段维持按需出现
  if (entryUrl) {
    lines.push("", zh ? `## 出处\n\n${entryUrl}` : `## Source\n\n${entryUrl}`);
  }

  return lines.join("\n");
}
