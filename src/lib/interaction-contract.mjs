// Deterministic V18 contract compiler. It derives reviewable interaction and
// capture contracts from authored entry fields without hiding missing evidence.
const PROVENANCE = Object.freeze({ source: "derived", review: "pending" });

const localeZh = "zh";
const localeEn = "en";

// ---------------------------------------------------------------------------
// Sentence segmentation
// ---------------------------------------------------------------------------
// CJK terminators close a sentence unless a closing quote or bracket follows
// immediately: `「警告！」浮层` keeps going, as `none !important` does below.
const CJK_TERMINATORS = new Set(["。", "！", "？"]);
const CLOSING_MARKS = new Set(["」", "』", "”", "’", "）", ")", "】", "》", "〉", "〕", "］", "]"]);
// `!` and `?` close a sentence only before whitespace or the end of the text, so
// `none !important`, `if (!document.startViewTransition)` and `?rec` stay whole.
const BANG_OR_QUESTION = new Set(["!", "?"]);
// `…` is never a terminator: the corpus only uses it inside code and quotes
// (`linear(…)`, `pathInterpolator(0.05,0 … 1,1)`, `"Loading…"`).
// A dot right after one of these words is an abbreviation, not a sentence end.
// Units and ordinals (`ms`, `min`, `1st`) are left out on purpose: `Fade over 160ms.`
// is a real sentence end.
const ABBREVIATIONS = new Set([
  "e", "g", "i", "viz", "cf", "vs", "etc", "al", "ca", "fig", "figs", "nos", "vol", "pp", "approx", "incl",
  "dept", "dr", "mr", "mrs", "prof", "sr", "jr", "inc", "ltd", "co", "corp", "ch", "a.m", "p.m",
]);

function isDecimalPoint(text, index) {
  return /\d/.test(text[index - 1] ?? "") && /\d/.test(text[index + 1] ?? "");
}

function isAbbreviationDot(text, index) {
  const word = /[A-Za-z][A-Za-z.]*$/.exec(text.slice(Math.max(0, index - 32), index))?.[0]?.toLowerCase() ?? "";
  // `e.g.` and `etc.` by their last part, `a.m.` / `p.m.` by the whole token.
  return ABBREVIATIONS.has(word) || ABBREVIATIONS.has(word.split(".").pop());
}

export function isSentenceEnd(text, index) {
  const ch = text[index];
  if (CJK_TERMINATORS.has(ch)) return !CLOSING_MARKS.has(text[index + 1] ?? "");
  const next = text[index + 1] ?? "";
  const beforeWhitespace = /\s/.test(next);
  if (BANG_OR_QUESTION.has(ch)) return next === "" || beforeWhitespace;
  // `.` ends a sentence only before whitespace, when it is neither a decimal
  // point nor the dot of a common abbreviation.
  if (ch !== "." || !beforeWhitespace) return false;
  return !isDecimalPoint(text, index) && !isAbbreviationDot(text, index);
}

export function sentences(text) {
  if (typeof text !== "string") return [];
  const out = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (!isSentenceEnd(text, i)) continue;
    const piece = text.slice(start, i + 1).trim();
    if (piece) out.push(piece);
    start = i + 1;
  }
  const tail = text.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

function first(text) {
  return sentences(text)[0] ?? (typeof text === "string" ? text.trim() : "");
}

// ---------------------------------------------------------------------------
// Slot semantics
// ---------------------------------------------------------------------------
// Each row is one concept written as [zh pattern, en pattern]. Chinese technical
// prose borrows key names verbatim (`Enter`, `Tab`, `:focus-visible`), so the zh
// side lists those tokens too; a translated pair of sentences therefore hits the
// same slot on both sides. Key names are matched case-sensitively on purpose:
// `End` is a key while `legend` and `independent` are words.
const ARROW_KEY_PAIR = /[←→↑↓]\s*\/\s*[←→↑↓]/;
const NAMED_KEY_PAIR = /\b(?:Left|Right|Up|Down)\s*\/\s*(?:Left|Right|Up|Down)\b/;
// `Home/End` as a pair: a lone `Home` is also the iOS home indicator, `End` a word.
const KEY_NAMES = /PageUp|PageDown|\bHome\s*\/\s*End\b/;
const ESC = /\bEsc\b|\bEscape\b/;

export const SLOT_KEYWORDS = Object.freeze({
  interruption: [
    [/中断|用户打断|打断用户/, /\binterrupt/i],
    [/可取消|可中止|(?:动效|动画|过渡)[^，,；;。]{0,12}(?:取消|中止)/, /\bcancel/i],
    [ESC, ESC],
    [/pointercancel|pointerleave|focusout/i, /pointercancel|pointerleave|focusout/i],
    [/进入后台|后台标签|visibilitychange/, /backgrounding|hidden tabs?|visibilitychange/i],
  ],
  keyboard: [
    [/键盘/, /\bkeyboard/i],
    [/按键|键位|翻页键/, /\bkeys\b|\bkey\s+(?:map|table)\b/],
    [/方向键/, /\barrows?\b/i],
    [ARROW_KEY_PAIR, ARROW_KEY_PAIR],
    [NAMED_KEY_PAIR, NAMED_KEY_PAIR],
    [/\bEnter\b/, /\bEnter\b/],
    [/\bSpace\b/, /\bSpace\b/],
    [/\bTab\b|\btab\s*(?:顺序|序列|停靠点)|[Tt]abIndex/, /\bTab\b|\btab\s+(?:order|sequence|stop|key)s?\b/],
    [KEY_NAMES, KEY_NAMES],
  ],
  pointerTouch: [
    [/指针|\bpointer/i, /\bpointer/i],
    [/鼠标/, /\bmouse\b/i],
    [/触屏|触控|触摸|\btouch/, /\btouch\b(?!\s*-\s*icon)/i],
    [/点击/, /\bclick|\btaps?\b/i],
    [/拖拽|拖动/, /\bdrag/i],
    [/悬停|\bhover/i, /\bhover/i],
    [/手势/, /\bgestures?\b/i],
  ],
  focus: [[/焦点|聚焦|\bfocus/i, /\bfocus/i]],
  reducedCalm: [
    [/reduced[- ]?motion|减(?:少|弱|小)动(?:态|效)|减动效/i, /\breduced[- ]?motion/i],
    [/\bCalm\b/, /\bCalm\b/],
  ],
  feedback: [
    [/status|状态/i, /status/i],
    [/反馈/, /feedback/i],
    [/文字|text/i, /text/i],
    [/播报/, /announce/i],
  ],
});

// "无 JS / Without JS / no JS" notes describe what survives without scripting.
// They belong to `fallback` (and may ride along in `reducedCalm`), never to the
// slots that describe how the running control behaves.
const DEGRADATION_NOTE = Object.freeze({
  zh: /(?:无|没有|零|不依赖|不需要|无需|禁用|关闭|停用|失去|缺少|缺失)\s*JS|JS\s*(?:被)?(?:禁用|不可用|失效|失败|关闭|停用|缺席)/i,
  en: /\bwithout\s+(?:(?:any|all|running)\s+)?(?:js|javascript|scripting)\b|\b(?:no|zero)\s*-?\s*(?:js|javascript)\b|\b(?:js|javascript)[-\s]free\b|\b(?:js|javascript)\s+(?:(?:is|are|was)\s+)?(?:disabled|unavailable|off|blocked|missing|absent|fails?|failed|broken)\b|\bscripting:\s*none\b|\bnever\s+(?:needed|needs|requires?|used)\s+(?:js|javascript)\b/i,
});

export function isDegradationNote(sentence, locale) {
  const pattern = DEGRADATION_NOTE[locale];
  return typeof sentence === "string" && pattern ? pattern.test(sentence) : false;
}

export const DEGRADATION_EXCLUDED_SLOTS = Object.freeze(["keyboard", "pointerTouch", "focus", "interruption"]);

// Paired defaults, exported so the contract gate can tell "default" from "authored".
export const CONTRACT_DEFAULTS = Object.freeze({
  interruption: Object.freeze({
    zh: "不适用：未声明瞬态交互状态；变更直接生效并保留当前任务。",
    en: "Not applicable: no transient interaction state is declared; changes apply directly and preserve the current task.",
  }),
  keyboard: Object.freeze({
    zh: "不适用：未声明自定义键盘控件；保留原生语义与焦点可见性。",
    en: "Not applicable: no custom keyboard control is declared; preserve native semantics and visible focus.",
  }),
  pointerTouch: Object.freeze({
    zh: "不适用：未声明必须依赖指针的手势；所有功能保留非拖拽替代路径。",
    en: "Not applicable: no required pointer-only gesture is declared; every function keeps a non-drag alternative.",
  }),
  focus: Object.freeze({
    zh: "不适用：未声明自定义焦点编排；保留原生焦点顺序与焦点环。",
    en: "Not applicable: no custom focus choreography is declared; preserve native focus order and focus ring.",
  }),
  reducedCalm: Object.freeze({
    zh: "不适用：未声明非必要动效；Calm mode 不改变视觉结果。",
    en: "Not applicable: no nonessential motion is declared; Calm mode leaves the visual result unchanged.",
  }),
  character: Object.freeze({
    zh: "不适用：未声明角色层；不得为增加趣味而叠加角色。",
    en: "Not applicable: no character layer is declared; do not add a character merely for decoration.",
  }),
});

/** "不适用" marker of the paired defaults; `CONTRACT_DEFAULTS` must satisfy it on both sides. */
export const NOT_APPLICABLE = Object.freeze({ zh: /^不适用/, en: /^not\s+applicable\b/i });

function localized(schema, key, fallback) {
  const value = schema[key];
  return {
    zh: typeof value?.[localeZh] === "string" && value[localeZh].trim() ? value[localeZh].trim() : fallback.zh,
    en: typeof value?.[localeEn] === "string" && value[localeEn].trim() ? value[localeEn].trim() : fallback.en,
  };
}

// Bilingual atomic match. A source field feeds a slot only when a zh sentence
// and an en sentence hit the same concept row of that slot; a one-sided hit would
// fork the two locales, so both sides fall back to the paired defaults together.
// zh and en fields are paragraph translations, so a row that both sides hit at
// the same sentence position yields a true translation pair; rows are tried in
// order and such a pair wins over pairing different positions.
function pickFrom(schema, keys, slot, fallback) {
  const excluded = DEGRADATION_EXCLUDED_SLOTS.includes(slot);
  // Per concept row: the positions of every usable sentence that hits it.
  const hits = (locale, text) => {
    const list = sentences(text);
    const rows = SLOT_KEYWORDS[slot].map(() => []);
    list.forEach((sentence, index) => {
      if (excluded && isDegradationNote(sentence, locale)) return;
      SLOT_KEYWORDS[slot].forEach(([zh, en], row) => {
        if ((locale === localeZh ? zh : en).test(sentence)) rows[row].push(index);
      });
    });
    return { list, rows };
  };
  for (const key of keys) {
    const value = schema[key];
    if (!value) continue;
    const zh = hits(localeZh, value[localeZh]);
    const en = hits(localeEn, value[localeEn]);
    // First row sharing a position (the smallest shared one) = a true translation pair.
    for (const [row, indexes] of zh.rows.entries()) {
      const common = en.rows[row].find((index) => indexes.includes(index));
      if (common !== undefined) return { zh: zh.list[common], en: en.list[common] };
    }
    // Otherwise the first row hit on both sides, whatever the positions.
    const row = zh.rows.findIndex((indexes, index) => indexes.length && en.rows[index].length);
    if (row !== -1) return { zh: zh.list[zh.rows[row][0]], en: en.list[en.rows[row][0]] };
  }
  return { zh: fallback.zh, en: fallback.en };
}

function motionProfile(schema) {
  if (schema.category === "principles" || schema.category === "icons") return "static";
  if (schema.category === "motion") return "expressive";
  if (schema.category === "materials" || schema.category === "styles" || schema.category === "color") return "surface";
  return "standard";
}

export function compileInteractionContract(schema) {
  const pt = schema.promptTemplate ?? {};
  const acceptance = Array.isArray(pt.acceptance) ? pt.acceptance : [];
  const states = acceptance.slice(0, 4).map((item) => ({
    zh: item?.zh ?? schema.tagline?.zh ?? schema.name,
    en: item?.en ?? schema.tagline?.en ?? schema.name,
  }));
  if (!states.length) {
    states.push({ zh: schema.tagline?.zh ?? schema.name, en: schema.tagline?.en ?? schema.name });
  }

  const trigger = localized(schema, "tagline", {
    zh: first(pt.scene?.zh) || first(pt.goal?.zh) || schema.name,
    en: first(pt.scene?.en) || first(pt.goal?.en) || schema.name,
  });
  const sources = ["a11y", "fallback"];
  const interruption = pickFrom(schema, sources, "interruption", CONTRACT_DEFAULTS.interruption);
  const keyboard = pickFrom(schema, sources, "keyboard", CONTRACT_DEFAULTS.keyboard);
  const pointerTouch = pickFrom(schema, sources, "pointerTouch", CONTRACT_DEFAULTS.pointerTouch);
  const focus = pickFrom(schema, sources, "focus", CONTRACT_DEFAULTS.focus);
  const feedback = pickFrom(schema, ["a11y"], "feedback", {
    zh: first(acceptance[0]?.zh) || schema.tagline?.zh || schema.name,
    en: first(acceptance[0]?.en) || schema.tagline?.en || schema.name,
  });
  const reducedCalm = pickFrom(schema, sources, "reducedCalm", CONTRACT_DEFAULTS.reducedCalm);
  const character = pt.characterPerformance
    ? { zh: pt.characterPerformance.zh, en: pt.characterPerformance.en }
    : { ...CONTRACT_DEFAULTS.character };

  return {
    version: 1,
    trigger,
    states,
    interruption,
    keyboard,
    pointerTouch,
    focus,
    feedback,
    motionProfile: motionProfile(schema),
    reducedCalm,
    fallback: { zh: schema.fallback?.zh ?? "", en: schema.fallback?.en ?? "" },
    character,
    provenance: PROVENANCE,
  };
}

/**
 * 默认捕获清单(round31 清理 C3):250/252 条目的 captureManifest 逐字节相同
 * (static,紧凑 JSON 362B),schema.json 数据层已删除这份逐条重复——仅 2 条
 * deterministic 自定义(components/login-form-mascot、motion/pointer-guide-expression)
 * 保留字段。所有读取方在字段缺失时回退本常量(单点),zod 侧
 * (src/lib/schema.ts)以 .default() 回填。键序与 schema.json 原文一致,
 * JSON.stringify 输出与删除前逐字节相同。
 */
export const DEFAULT_CAPTURE_MANIFEST = Object.freeze({
  version: 1,
  mode: "static",
  fps: 60,
  durationSteps: 1,
  seed: 17,
  checkpoints: [0],
  viewports: ["1440×900", "360×740"],
  themes: ["light", "dark"],
  settleRules: ["document.fonts.ready", "two animation frames"],
  forbiddenInputs: ["Date.now", "Math.random", "network after ready"],
  artifacts: ["screenshot", "trace"],
  provenance: PROVENANCE,
});

export function compileCaptureManifest(schema) {
  const recorder = schema.promptTemplate?.recorder;
  if (recorder) {
    const screenshots = Array.isArray(recorder.outputs?.screenshots)
      ? recorder.outputs.screenshots.filter((step) => Number.isInteger(step) && step >= 0)
      : [];
    return {
      version: 1,
      mode: "deterministic",
      fps: recorder.fps,
      durationSteps: recorder.durationSteps,
      seed: recorder.seed,
      checkpoints: screenshots.length ? screenshots : [0, Math.max(0, recorder.durationSteps - 1)],
      viewports: ["1440×900", "360×740"],
      themes: ["light", "dark"],
      settleRules: recorder.waitFor?.length ? [...recorder.waitFor] : ["document.fonts.ready", "two animation frames"],
      forbiddenInputs: ["Date.now", "Math.random", "network after ready"],
      artifacts: Object.keys(recorder.outputs ?? {}),
      provenance: PROVENANCE,
    };
  }
  // 无 recorder 即静态捕获:与 DEFAULT_CAPTURE_MANIFEST 同一清单(structuredClone
  // 保持键序与逐次调用独立,输出与原字面量逐字节一致)。
  return structuredClone(DEFAULT_CAPTURE_MANIFEST);
}

export function compileEntryContract(schema) {
  return {
    interaction: compileInteractionContract(schema),
    captureManifest: compileCaptureManifest(schema),
  };
}
