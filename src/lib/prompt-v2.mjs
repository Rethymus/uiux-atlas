/**
 * Prompt v2 renderer shared by the static site and the zero-dependency MCP server.
 * Keep this module free of TypeScript-only imports so `node mcp/server.mjs` can load it.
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
