import { useEffect, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const css = `
.sf-card {
  width: min(440px, calc(100% - 32px));
  padding: 20px 22px 18px;
  border-radius: 14px;
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg, #ffffff);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sf-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.sf-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text, #16181d);
}
.sf-readout {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 14px;
  font-weight: 600;
  color: var(--accent, #1a69d2);
  font-variant-numeric: tabular-nums;
}
.sf-control {
  position: relative;
  display: flex;
  align-items: center;
}

/* 特异性 (.sf-card input[type="range"].sf-range = 0,3,1) 压过 global.css:3400 input[type="range"] (0,1,1) */
.sf-card input[type="range"].sf-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 44px;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  accent-color: var(--sf-fill, #1677ff);
}
.sf-card input[type="range"].sf-range:focus {
  outline: none;
}
.sf-card input[type="range"].sf-range:focus-visible {
  outline: 2px solid var(--sf-fill, #1677ff);
  outline-offset: 4px;
  border-radius: 8px;
}

/* ── 原生 accent-color 对照档: 用 all: revert 彻底还原 UA 原生滑杆, 覆盖 global.css:3408-3483 ── */
.sf-card[data-fill-style="accent"] input[type="range"].sf-range {
  -webkit-appearance: auto;
  appearance: auto;
  height: 44px;
  margin: 0;
  accent-color: var(--sf-fill, #1677ff);
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-webkit-slider-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:hover::-webkit-slider-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:active::-webkit-slider-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:focus-visible::-webkit-slider-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-moz-range-track {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-moz-range-progress {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-moz-range-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:hover::-moz-range-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:active::-moz-range-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:focus-visible::-moz-range-thumb {
  all: revert;
}

/* ── WebKit / Blink 轨道(与 Firefox 严禁逗号合并; 刻度统一对齐 M3 2px@0.38 不透明度) ── */
.sf-card[data-fill-style="solid"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background:
    linear-gradient(var(--sf-fill, #1677ff) 0 0) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.sf-card[data-fill-style="solid"][data-ticks="on"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  background:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--text, #000) 38%, transparent) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    linear-gradient(var(--sf-fill, #1677ff) 0 0) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}

/* 波形斜纹填充(纯 CSS repeating-linear-gradient + --val 截断, 零动画静态纹理) */
.sf-card[data-fill-style="wave"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background:
    repeating-linear-gradient(
      -55deg,
      var(--sf-fill, #1677ff) 0 6px,
      color-mix(in srgb, var(--sf-fill, #1677ff) 55%, #ffffff) 6px 12px
    ) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.sf-card[data-fill-style="wave"][data-ticks="on"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  background:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--text, #000) 38%, transparent) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    repeating-linear-gradient(
      -55deg,
      var(--sf-fill, #1677ff) 0 6px,
      color-mix(in srgb, var(--sf-fill, #1677ff) 55%, #ffffff) 6px 12px
    ) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}

/* WebKit / Blink 拇指: box-sizing: border-box 防 2px 边框让居中偏移 + 显式覆写 global.css hover/focus */
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  box-sizing: border-box;
  width: var(--sf-thumb, 20px);
  height: var(--sf-thumb, 20px);
  border-radius: 50%;
  background: var(--sf-fill, #1677ff);
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  margin-top: calc((var(--sf-thumb, 20px) - var(--sf-track, 4px)) / -2);
  transform: none;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:hover::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 8px color-mix(in srgb, var(--sf-fill, #1677ff) 16%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.3);
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:active::-webkit-slider-thumb {
  transform: scale(1.08);
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 10px color-mix(in srgb, var(--sf-fill, #1677ff) 20%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.32);
}
/* 独立焦点环只在元素级 :focus-visible 渲染, 显式清除 global.css:3443 继承的拇指缩放与双环 */
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:focus-visible::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
}

/* ── Firefox 独立伪元素块(绝不与 WebKit 逗号合并; 补齐 showTicks 与 hover/active/focus-visible) ── */
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-moz-range-track {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.sf-card:not([data-fill-style="accent"])[data-ticks="on"] input[type="range"].sf-range::-moz-range-track {
  background:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--text, #000) 38%, transparent) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.sf-card[data-fill-style="solid"] input[type="range"].sf-range::-moz-range-progress {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background: var(--sf-fill, #1677ff);
}
.sf-card[data-fill-style="solid"][data-ticks="on"] input[type="range"].sf-range::-moz-range-progress {
  background:
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.38) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    var(--sf-fill, #1677ff);
}
.sf-card[data-fill-style="wave"] input[type="range"].sf-range::-moz-range-progress {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background: repeating-linear-gradient(
    -55deg,
    var(--sf-fill, #1677ff) 0 6px,
    color-mix(in srgb, var(--sf-fill, #1677ff) 55%, #ffffff) 6px 12px
  );
}
.sf-card[data-fill-style="wave"][data-ticks="on"] input[type="range"].sf-range::-moz-range-progress {
  background:
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.38) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    repeating-linear-gradient(
      -55deg,
      var(--sf-fill, #1677ff) 0 6px,
      color-mix(in srgb, var(--sf-fill, #1677ff) 55%, #ffffff) 6px 12px
    );
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-moz-range-thumb {
  box-sizing: border-box;
  width: var(--sf-thumb, 20px);
  height: var(--sf-thumb, 20px);
  border-radius: 50%;
  background: var(--sf-fill, #1677ff);
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  transform: none;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:hover::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 8px color-mix(in srgb, var(--sf-fill, #1677ff) 16%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.3);
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:active::-moz-range-thumb {
  transform: scale(1.08);
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 10px color-mix(in srgb, var(--sf-fill, #1677ff) 20%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.32);
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:focus-visible::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
}

.sf-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  padding-top: 8px;
  border-top: 1px dashed var(--border, #e5e7eb);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--text-dim, #5e6678);
  font-variant-numeric: tabular-nums;
}
.sf-metrics code {
  font-family: inherit;
  color: var(--text, #16181d);
}
.sf-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-dim, #5e6678);
}

/* prefers-reduced-motion: 同特异性靠后覆写(MDN 范式), 含 wave+ticks 与 Firefox 进度条 */
@media (prefers-reduced-motion: reduce) {
  .sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-webkit-slider-thumb {
    transition: none;
  }
  .sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:active::-webkit-slider-thumb {
    transform: none;
  }
  .sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-moz-range-thumb {
    transition: none;
  }
  .sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:active::-moz-range-thumb {
    transform: none;
  }
  .sf-card[data-fill-style="wave"] input[type="range"].sf-range::-webkit-slider-runnable-track {
    background:
      linear-gradient(var(--sf-fill, #1677ff) 0 0) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
      color-mix(in srgb, var(--text, #000) 14%, transparent);
  }
  .sf-card[data-fill-style="wave"][data-ticks="on"] input[type="range"].sf-range::-webkit-slider-runnable-track {
    background:
      repeating-linear-gradient(
        90deg,
        color-mix(in srgb, var(--text, #000) 38%, transparent) 0 2px,
        transparent 2px calc(10% - 0.2px)
      ),
      linear-gradient(var(--sf-fill, #1677ff) 0 0) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
      color-mix(in srgb, var(--text, #000) 14%, transparent);
  }
  .sf-card[data-fill-style="wave"] input[type="range"].sf-range::-moz-range-progress {
    background: var(--sf-fill, #1677ff);
  }
  .sf-card[data-fill-style="wave"][data-ticks="on"] input[type="range"].sf-range::-moz-range-progress {
    background:
      repeating-linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.38) 0 2px,
        transparent 2px calc(10% - 0.2px)
      ),
      var(--sf-fill, #1677ff);
  }
}
`;

function describeVolume(v: number): { zh: string; en: string } {
  if (v === 0) return { zh: "静音", en: "Muted" };
  if (v <= 30) return { zh: "偏低", en: "Low" };
  if (v <= 70) return { zh: "中偏高", en: "Medium-high" };
  if (v < 100) return { zh: "高音量", en: "High" };
  return { zh: "最大", en: "Maximum" };
}

/**
 * 原生滑杆·填充注入演示:单层 <input type="range"> + --val 变量填充注入 + 44px 命中区。
 * trackHeight / thumbSize / fillColor 为 CSS 变量型参数(由 DemoStage 挂载),
 * 同时订阅以便实时读出 CSS-Tricks 居中公式 -(thumb - track)/2;
 * fillStyle / showTicks 为 JS 型参数(切换 data-* 属性)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [trackHeight, setTrackHeight] = useState(() => store.get("trackHeight") as number);
  const [thumbSize, setThumbSize] = useState(() => store.get("thumbSize") as number);
  const [fillStyle, setFillStyle] = useState(() => store.get("fillStyle") as string);
  const [showTicks, setShowTicks] = useState(() => store.get("showTicks") as string);
  const [value, setValue] = useState(62);

  useEffect(
    () =>
      store.subscribe(() => {
        setTrackHeight(store.get("trackHeight") as number);
        setThumbSize(store.get("thumbSize") as number);
        setFillStyle(store.get("fillStyle") as string);
        setShowTicks(store.get("showTicks") as string);
      }),
    [store],
  );

  const ratio = value / 100;
  const centerMargin = (thumbSize - trackHeight) / -2;
  const level = describeVolume(value);
  const levelText = t(level.zh, level.en);
  const valueText = t(`音量 ${value}%（${levelText}）`, `Volume ${value}% (${levelText})`);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // 显式实现 APG Slider 可选大步进(PageUp/PageDown ±10%), 保持跨引擎一致
    if (e.key === "PageUp") {
      e.preventDefault();
      setValue((prev) => Math.min(100, prev + 10));
    } else if (e.key === "PageDown") {
      e.preventDefault();
      setValue((prev) => Math.max(0, prev - 10));
    }
  };

  const rangeStyle = { "--val": ratio } as CSSProperties;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="sf-card" data-fill-style={fillStyle} data-ticks={showTicks}>
        <div className="sf-head">
          <label className="sf-label" htmlFor="sf-demo-range">
            {t("输出音量 Output Volume", "Output Volume")}
          </label>
          <output className="sf-readout" htmlFor="sf-demo-range" aria-hidden="true">
            {value}% · {levelText}
          </output>
        </div>

        <div className="sf-control">
          <input
            id="sf-demo-range"
            className="sf-range"
            type="range"
            min={0}
            max={100}
            step={1}
            value={value}
            aria-valuetext={valueText}
            style={rangeStyle}
            onChange={(e) => setValue(Number(e.target.value))}
            onKeyDown={onKeyDown}
          />
        </div>

        <div className="sf-metrics" aria-hidden="true">
          <span>
            --val: <code>{ratio.toFixed(2)}</code>
          </span>
          <span>
            margin-top: <code>{centerMargin}px</code>
          </span>
          <span>
            hit-target: <code>44px</code>
          </span>
          <span>
            mode: <code>{fillStyle}</code>
          </span>
        </div>
      </div>
      <style>{css}</style>
      <p className="sf-hint">{t("键盘 APG: ←/↓ -1 · →/↑ +1 · PageUp/Down ±10 · Home/End 端点", "Keyboard APG: ←/↓ -1 · →/↑ +1 · PageUp/Down ±10 · Home/End ends")}</p>
    </DemoStage>
  );
}
