export const MAX_PINS = 3;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const finite = (value, fallback = 0) => (Number.isFinite(value) ? value : fallback);

export function createBenchState(specimens = []) {
  return { pinnedIds: [], values: {} };
}

export function benchReducer(state, action, specimens = []) {
  if (action.type === "clear") return createBenchState(specimens);
  if (action.type === "remove") {
    const values = { ...state.values };
    delete values[action.id];
    return { pinnedIds: state.pinnedIds.filter((id) => id !== action.id), values };
  }
  if (action.type === "pin") {
    if (state.pinnedIds.includes(action.id) || state.pinnedIds.length >= MAX_PINS) return state;
    const specimen = specimens.find((item) => item.entryId === action.id);
    return {
      pinnedIds: [...state.pinnedIds, action.id],
      values: { ...state.values, [action.id]: state.values[action.id] ?? specimen?.defaultValue ?? 0 },
    };
  }
  if (action.type === "set-value") {
    const specimen = specimens.find((item) => item.entryId === action.id);
    if (!specimen) return state;
    const min = finite(specimen.min, 0);
    const max = finite(specimen.max, 100);
    const step = finite(specimen.step, 1) || 1;
    const raw = clamp(finite(action.value, specimen.defaultValue), min, max);
    const value = min + Math.round((raw - min) / step) * step;
    return { ...state, values: { ...state.values, [action.id]: Number(value.toFixed(6)) } };
  }
  if (action.type === "set-shared-duration") {
    const ids = ["motion/overlay-entrance", "motion/press-feedback"].filter((id) => state.pinnedIds.includes(id));
    if (ids.length !== 2) return state;
    const value = clamp(finite(action.value, 200), 100, 400);
    return { ...state, values: { ...state.values, "motion/overlay-entrance": value, "motion/press-feedback": value } };
  }
  return state;
}

export function hasSharedDuration(state) {
  return state.pinnedIds.includes("motion/overlay-entrance") && state.pinnedIds.includes("motion/press-feedback");
}

export function promptHash(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function composeBenchPrompt(locale, state, specimens = []) {
  const zh = locale === "zh";
  const lines = [
    zh ? "# 标本对比复刻 Prompt" : "# Specimen Bench Replication Prompt",
    "",
    zh ? "目标:按固定顺序组合并复刻以下交互标本。" : "Goal: combine and replicate the interaction specimens below in the pinned order.",
    "",
    zh ? "标本与当前参数:" : "Specimens and current parameters:",
  ];
  state.pinnedIds.forEach((id, index) => {
    const specimen = specimens.find((item) => item.entryId === id);
    if (!specimen) return;
    const label = specimen.controlLabel[locale];
    const name = zh ? specimen.summary.zh : specimen.summary.en;
    lines.push(`${index + 1}. ${id} — ${label}: ${state.values[id]}${specimen.unit} — ${name}`);
  });
  if (hasSharedDuration(state)) {
    lines.push("", zh ? "共享时长控制同时作用于浮层入场与按压释放。" : "The shared duration control updates both overlay entrance and press release.");
  }
  const related = state.pinnedIds.map((id) => specimens.find((item) => item.entryId === id)?.related).filter(Boolean);
  const recipes = [...new Set(related.map((item) => item.recipe).filter(Boolean))];
  const paths = [...new Set(related.map((item) => item.path).filter(Boolean))];
  if (recipes.length) lines.push("", `${zh ? "相关配方" : "Related recipes"}: ${recipes.join(", ")}`);
  if (paths.length) lines.push(`${zh ? "相关路径" : "Related paths"}: ${paths.join(", ")}`);
  lines.push(
    "",
    zh ? "验收要求:" : "Acceptance requirements:",
    zh ? "- 使用原生语义控件,键盘、触屏与读屏路径完整。" : "- Use native semantic controls with complete keyboard, touch and screen-reader paths.",
    zh ? "- 所有主要触控目标至少 44×44 CSS px。" : "- Keep primary targets at least 44×44 CSS px.",
    zh ? "- reduced-motion 下移除位移、循环与过冲,保留即时状态反馈。" : "- Under reduced motion remove travel, loops and overshoot while keeping immediate state feedback.",
    zh ? "- forced-colors 下焦点、选中与禁用状态仍可辨别。" : "- Focus, selection and disabled states remain distinguishable in forced colors.",
  );
  return lines.join("\n");
}
