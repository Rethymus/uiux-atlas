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

/**
 * 行为契约段(V20):条目携带 schema.behavior 才输出——状态机 / 打断矩阵 / 不变量 / 状态时间轴 / 实测曲线。
 * 复刻代理据此重建行为;门禁(check-behavior-fuzzer / check-replication)拿同一份数据逐行对拍,简报与验收同源。
 */
function behaviorSection(schema, locale) {
  const zh = locale === "zh";
  if (!schema.behavior) return [];
  return [
    zh ? "## 行为契约(Behavior Contract)" : "## Behavior Contract",
    "",
    zh
      ? "状态机与打断矩阵,机器可验:复刻件的每一次状态转移都须命中 `interruptions.rows` 的某一行(`from --on--> to`;`guard` 是该行的生效条件,`reduced-motion` 由门禁求值,其余为说明);`states[].completion` 给出计时器语义;`timeline` 是给定刺激下台架实测的状态区间,`measuredCurves` 是实测曲线与出处。"
      : "State machine and interruption matrix, machine-verifiable: every state transition of the replica must match a row of `interruptions.rows` (`from --on--> to`; `guard` is the row's precondition; `reduced-motion` guards are evaluated by the gate, anything else is a note); `states[].completion` gives the timer semantics; `timeline` is the state intervals the bench measured under the given stimulus, and `measuredCurves` the measured curves with provenance. Notes inside the JSON are written in Chinese.",
    "",
    "```json",
    JSON.stringify(schema.behavior, null, 2),
    "```",
    "",
  ];
}

/**
 * 行为验收接口(V20):自动化验收台驱动复刻件的约定,与实现栈无关;真实产品可删。
 * 验收台只观测简报里定义过的东西——这里多一个钩子,门禁就多一分「凭简报可验」的把握。
 */
function behaviorHarnessSection(schema, locale) {
  const zh = locale === "zh";
  if (!schema.behavior) return [];
  return [
    zh ? "### 行为验收接口(Behavior harness interface)" : "### Behavior harness interface",
    "",
    zh
      ? "自动化验收台(本仓库 `check:behavior` / `check:replication`)按下列接口驱动复刻件,与实现栈无关:根元素携带 `data-behavior-state=\"<当前状态>\"`,取值即行为契约的 `states`,状态一变属性同步变;`window.__atlasParam(name, value)` 注入一次参数变更(`name` = 参数名,`value` = schema 原生值:数值型为 number、枚举型为字符串),须与用户改控件走同一条代码路径;`window.__atlasParams()` 返回当前全部参数的原生值对象;控件选择器见「确定性录制契约」的 `selectors`。交付真实产品时这几个钩子可删。"
      : "The automated bench in this repository (`check:behavior` / `check:replication`) drives the replica through the following stack-independent interface: the root element carries `data-behavior-state=\"<current state>\"`, its value being one of the behavior contract's `states`, updated in the same tick as the state; `window.__atlasParam(name, value)` injects one parameter change (`name` = parameter name, `value` = the schema-native value: number for numeric params, string for enums) and must take the same code path as a user editing a control; `window.__atlasParams()` returns the native values of all current parameters; control selectors are listed under `selectors` in the deterministic recorder contract. These hooks may be removed when shipping a real product.",
    "",
  ];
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
  if (schema.behavior) lines.push(...behaviorSection(schema, locale));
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
  if (schema.behavior) lines.push(...behaviorHarnessSection(schema, locale));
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
 * isTemplateInterface 同一判定——该脚本给没有 interface 的条目写入固定双语前缀
 *   栈与依赖:{browserSupport.note 首句} {整段 fallback} {interaction.reducedCalm}
 * 未签审内容不得改变面向用户的输出,所以这类 interface 在四层渲染前被屏蔽。
 * 判定必须是「前缀 only」:上游正文(note/fallback)编辑会让陈旧派生接口不再匹配
 * 当前字段的完整前缀,但它是迁移产物而非手写——仍须被认出并随 --force-derived 刷新。
 * 手写 interface 不以该固定前缀开头,永不被误判(2026-12-08 实测:f9f7338 无
 * interface 的 101 条 ⟺ 现存模板 interface 的 101 条,集合相等;其余 146 条手写
 * interface 全部不命中)。
 */
export function isDerivedInterface(schema) {
  const it = schema?.promptTemplate?.interface;
  return typeof it?.zh === "string" && typeof it?.en === "string"
    && it.zh.startsWith("栈与依赖：")
    && it.en.startsWith("Stack & deps: ");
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
