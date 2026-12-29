import { useEffect, useState } from "react";
import type { CSSProperties, FocusEvent, KeyboardEvent } from "react";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const css = `
.tvb-card {
  width: min(440px, calc(100% - 32px));
  padding: 22px 24px 20px;
  border-radius: 14px;
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg, #ffffff);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 10px;
  --tvb-thumb: 20px;
  --tvb-track: 4px;
}
.tvb-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.tvb-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text, #16181d);
}
.tvb-sub {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
  color: var(--text-dim, #5e6678);
  font-variant-numeric: tabular-nums;
}
/* 上下留足 38px 余量, 保证 placement="bottom" 且 bubbleHeight=36px 时不压分割线 */
.tvb-rail-wrap {
  position: relative;
  margin: 38px 0 38px;
  display: flex;
  align-items: center;
}
/* 气泡: Ana Tudor 半拇指补偿公式 left = thumb/2 + (100% - thumb) * --val */
.tvb-bubble {
  position: absolute;
  left: calc(var(--tvb-thumb) / 2 + (100% - var(--tvb-thumb)) * var(--val, 0.5));
  height: var(--tvb-bubble-h, 28px);
  min-width: 44px;
  padding: 0 10px;
  border-radius: 999px;
  /* 白字在 #1677ff 上对比度仅 4.10:1(<4.5:1 AA), 压暗 18% 至 #1262d1 达 5.69:1 */
  background: color-mix(in srgb, var(--tvb-accent, #1677ff) 82%, #000000);
  color: #ffffff;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.16);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
  z-index: 2;
}
.tvb-card[data-placement="top"] .tvb-bubble {
  bottom: calc(100% + 2px);
  transform: translate(-50%, 6px) scale(0.86);
  transform-origin: center bottom;
}
.tvb-card[data-placement="top"] .tvb-bubble[data-open="true"] {
  opacity: 1;
  transform: translate(-50%, 0) scale(1);
}
.tvb-card[data-placement="bottom"] .tvb-bubble {
  top: calc(100% + 2px);
  transform: translate(-50%, -6px) scale(0.86);
  transform-origin: center top;
}
.tvb-card[data-placement="bottom"] .tvb-bubble[data-open="true"] {
  opacity: 1;
  transform: translate(-50%, 0) scale(1);
}

/* clip-path 尖角: 按 placement 翻转朝向 */
.tvb-bubble::after {
  content: "";
  position: absolute;
  left: 50%;
  translate: -50% 0;
  width: 10px;
  height: 6px;
  background: color-mix(in srgb, var(--tvb-accent, #1677ff) 82%, #000000);
}
.tvb-card[data-placement="top"] .tvb-bubble::after {
  top: calc(100% - 1px);
  clip-path: polygon(50% 100%, 0 0, 100% 0);
}
.tvb-card[data-placement="bottom"] .tvb-bubble::after {
  bottom: calc(100% - 1px);
  clip-path: polygon(50% 0, 0 100%, 100% 100%);
}

/* 特异性 (.tvb-card input[type="range"].tvb-range = 0,3,1) 压过 global.css:3400-3486 */
.tvb-card input[type="range"].tvb-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 44px;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  accent-color: var(--tvb-accent, #1677ff);
}
.tvb-card input[type="range"].tvb-range:focus {
  outline: none;
}
.tvb-card input[type="range"].tvb-range:focus-visible {
  outline: 2px solid var(--tvb-accent, #1677ff);
  outline-offset: 4px;
  border-radius: 8px;
}

/* WebKit / Blink 轨道与 20px 拇指(与 Firefox 独立分块; 显式清除 global.css 缩放/边框继承) */
.tvb-card input[type="range"].tvb-range::-webkit-slider-runnable-track {
  height: var(--tvb-track);
  border-radius: 999px;
  background:
    linear-gradient(var(--tvb-accent, #1677ff) 0 0) 0 / calc(var(--val, 0.5) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.tvb-card input[type="range"].tvb-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  box-sizing: border-box;
  width: var(--tvb-thumb);
  height: var(--tvb-thumb);
  border-radius: 50%;
  background: var(--tvb-accent, #1677ff);
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  margin-top: calc((var(--tvb-thumb) - var(--tvb-track)) / -2);
  transform: none;
  transition: box-shadow 0.2s ease;
}
.tvb-card input[type="range"].tvb-range:hover::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 8px color-mix(in srgb, var(--tvb-accent, #1677ff) 16%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.3);
}
.tvb-card input[type="range"].tvb-range:active::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 10px color-mix(in srgb, var(--tvb-accent, #1677ff) 20%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.32);
}
.tvb-card input[type="range"].tvb-range:focus-visible::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
}

/* Firefox 独立分块(含 hover / active / focus-visible 全覆写) */
.tvb-card input[type="range"].tvb-range::-moz-range-track {
  height: var(--tvb-track);
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.tvb-card input[type="range"].tvb-range::-moz-range-progress {
  height: var(--tvb-track);
  border-radius: 999px;
  background: var(--tvb-accent, #1677ff);
}
.tvb-card input[type="range"].tvb-range::-moz-range-thumb {
  box-sizing: border-box;
  width: var(--tvb-thumb);
  height: var(--tvb-thumb);
  border-radius: 50%;
  background: var(--tvb-accent, #1677ff);
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  transform: none;
  transition: box-shadow 0.2s ease;
}
.tvb-card input[type="range"].tvb-range:hover::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 8px color-mix(in srgb, var(--tvb-accent, #1677ff) 16%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.3);
}
.tvb-card input[type="range"].tvb-range:active::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 10px color-mix(in srgb, var(--tvb-accent, #1677ff) 20%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.32);
}
.tvb-card input[type="range"].tvb-range:focus-visible::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
}

.tvb-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px 12px;
  padding-top: 8px;
  border-top: 1px dashed var(--border, #e5e7eb);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--text-dim, #5e6678);
  font-variant-numeric: tabular-nums;
}
.tvb-meta code {
  font-family: inherit;
  color: var(--text, #16181d);
}
.tvb-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-dim, #5e6678);
}

/* prefers-reduced-motion: 气泡不消失, 仅关闭缩放/淡入过渡(同特异性靠后覆写) */
@media (prefers-reduced-motion: reduce) {
  .tvb-bubble {
    transition: none;
  }
  .tvb-card[data-placement="top"] .tvb-bubble,
  .tvb-card[data-placement="bottom"] .tvb-bubble {
    transform: translate(-50%, 0) scale(1);
  }
  .tvb-card input[type="range"].tvb-range::-webkit-slider-thumb {
    transition: none;
  }
  .tvb-card input[type="range"].tvb-range::-moz-range-thumb {
    transition: none;
  }
}
`;

interface FormatSpec {
  /** 整串标签(zh 页保持原「中文 English」双语拼接) */
  label: string;
  min: number;
  max: number;
  step: number;
  pageStep: number;
  formatShort: (v: number) => string;
  /** meta 行展示的 aria-valuetext 样例 */
  formatSample: (v: number) => string;
  /** 写入 input 的 aria-valuetext(zh 页保持原双语串) */
  formatAria: (v: number) => string;
}

/** 三种格式文案工厂:t 只在组件体内可用 */
const makeFormats = (t: DemoT): Record<string, FormatSpec> => ({
  time: {
    label: t("播放进度 Playback Time", "Playback Time"),
    min: 0,
    max: 180,
    step: 1,
    pageStep: 15,
    formatShort: (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`,
    formatSample: (s) => t(`${Math.floor(s / 60)}分${s % 60}秒（共 3分00秒）`, `${Math.floor(s / 60)}m ${s % 60}s of 3m 00s`),
    formatAria: (s) => t(`${Math.floor(s / 60)}分${s % 60}秒（共 3分00秒） / ${Math.floor(s / 60)}m ${s % 60}s of 3m 00s`, `${Math.floor(s / 60)}m ${s % 60}s of 3m 00s`),
  },
  percent: {
    label: t("屏幕亮度 Brightness", "Brightness"),
    min: 0,
    max: 100,
    step: 1,
    pageStep: 10,
    formatShort: (v) => `${v}%`,
    formatSample: (v) => t(`亮度 ${v}%`, `Brightness ${v}%`),
    formatAria: (v) => t(`亮度 ${v}% / Brightness ${v}%`, `Brightness ${v}%`),
  },
  temp: {
    label: t("空调目标温度 Target Temp", "Target Temp"),
    min: 16,
    max: 30,
    step: 0.5,
    pageStep: 2,
    formatShort: (v) => `${v.toFixed(1)}°C`,
    formatSample: (v) => t(`目标温度 ${v.toFixed(1)} 摄氏度`, `Target ${v.toFixed(1)} degrees Celsius`),
    formatAria: (v) => t(`目标温度 ${v.toFixed(1)} 摄氏度 / Target ${v.toFixed(1)} degrees Celsius`, `Target ${v.toFixed(1)} degrees Celsius`),
  },
});

/**
 * 拇指跟随数值气泡演示:<output> 借同一 --val 经 calc() 追踪 20px 拇指中心,
 * 避免触屏 scrub 手指遮挡,并将格式化文案同步写入 aria-valuetext。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const FORMATS = makeFormats(t);
  const [visibility, setVisibility] = useState(() => store.get("visibility") as string);
  const [bubbleHeight, setBubbleHeight] = useState(() => store.get("bubbleHeight") as number);
  const [placement, setPlacement] = useState(() => store.get("placement") as string);
  const [format, setFormat] = useState(() => store.get("format") as string);
  const [ratio, setRatio] = useState(0.5);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);

  useEffect(
    () =>
      store.subscribe(() => {
        setVisibility(store.get("visibility") as string);
        setBubbleHeight(store.get("bubbleHeight") as number);
        setPlacement(store.get("placement") as string);
        setFormat(store.get("format") as string);
      }),
    [store],
  );

  useEffect(() => {
    if (!dragging) return;
    const stop = () => setDragging(false);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [dragging]);

  const spec = FORMATS[format] ?? FORMATS.time;
  const rawValue = spec.min + Math.round(((spec.max - spec.min) * ratio) / spec.step) * spec.step;
  const clamped = Math.min(spec.max, Math.max(spec.min, Number(rawValue.toFixed(2))));
  const normalized = (clamped - spec.min) / (spec.max - spec.min);

  const bubbleOpen =
    visibility === "always" ||
    dragging ||
    keyboardFocused ||
    (visibility === "hover" && hovered);

  const updateValue = (next: number) => {
    const safe = Math.min(spec.max, Math.max(spec.min, next));
    setRatio((safe - spec.min) / (spec.max - spec.min));
  };

  const onFocus = (e: FocusEvent<HTMLInputElement>) => {
    // 仅键盘聚焦(:focus-visible)时置 true, 防止指针点击聚焦后松手气泡关不掉
    let isKeyFocus = false;
    try {
      isKeyFocus = e.currentTarget.matches(":focus-visible");
    } catch {
      isKeyFocus = false;
    }
    setKeyboardFocused(isKeyFocus);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    setKeyboardFocused(true);
    if (e.key === "PageUp") {
      e.preventDefault();
      updateValue(clamped + spec.pageStep);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      updateValue(clamped - spec.pageStep);
    }
  };

  const wrapStyle = { "--val": normalized } as CSSProperties;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="tvb-card" data-placement={placement}>
        <div className="tvb-head">
          <label className="tvb-label" htmlFor="tvb-demo-range">
            {spec.label}
          </label>
          <span className="tvb-sub" aria-hidden="true">
            {spec.formatShort(spec.min)} – {spec.formatShort(spec.max)}
          </span>
        </div>

        <div
          className="tvb-rail-wrap"
          style={wrapStyle}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <output
            className="tvb-bubble"
            htmlFor="tvb-demo-range"
            data-open={bubbleOpen ? "true" : "false"}
            aria-hidden="true"
          >
            {spec.formatShort(clamped)}
          </output>
          <input
            id="tvb-demo-range"
            className="tvb-range"
            type="range"
            min={spec.min}
            max={spec.max}
            step={spec.step}
            value={clamped}
            aria-valuetext={spec.formatAria(clamped)}
            onChange={(e) => updateValue(Number(e.target.value))}
            onPointerDown={() => {
              setDragging(true);
              setKeyboardFocused(false);
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            onFocus={onFocus}
            onBlur={() => setKeyboardFocused(false)}
            onKeyDown={onKeyDown}
          />
        </div>

        <div className="tvb-meta" aria-hidden="true">
          <span>
            aria-valuetext: <code>{spec.formatSample(clamped)}</code>
          </span>
          <span>
            h: <code>{bubbleHeight}px</code>
          </span>
          <span>
            --val: <code>{normalized.toFixed(2)}</code>
          </span>
          <span>
            bubble: <code>{bubbleOpen ? "open" : "idle"}</code>
          </span>
        </div>
      </div>
      <style>{css}</style>
      <p className="tvb-hint">{t("按住拖或 Tab 聚焦出气泡 · APG: ←/→ 步进 · PageUp/Down 大步 · Home/End 端点", "Drag or Tab to show the bubble · APG: ←/→ steps · PageUp/Down pages · Home/End ends")}</p>
    </DemoStage>
  );
}
