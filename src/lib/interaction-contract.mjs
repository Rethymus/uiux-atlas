// Deterministic V18 contract compiler. It derives reviewable interaction and
// capture contracts from authored entry fields without hiding missing evidence.
const PROVENANCE = Object.freeze({ source: "derived", review: "pending" });

function sentences(text) {
  if (typeof text !== "string") return [];
  const out = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const latinDot = ch === "." && /\s/.test(text[i + 1] ?? "");
    if (ch === "。" || ch === "！" || ch === "!" || ch === "？" || ch === "?" || ch === "…" || latinDot) {
      const piece = text.slice(start, i + 1).trim();
      if (piece) out.push(piece);
      start = i + 1;
    }
  }
  const tail = text.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

function first(text) {
  return sentences(text)[0] ?? (typeof text === "string" ? text.trim() : "");
}

function localized(schema, key, fallback) {
  const value = schema[key];
  return {
    zh: typeof value?.[localeZh] === "string" && value[localeZh].trim() ? value[localeZh].trim() : fallback.zh,
    en: typeof value?.[localeEn] === "string" && value[localeEn].trim() ? value[localeEn].trim() : fallback.en,
  };
}

const localeZh = "zh";
const localeEn = "en";

function pickFrom(schema, keys, pattern, fallback) {
  for (const key of keys) {
    const value = schema[key];
    if (!value) continue;
    for (const locale of [localeZh, localeEn]) {
      const hit = sentences(value[locale]).find((sentence) => pattern.test(sentence));
      if (hit) fallback[locale] = hit;
    }
  }
  return fallback;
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
  const interruption = pickFrom(schema, ["a11y", "fallback"], /Escape|pointercancel|pointer-cancel|focusout|blur|interrupt|取消|中断|失焦|离开|重置/i, {
    zh: "不适用：未声明瞬态交互状态；变更直接生效并保留当前任务。",
    en: "Not applicable: no transient interaction state is declared; changes apply directly and preserve the current task.",
  });
  const keyboard = pickFrom(schema, ["a11y", "fallback"], /keyboard|Tab|Arrow|Home|End|PageUp|PageDown|方向键|键盘|焦点|回车|空格/i, {
    zh: "不适用：未声明自定义键盘控件；保留原生语义与焦点可见性。",
    en: "Not applicable: no custom keyboard control is declared; preserve native semantics and visible focus.",
  });
  const pointerTouch = pickFrom(schema, ["a11y", "fallback"], /pointer|touch|click|drag|hover|指针|触屏|点击|拖拽|悬停|按住/i, {
    zh: "不适用：未声明必须依赖指针的手势；所有功能保留非拖拽替代路径。",
    en: "Not applicable: no required pointer-only gesture is declared; every function keeps a non-drag alternative.",
  });
  const focus = pickFrom(schema, ["a11y", "fallback"], /focus|焦点/i, {
    zh: "不适用：未声明自定义焦点编排；保留原生焦点顺序与焦点环。",
    en: "Not applicable: no custom focus choreography is declared; preserve native focus order and focus ring.",
  });
  const feedback = pickFrom(schema, ["a11y"], /status|feedback|text|状态|反馈|文字|播报/i, {
    zh: first(acceptance[0]?.zh) || schema.tagline?.zh || schema.name,
    en: first(acceptance[0]?.en) || schema.tagline?.en || schema.name,
  });
  const reducedCalm = pickFrom(schema, ["a11y", "fallback"], /reduced[- ]?motion|prefers-reduced-motion|减动效|减少动态|静止|直切/i, {
    zh: "不适用：未声明非必要动效；Calm mode 不改变视觉结果。",
    en: "Not applicable: no nonessential motion is declared; Calm mode leaves the visual result unchanged.",
  });
  const character = pt.characterPerformance
    ? { zh: pt.characterPerformance.zh, en: pt.characterPerformance.en }
    : {
        zh: "不适用：未声明角色层；不得为增加趣味而叠加角色。",
        en: "Not applicable: no character layer is declared; do not add a character merely for decoration.",
      };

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
  return {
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
  };
}

export function compileEntryContract(schema) {
  return {
    interaction: compileInteractionContract(schema),
    captureManifest: compileCaptureManifest(schema),
  };
}
