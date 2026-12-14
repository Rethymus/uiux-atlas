import type { EntrySchema, Locale, SnapshotItem } from "./types";
// 相对导入且显式 .ts 扩展(不用 @/ 别名):本模块会被 scripts/verify-prompt-test.mjs
// 以 node --experimental-strip-types 直接 import 做新旧产物对比——裸 node 解析不了
// tsconfig 路径别名,ESM 也必须显式扩展名(store.ts 的 "./types" 是纯 type 导入,
// strip 后整句擦除无需解析,与此不同);astro tsconfig base 已开
// allowImportingTsExtensions,vite 侧同样可解析。
import { techniqueName } from "../data/techniques.ts";
import { buildV2Prompt as renderV2Prompt, isSignedV2Contract, maskUnsignedContract } from "./prompt-v2.mjs";

/**
 * 把条目元数据 + 参数快照浓缩成可丢给 AI agent 一比一复刻的结构化 prompt。
 * 叙述语言跟随 locale;参数名/数值/CSS 属性保留英文原词。
 *
 * 路由(2026-12-08;判定与 MCP mcp/server.mjs 共用 prompt-v2.mjs 的 isSignedV2Contract):
 *   · 已签审——interaction 与 captureManifest 的 provenance 都是 authored + approved——
 *     才走 v2 渲染(prompt-v2.mjs buildV2Prompt);
 *   · 其余条目(含全部 derived/pending 契约)回到四层渲染:buildScenePrompt /
 *     buildLegacyPrompt 两个函数体逐字节未动,产物与 v2 引入前(f9f7338 的
 *     src/lib/prompt.ts)逐字节一致;派生且待审的契约不得改变面向用户的输出。
 *     唯一的输入修正是 maskUnsignedContract:屏蔽迁移脚本由未签审契约派生的
 *     interface,让「接口」段与迁移前一致(依据见 prompt-v2.mjs)。
 *   门禁:scripts/verify-prompt-v2.mjs(固定引用 f9f7338 做旧版基准,全量逐字节比对)。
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
  if (isSignedV2Contract(schema)) {
    return renderV2Prompt(schema, snapshot, locale, entryUrl, techniqueName);
  }
  // 未签审条目:四层渲染。无派生 interface 的条目拿到的是同一对象,调用与修复前完全相同;
  // 有派生 interface 的条目(迁移脚本写入)得到一份仅少 interface 的浅拷贝。
  const legacySchema = maskUnsignedContract(schema);
  if (legacySchema.promptTemplate.scene) {
    return buildScenePrompt(legacySchema, snapshot, locale, entryUrl);
  }
  return buildLegacyPrompt(legacySchema, snapshot, locale, entryUrl);
}

/**
 * v0 外链 href 长度阈值(字符):encodeURIComponent 后的完整地址
 * `https://v0.dev/chat?q=<prompt>` 超过它,PromptExport 就不再生成「在 v0 打开」
 * 外链,改为不可聚焦的说明态(复制 / 查看 / 下载三种出口保留)。
 *
 * 依据(2026-12-08 实测;脚本复跑见 scripts/verify-prompt-v2.mjs 的 v0-threshold 断言):
 *   · 旧版四层 Prompt 的编码后最大长度(默认快照、不带出处段——与 PromptExport 的
 *     客户端调用同形)= 18,680 字符(components/magic-line zh;中文逐字膨胀为 9 字符的
 *     %XX%XX%XX;en 最大 13,941)。门禁口径取未签审 245 条;实测时把已签审 2 条也按
 *     四层渲染一并计入,247 条全量的最大值同为 18,680;
 *   · 取「最大值 × 1.2」= 22,416 与 7,000 中的较小者 → 7,000。
 *   · 7,000 的含义:外链把整篇 Prompt 塞进查询串,常见服务端 8KB 请求行上限下留出
 *     协议头余量,也避免数十 KB 的 href 进 SSR HTML(修复前 494 张条目页的 v2 Prompt
 *     href 实测 12,969–45,798 字符)。非整数时按仓库预算惯例向上取整(check-perf 的
 *     ceil 口径)。
 *   · 该阈值下的实测后果(默认快照):未签审 245 条的四层 Prompt 编码后 zh 6,091–18,680
 *     字符、en 3,724–13,941 字符——zh 仅 4 条、en 196 条保留外链,其余 241 / 49 条为
 *     说明态;两条已签审条目的 v2 Prompt 四页均超阈值(zh 25,715 / 22,020,en
 *     20,974 / 18,191),全部为说明态。
 */
export const V0_URL_MAX_LENGTH = 7000;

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

  // 行为契约(V20;可选):状态图 + 打断矩阵 + 实测曲线——缺失整段跳过
  const behavior = schema.behavior;
  if (behavior) {
    lines.push("", zh ? "## 行为契约(Behavior Contract)" : "## Behavior Contract", "");
    lines.push(zh ? "状态图:" : "States:");
    for (const st of behavior.states) {
      lines.push(`- ${st.name}:${zh ? "进入" : "enter"}=${st.enterCondition};${zh ? "退出" : "exit"}=${st.exitCondition}${st.completion ? `;${zh ? "完成判据" : "completion"}=${st.completion}` : ""}`);
    }
    lines.push(zh ? "打断矩阵(状态 × 事件 → 目标态):" : "Interruption matrix (state × event → target):");
    for (const row of behavior.interruptions.rows) {
      lines.push(`- ${row.from} --[${row.on}${row.guard ? ` | ${row.guard}` : ""}]--> ${row.to}${row.note ? `(${row.note})` : ""}`);
    }
    for (const inv of behavior.interruptions.invariants) {
      lines.push(zh ? `- 不变量:${inv}` : `- Invariant: ${inv}`);
    }
    if (behavior.measuredCurves && behavior.measuredCurves.length > 0) {
      lines.push(zh ? "实测曲线(以测量为准):" : "Measured curves (measurement wins):");
      for (const c of behavior.measuredCurves) {
        lines.push(`- ${c.model} ${JSON.stringify(c.params)} — ${c.provenance}${c.rmse !== undefined ? ` (rmse ${c.rmse})` : ""}${c.divergenceNote ? ` — ${c.divergenceNote}` : ""}`);
      }
    }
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
