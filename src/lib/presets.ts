import { serializeParamValue, type ParamStore } from "@/lib/store";
import type {
  EntryPreset,
  EntrySchema,
  Param,
  ParamValue,
  ShadowLayer,
  SnapshotItem,
} from "@/lib/types";

/**
 * 参数皮肤预设机制(22 号报告 §7 R2-4;纯机制,数据延后下一批)。
 *
 * 两条消费路径共用同一套值收敛:
 *   ① WorkbenchPanel 预设 chip 行 — 点击整组应用(applyPreset);
 *   ② PromptExport「按预设产出」— 每预设一篇确定性快照(presetSnapshot,
 *      官方默认 + 预设覆盖,不随用户当前调节漂移;默认篇仍走 store 实时快照)。
 *
 * 参数通道纪律:全部写值走 store.set 既有单通道(先 param(name) 验证存在,
 * 再写值 → CSS 变量 setProperty / demo 订阅消费;store.ts 零改动)。色彩值
 * 与参数 format 同形(oklch() 串 / #RRGGBB(AA)),即 check-theme-contrast.mjs
 * 同源的 oklch 数学可校验的形态;越界/形状不符的值防御性收敛或跳过,不炸面板。
 */

/** 把预设原始值收敛为该参数类型的合法 ParamValue;形状不符返回 null(跳过) */
function coerceParamValue(p: Param, raw: unknown): ParamValue | null {
  switch (p.type) {
    case "dimension":
    case "number": {
      if (typeof raw !== "number" || !Number.isFinite(raw)) return null;
      return Math.min(p.max, Math.max(p.min, raw));
    }
    case "color":
    case "enum":
      return typeof raw === "string" && raw.length > 0 ? raw : null;
    case "cubicBezier": {
      if (!Array.isArray(raw) || raw.length !== 4) return null;
      if (!raw.every((n) => typeof n === "number" && Number.isFinite(n))) return null;
      return [raw[0], raw[1], raw[2], raw[3]] as ParamValue;
    }
    case "shadow": {
      if (!Array.isArray(raw) || raw.length < 1) return null;
      const layers: ShadowLayer[] = [];
      for (const l of raw) {
        if (!l || typeof l !== "object") return null;
        const o = l as Record<string, unknown>;
        const num = (v: unknown, fallback: number) =>
          typeof v === "number" && Number.isFinite(v) ? v : fallback;
        const color = o.color;
        if (typeof color !== "string" || color.length === 0) return null;
        layers.push({
          x: num(o.x, 0),
          y: num(o.y, 0),
          blur: num(o.blur, 0),
          spread: num(o.spread, 0),
          color,
        });
      }
      return layers;
    }
  }
}

/**
 * 整组应用一个预设:先复位官方默认,再把预设 values 逐键经 store.set 写入
 * (未知参数名 / 形状不符的键防御性跳过——verify-entries 已校验键命中本条目,
 * 这里只兜运行期)。应用后 demo 与面板随既有 subscribe 全量刷新。
 */
export function applyPreset(store: ParamStore, preset: EntryPreset): void {
  store.reset();
  for (const [name, raw] of Object.entries(preset.values)) {
    let p: Param;
    try {
      p = store.param(name);
    } catch {
      continue; // 未知参数名:跳过(不中断整组)
    }
    const value = coerceParamValue(p, raw);
    if (value === null) continue;
    store.set(name, value);
  }
}

/**
 * 预设的确定性参数快照(官方默认 + 预设覆盖):与 store.exportSnapshot 同构
 * (serializeParamValue 序列化),供「按预设产出」的每篇 prompt 使用——
 * 同一预设永远产出同一篇,不随用户当前调节漂移。
 */
export function presetSnapshot(schema: EntrySchema, preset: EntryPreset): SnapshotItem[] {
  return schema.params.map((p) => {
    const raw = preset.values[p.name];
    const coerced = raw === undefined ? null : coerceParamValue(p, raw);
    const value = coerced ?? (structuredClone(p.default) as ParamValue);
    return { name: p.name, value: serializeParamValue(p, value) };
  });
}
