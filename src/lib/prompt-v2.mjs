/**
 * Prompt renderers and contract gating shared by the static site
 * (src/lib/prompt.ts, src/components/EntryDetail.astro) and the zero-dependency
 * MCP server (mcp/server.mjs).
 * Keep this module free of TypeScript-only imports so `node mcp/server.mjs` can load it.
 *
 * Routing rule (the site and MCP must never drift apart, hence one shared predicate):
 *   signed contract  → v2 renderer (buildV2Prompt)
 *   everything else  → the pre-v2 renderers, byte for byte
 * where "signed" = BOTH promptTemplate.interaction.provenance and
 * promptTemplate.captureManifest.provenance are { source: "authored", review: "approved" }.
 * A derived/pending contract is unsigned: it must not change user-facing output.
 */

function firstSentence(text) {
  if (typeof text !== "string") return "";
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const latinDot = ch === "." && /\s/.test(text[i + 1] ?? "");
    if (ch === "。" || ch === "!" || ch === "！" || ch === "?" || ch === "？" || ch === "…" || latinDot) {
      return text.slice(0, i + 1).trim();
    }
  }
  return text.trim();
}

function splitSentences(text) {
  const out = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const latinDot = ch === "." && /\s/.test(text[i + 1] ?? "");
    if (ch === "。" || ch === "!" || ch === "！" || ch === "?" || ch === "？" || ch === "…" || latinDot) {
      const piece = text.slice(start, i + 1).trim();
      if (piece) out.push(piece);
      start = i + 1;
    }
  }
  const tail = text.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

function effectSummary(text) {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return text.trim();
  const first = sentences[0];
  if (/\d/.test(first) || sentences.length === 1) return first;
  return first.endsWith(".") ? `${first} ${sentences[1]}` : `${first}${sentences[1]}`;
}

function behaviorTag(sentence, locale, source) {
  const zh = locale === "zh";
  if (/reduced[- ]?motion|prefers-reduced-motion|减动效|动效可关闭|直落/i.test(sentence)) return "RM";
  if (/键盘|方向键|空格|回车|按键|keyboard|arrow|space key|enter|tab key|焦点|focus/i.test(sentence)) {
    return zh ? "键盘" : "Keyboard";
  }
  if (/读屏|screen reader|aria-|sr-only/i.test(sentence)) return zh ? "读屏" : "Screen reader";
  if (/禁用 JS|无 JS|不支持|降级|回退|fallback|without JS|no JS|not supported/i.test(sentence)) {
    return zh ? "降级" : "Fallback";
  }
  return source === "a11y" ? (zh ? "语义" : "Semantics") : (zh ? "降级" : "Fallback");
}

function compileBehaviorChecks(schema, locale) {
  const zh = locale === "zh";
  const items = [];
  const seen = new Set();
  const push = (source, text) => {
    if (!text) return;
    for (const sentence of splitSentences(text)) {
      const key = sentence.replace(/\s+/g, "");
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(`- [${behaviorTag(sentence, locale, source)}] ${sentence}`);
    }
  };
  push("a11y", schema.a11y?.[locale]);
  push("fallback", schema.fallback?.[locale]);
  return items.length ? [zh ? "行为验收(Behavioral Checks):" : "Behavioral checks:", ...items] : [];
}

function rmStatement(schema, locale) {
  for (const text of [schema.a11y?.[locale], schema.fallback?.[locale]]) {
    if (!text) continue;
    const hit = splitSentences(text).find((sentence) => behaviorTag(sentence, locale, "fallback") === "RM");
    if (hit) return hit;
  }
  const fallback = schema.fallback?.[locale];
  return fallback ? firstSentence(fallback) : "";
}

function doneWhenLine(locale) {
  return locale === "zh"
    ? "- Done when:把「场景」段的剧本逐条演一遍(含键盘与 reduced-motion 路径),画面与读数和「验收要点」一致,即为复刻完成。"
    : "- Done when: replay the Scene script step by step (including the keyboard and reduced-motion paths); the replication is done when visuals and readouts match the acceptance criteria.";
}

function techniquesSection(schema, locale, techniqueName) {
  const ids = schema.techniques ?? [];
  if (!ids.length || typeof techniqueName !== "function") return [];
  const items = ids.map((id) => {
    const name = techniqueName(id, locale);
    return name ? `- ${name} (${id})` : null;
  }).filter(Boolean);
  return items.length ? [locale === "zh" ? "## 技法清单(Techniques)" : "## Techniques", "", ...items] : [];
}

export function buildV2Prompt(schema, snapshot, locale, entryUrl, techniqueName) {
  const zh = locale === "zh";
  const pt = schema.promptTemplate;
  const lines = [zh ? "## 目标(Goal)" : "## Goal", "", pt.goal[locale], ""];

  lines.push(zh ? "## 场景(Scene)" : "## Scene", "");
  if (pt.creativeDirection) lines.push(zh ? "### 创意方向" : "### Creative direction", "", pt.creativeDirection[locale], "");
  if (pt.referenceHierarchy) lines.push(zh ? "### 参考层级" : "### Reference hierarchy", "", pt.referenceHierarchy[locale], "");
  if (pt.scene) lines.push(zh ? "### 时序剧本" : "### Timed script", "", pt.scene[locale], "");

  const snapshotItems = snapshot.map((item) => {
    const param = schema.params.find((candidate) => candidate.name === item.name);
    const row = { name: item.name, type: param?.type ?? "unknown", value: item.value };
    if (param && (param.type === "dimension" || param.type === "number") && param.unit) row.unit = param.unit;
    row.effect = param ? effectSummary(param.effect[locale]) : "";
    return row;
  });
  lines.push(zh ? "## 规格(Spec)" : "## Spec", "");
  if (pt.specContract) lines.push(zh ? "### 非参数规格" : "### Non-parameter contract", "", pt.specContract[locale], "");
  lines.push(zh ? "### 参数快照" : "### Parameter snapshot", "", "```json", JSON.stringify(snapshotItems, null, 2), "```", "");
  if (pt.antiDefaults) {
    lines.push(zh ? "### 反默认约束" : "### Anti-default constraints", "");
    if (pt.antiDefaults.banned.length) lines.push(zh ? "禁止:" : "Banned:", ...pt.antiDefaults.banned.map((item) => `- ${item[locale]}`));
    if (pt.antiDefaults.required.length) lines.push(zh ? "必须:" : "Required:", ...pt.antiDefaults.required.map((item) => `- ${item[locale]}`));
    lines.push("");
  }
  if (pt.motionChoreography) lines.push(zh ? "### 动效编排" : "### Motion choreography", "", pt.motionChoreography[locale], "");
  if (pt.characterPerformance) lines.push(zh ? "### 角色表演" : "### Character performance", "", pt.characterPerformance[locale], "");
  if (pt.interaction) lines.push(zh ? "## 交互契约(Interaction Contract)" : "## Interaction Contract", "", "```json", JSON.stringify(pt.interaction, null, 2), "```", "");
  if (pt.captureManifest) lines.push(zh ? "## 捕获清单(Capture Manifest)" : "## Capture Manifest", "", "```json", JSON.stringify(pt.captureManifest, null, 2), "```", "");

  lines.push(zh ? "## 验收(Checks)" : "## Checks", "", zh ? "### 结果验收" : "### Outcome criteria", "");
  lines.push(...pt.acceptance.map((item) => `- ${item[locale]}`));
  if (pt.visualChecks?.length) lines.push("", zh ? "### 视觉验收" : "### Visual checks", ...pt.visualChecks.map((item) => `- ${item}`));
  const behavior = compileBehaviorChecks(schema, locale);
  if (behavior.length) lines.push("", ...behavior);
  if (pt.acceptanceEvidence?.length) {
    lines.push("", zh ? "### 验收证据" : "### Acceptance evidence", "", "```json", JSON.stringify(pt.acceptanceEvidence, null, 2), "```");
  }

  lines.push("", zh ? "## 接口(Interface)" : "## Interface", "");
  if (pt.interface) lines.push(pt.interface[locale], "");
  else {
    const note = schema.browserSupport?.note?.[locale];
    const rm = rmStatement(schema, locale);
    if (note) lines.push(`- ${zh ? "栈与依赖" : "Stack & deps"}: ${firstSentence(note)}`);
    if (rm) lines.push(`- Reduced motion: ${rm}`);
  }
  if (pt.recorder) lines.push("", zh ? "### 确定性录制契约" : "### Deterministic recorder contract", "", "```json", JSON.stringify(pt.recorder, null, 2), "```");
  lines.push("", doneWhenLine(locale));

  const techLines = techniquesSection(schema, locale, techniqueName);
  if (techLines.length) lines.push("", ...techLines);
  if (entryUrl) lines.push("", zh ? `## 出处\n\n${entryUrl}` : `## Source\n\n${entryUrl}`);
  return lines.join("\n");
}

/* ───────────────────────────────────────────────────────────────────────────
 * Contract gating (shared by the site router, the MCP router and the entry page)
 * ─────────────────────────────────────────────────────────────────────────── */

/**
 * 是否走 v2 渲染:仅当 interaction 与 captureManifest 两份契约的 provenance 都是
 * source="authored" 且 review="approved"(人工撰写并已签审)。v2 结构由
 * promptTemplate.schemaVersion === 2 声明;缺任一份契约、或任一份为
 * derived / pending,一律不算签审,回到四层渲染。
 */
export function isSignedV2Contract(schema) {
  const pt = schema?.promptTemplate;
  if (pt?.schemaVersion !== 2) return false;
  const approved = (contract) => contract?.provenance?.source === "authored" && contract?.provenance?.review === "approved";
  return approved(pt.interaction) && approved(pt.captureManifest);
}

/** 与 scripts/migrate-v18-contracts.mjs 的 firstSentence 逐字符同源(模板识别依赖同一正则) */
function templateFirstSentence(text) {
  if (typeof text !== "string") return "";
  const hit = text.match(/^.*?[。！？!?…](?:\s|$)/)?.[0];
  return (hit ?? text).trim();
}

/**
 * 「由未签审契约派生的 interface」识别:与 scripts/migrate-v18-contracts.mjs 的
 * isTemplateInterface 同一判定。该迁移脚本给原本没有 interface 的条目写入
 *   栈与依赖:{browserSupport.note 首句} {整段 fallback} {interaction.reducedCalm}
 * 尾句直接取自 derived/pending 的交互契约——未签审内容不得改变面向用户的输出。
 * interface 字段自身不带 provenance,只能靠这份模板前缀认出它;手写 interface 不以
 * 该固定前缀开头,永不被误判(2026-12-08 实测:f9f7338 无 interface 的 101 条 ⟺
 * 现存模板 interface 的 101 条,集合相等;其余 146 条手写 interface 全部不命中)。
 */
export function isDerivedInterface(schema) {
  const note = schema?.browserSupport?.note ?? {};
  const it = schema?.promptTemplate?.interface;
  return typeof it?.zh === "string" && typeof it?.en === "string"
    && it.zh.startsWith(`栈与依赖：${templateFirstSentence(note.zh)} ${schema.fallback?.zh ?? ""}`.trim())
    && it.en.startsWith(`Stack & deps: ${templateFirstSentence(note.en)} ${schema.fallback?.en ?? ""}`.trim());
}

/**
 * 未签审条目喂给四层渲染前的输入视图:屏蔽「由未签审契约派生的 interface」,
 * 让「接口」段回落到旧版的 browserSupport.note / fallback 提炼,产物与迁移前
 * 逐字节一致。已签审条目、以及 interface 为手写的条目,原样返回(同一对象引用),
 * 所以这两类条目的渲染输入与修复前完全相同。
 */
export function maskUnsignedContract(schema) {
  if (isSignedV2Contract(schema) || !isDerivedInterface(schema)) return schema;
  const { interface: _derived, ...promptTemplate } = schema.promptTemplate;
  return { ...schema, promptTemplate };
}

/**
 * 传给客户端岛屿(DemoHost / WorkbenchPanel)的 schema 视图:未签审条目去掉
 * promptTemplate.interaction / captureManifest / acceptanceEvidence——这三块只被
 * v2 渲染消费,而未签审条目在客户端走四层渲染,用不到它们(2026-12-08 实测:毛玻璃
 * 条目页两座岛屿的 props 各少约 5.5KB)。已签审条目客户端要渲染 v2,原样返回。
 * 仅限岛屿 props:tokens.json / llms.txt / registry / MCP / 构建期组件仍读完整 schema。
 */
export function stripUnsignedIslandSchema(schema) {
  if (isSignedV2Contract(schema)) return schema;
  const { interaction, captureManifest, acceptanceEvidence, ...promptTemplate } = schema.promptTemplate;
  return { ...schema, promptTemplate };
}
