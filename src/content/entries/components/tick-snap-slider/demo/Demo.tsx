import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

const css = `
.ts-card {
  width: min(450px, calc(100% - 32px));
  padding: 20px 22px 18px;
  border-radius: 14px;
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg, #ffffff);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 10px;
  --ts-thumb: 20px;
}
.ts-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.ts-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text, #16181d);
}
.ts-readout {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 13px;
  font-weight: 600;
  color: var(--accent, #1a69d2);
  font-variant-numeric: tabular-nums;
}
.ts-shell {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  border-radius: 10px;
}

/* 统一坐标系: 轨道与分段容器左右内缩半拇指(10px),
   使 0%..100% 与拇指圆心行程 calc(10px + (100% - 20px) * ratio) 逐像素重合 */
.ts-rail {
  position: relative;
  width: calc(100% - var(--ts-thumb));
  margin: 0 calc(var(--ts-thumb) / 2);
  height: 4px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
  pointer-events: none;
}
.ts-fill {
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(var(--val, 0.6) * 100%);
  border-radius: 999px;
  background: #1677ff;
  transition: width 0.12s ease;
}
/* Material 3 _md-comp-slider.scss:104-116: active/inactive 刻度不透明度均为 0.38, 尺寸 2px */
.ts-tick {
  position: absolute;
  top: 50%;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: var(--text, #16181d);
  opacity: 0.38;
  transform: translate(-50%, -50%);
}
.ts-tick[data-passed="true"] {
  background: #ffffff;
  opacity: 0.38;
}
/* AntD dotSize 8px 语义: marks 非等距模式强调每个合法标尺圆点 */
.ts-shell[data-snap-mode="marks"] .ts-tick {
  width: 8px;
  height: 8px;
  opacity: 1;
  background: var(--bg, #ffffff);
  border: 2px solid color-mix(in srgb, var(--text, #000) 24%, transparent);
}
.ts-shell[data-snap-mode="marks"] .ts-tick[data-passed="true"] {
  border-color: #1677ff;
  background: var(--bg, #ffffff);
  opacity: 1;
}

/* segmented 变体: 与拇指行程同左右边界; 列宽按相邻档跨度动态传 fr(marks 非等距精确对齐) */
.ts-segments {
  width: calc(100% - var(--ts-thumb));
  margin: 0 calc(var(--ts-thumb) / 2);
  height: 8px;
  display: grid;
  gap: 3px;
  pointer-events: none;
}
.ts-seg {
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
  transition: background-color 0.12s ease;
}
.ts-seg[data-active="true"] {
  background: #1677ff;
}

/* 视觉拇指双层分离: 外层保持稳定 DOM 身份负责 left 平滑过渡, 内层用双 keyframes 交替触发脉冲 */
.ts-thumb {
  position: absolute;
  top: 50%;
  left: calc(var(--ts-thumb) / 2 + (100% - var(--ts-thumb)) * var(--val, 0.6));
  width: var(--ts-thumb);
  height: var(--ts-thumb);
  transform: translate(-50%, -50%);
  pointer-events: none;
  transition: left 0.12s ease;
}
.ts-thumb-core {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #1677ff;
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28);
  transition: box-shadow 0.15s ease;
}
.ts-thumb-core[data-pulse="a"] {
  animation: ts-snap-pulse-a 80ms ease-out;
}
.ts-thumb-core[data-pulse="b"] {
  animation: ts-snap-pulse-b 80ms ease-out;
}
@keyframes ts-snap-pulse-a {
  0% { transform: scale(1); }
  45% { transform: scale(var(--ts-pulse-scale, 1.08)); }
  100% { transform: scale(1); }
}
@keyframes ts-snap-pulse-b {
  0% { transform: scale(1); }
  45% { transform: scale(var(--ts-pulse-scale, 1.08)); }
  100% { transform: scale(1); }
}

/* 原生 range 透明伪元素方案: 特异性 (0,3,1) 压过 global.css:3400-3486,
   避免 margin:-6px 上移命中区且无需 opacity:0 即可保留原生焦点环与高对比模式 */
.ts-shell input[type="range"].ts-range {
  -webkit-appearance: none;
  appearance: none;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 44px;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}
.ts-shell input[type="range"].ts-range:focus {
  outline: none;
}
.ts-shell input[type="range"].ts-range:focus-visible {
  outline: 2px solid #1677ff;
  outline-offset: 4px;
  border-radius: 10px;
}
.ts-shell input[type="range"].ts-range::-webkit-slider-runnable-track {
  height: 4px;
  background: transparent;
  border: 0;
}
.ts-shell input[type="range"].ts-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: var(--ts-thumb);
  height: var(--ts-thumb);
  margin-top: calc((var(--ts-thumb) - 4px) / -2);
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
  transition: none;
}
.ts-shell input[type="range"].ts-range:hover::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range:active::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range:focus-visible::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range::-moz-range-track {
  height: 4px;
  background: transparent;
  border: 0;
}
.ts-shell input[type="range"].ts-range::-moz-range-progress {
  height: 4px;
  background: transparent;
  border: 0;
}
.ts-shell input[type="range"].ts-range::-moz-range-thumb {
  width: var(--ts-thumb);
  height: var(--ts-thumb);
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
  transition: none;
}
.ts-shell input[type="range"].ts-range:hover::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range:active::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range:focus-visible::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}

.ts-marks-row {
  position: relative;
  height: 20px;
  margin-top: -4px;
}
.ts-mark-btn {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  padding: 2px 4px;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--text-dim, #5e6678);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}
.ts-mark-btn[data-current="true"] {
  color: var(--accent, #1a69d2);
  font-weight: 700;
}

.ts-metrics {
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
.ts-metrics code {
  font-family: inherit;
  color: var(--text, #16181d);
}
.ts-warn {
  color: var(--text, #16181d);
  background: rgba(245, 158, 11, 0.22);
  padding: 0 6px;
  border-radius: 4px;
  font-weight: 600;
}
.ts-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-dim, #5e6678);
}

/* 禁用脚本环境真降级: 隐藏自定义装饰层, 还原原生 range 视觉 */
@media (scripting: none) {
  .ts-rail,
  .ts-segments,
  .ts-thumb {
    display: none;
  }
  .ts-shell input[type="range"].ts-range {
    -webkit-appearance: auto;
    appearance: auto;
    accent-color: #1677ff;
  }
  .ts-shell input[type="range"].ts-range::-webkit-slider-runnable-track {
    all: revert;
  }
  .ts-shell input[type="range"].ts-range::-webkit-slider-thumb {
    all: revert;
  }
  .ts-shell input[type="range"].ts-range::-moz-range-track {
    all: revert;
  }
  .ts-shell input[type="range"].ts-range::-moz-range-thumb {
    all: revert;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ts-fill,
  .ts-seg,
  .ts-thumb,
  .ts-thumb-core {
    transition: none;
  }
  .ts-thumb-core[data-pulse="a"],
  .ts-thumb-core[data-pulse="b"] {
    animation: none;
    box-shadow: 0 0 0 4px rgba(22, 119, 255, 0.28);
  }
}
`;

interface StopItem {
  value: number;
  shortLabel: string;
  displayZh: string;
  zh: string;
  en: string;
}

const CUSTOM_MARKS: StopItem[] = [
  { value: 0, shortLabel: "仅音频", displayZh: "仅音频 (0%)", zh: "仅音频（0% · 第 1 / 5 档）", en: "Audio only (0%, stop 1 of 5)" },
  { value: 15, shortLabel: "省流", displayZh: "省流 360p (15%)", zh: "省流 360p（15% · 第 2 / 5 档）", en: "Saver 360p (15%, stop 2 of 5)" },
  { value: 35, shortLabel: "标清", displayZh: "标清 720p (35%)", zh: "标清 720p（35% · 第 3 / 5 档）", en: "Standard 720p (35%, stop 3 of 5)" },
  { value: 65, shortLabel: "高清", displayZh: "高清 1080p (65%)", zh: "高清 1080p（65% · 第 4 / 5 档）", en: "HD 1080p (65%, stop 4 of 5)" },
  { value: 100, shortLabel: "无损", displayZh: "无损 4K (100%)", zh: "无损 4K（100% · 第 5 / 5 档）", en: "Lossless 4K (100%, stop 5 of 5)" },
];

function buildUniformStops(count: number): StopItem[] {
  const safeCount = Math.max(2, Math.round(count));
  const out: StopItem[] = [];
  for (let i = 0; i < safeCount; i += 1) {
    // WinUI 规则: 最后一步严格对齐 max (100)
    const value = i === safeCount - 1 ? 100 : Number(((100 * i) / (safeCount - 1)).toFixed(1));
    const pct = Math.round(value);
    out.push({
      value,
      shortLabel: `${pct}%`,
      displayZh: `第 ${i + 1}/${safeCount} 档 (${pct}%)`,
      zh: `第 ${i + 1} / ${safeCount} 档 · ${pct}%`,
      en: `Stop ${i + 1} of ${safeCount} (${pct}%)`,
    });
  }
  return out;
}

/**
 * 刻度吸附/分段滑杆演示:
 * 支持等距 dots(WinUI 末步对齐 max + ≤10 档自动显刻度阈值)与非等距 marks(AntD step=null),
 * 可切 M3 2px@0.38 刻度轨道或 watchOS 分段色块,跨档通过双 keyframes 交替触发 80ms 微脉冲(RM 下关闭)。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const [steps, setSteps] = useState(() => store.get("steps") as number);
  const [ticks, setTicks] = useState(() => store.get("ticks") as string);
  const [variant, setVariant] = useState(() => store.get("variant") as string);
  const [snapMode, setSnapMode] = useState(() => store.get("snapMode") as string);
  const [stopIdx, setStopIdx] = useState(3);
  const [pulsePhase, setPulsePhase] = useState<"idle" | "a" | "b">("idle");

  const rangeRef = useRef<HTMLInputElement>(null);

  useEffect(
    () =>
      store.subscribe(() => {
        setSteps(store.get("steps") as number);
        setTicks(store.get("ticks") as string);
        setVariant(store.get("variant") as string);
        setSnapMode(store.get("snapMode") as string);
      }),
    [store],
  );

  const stops = useMemo(
    () => (snapMode === "marks" ? CUSTOM_MARKS : buildUniformStops(steps)),
    [snapMode, steps],
  );

  const clampedIdx = Math.min(stops.length - 1, Math.max(0, stopIdx));
  const current = stops[clampedIdx];
  const ratio = current.value / 100;

  // WinUI 官方规则: ≤10 snap 点自动显示刻度, >10 自动隐藏
  const showTicksNow =
    ticks === "show" || (ticks === "auto" && stops.length <= 10);

  const commitIndex = (nextIdx: number) => {
    const safe = Math.min(stops.length - 1, Math.max(0, nextIdx));
    if (safe === clampedIdx) return;
    setStopIdx(safe);
    // 交替 "a" / "b" 重启 80ms 动画而不销毁 .ts-thumb DOM, 保留 left 平滑过渡
    setPulsePhase((prev) => (prev === "a" ? "b" : "a"));
  };

  const handleRangeChange = (rawVal: number) => {
    let nearest = 0;
    let bestDist = Infinity;
    stops.forEach((s, idx) => {
      const d = Math.abs(s.value - rawVal);
      if (d < bestDist) {
        bestDist = d;
        nearest = idx;
      }
    });
    commitIndex(nearest);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // 统一在 dots 与非等距 marks 模式下按合法档位索引步进(APG Slider 全键位)
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      commitIndex(clampedIdx + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      commitIndex(clampedIdx - 1);
    } else if (e.key === "PageUp") {
      e.preventDefault();
      commitIndex(clampedIdx + 2);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      commitIndex(clampedIdx - 2);
    } else if (e.key === "Home") {
      e.preventDefault();
      commitIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      commitIndex(stops.length - 1);
    }
  };

  // 分段列宽按相邻档跨度动态计算 fr(marks 得 15fr 20fr 30fr 35fr, dots 等宽)
  const segmentCols = stops
    .slice(1)
    .map((s, i) => `${Number((s.value - stops[i].value).toFixed(2))}fr`)
    .join(" ");

  // 可整除 100 的等距模式传真实原生 step(默认 6 档即 step=20), 非整除用 "any" 避免小数舍入偏差
  const intervals = Math.max(1, stops.length - 1);
  const nativeStep: number | "any" =
    snapMode === "dots"
      ? 100 % intervals === 0
        ? 100 / intervals
        : "any"
      : 1;

  const shellStyle = { "--val": ratio } as CSSProperties;
  const valueText = `${current.zh} / ${current.en}`;
  const showLabels = snapMode === "marks" || stops.length <= 7;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ts-card">
        <div className="ts-head">
          <label className="ts-label" htmlFor="ts-demo-range">
            {snapMode === "marks" ? "清晰度标尺 Quality Marks" : "离散档位 Discrete Steps"}
          </label>
          <span className="ts-readout" aria-hidden="true">
            {current.displayZh}
          </span>
        </div>

        <div
          className="ts-shell"
          data-variant={variant}
          data-snap-mode={snapMode}
          style={shellStyle}
        >
          {variant === "segmented" ? (
            <div
              className="ts-segments"
              style={{ gridTemplateColumns: segmentCols }}
              aria-hidden="true"
            >
              {stops.slice(1).map((_, idx) => (
                <span
                  key={idx}
                  className="ts-seg"
                  data-active={idx < clampedIdx ? "true" : "false"}
                />
              ))}
            </div>
          ) : (
            <div className="ts-rail" aria-hidden="true">
              <div className="ts-fill" />
              {showTicksNow &&
                stops.map((s, idx) => (
                  <span
                    key={idx}
                    className="ts-tick"
                    data-passed={idx <= clampedIdx ? "true" : "false"}
                    style={{ left: `${s.value}%` }}
                  />
                ))}
            </div>
          )}

          <span className="ts-thumb" aria-hidden="true">
            <span className="ts-thumb-core" data-pulse={pulsePhase} />
          </span>

          <input
            ref={rangeRef}
            id="ts-demo-range"
            className="ts-range"
            type="range"
            min={0}
            max={100}
            step={nativeStep}
            value={current.value}
            aria-valuetext={valueText}
            onChange={(e) => handleRangeChange(Number(e.target.value))}
            onKeyDown={onKeyDown}
          />
        </div>

        {showLabels && (
          <div className="ts-marks-row" aria-hidden="true">
            {stops.map((s, idx) => (
              <span
                key={idx}
                className="ts-mark-btn"
                data-current={idx === clampedIdx ? "true" : "false"}
                style={{ left: `calc(10px + (100% - 20px) * ${s.value / 100})` }}
                onClick={() => {
                  commitIndex(idx);
                  rangeRef.current?.focus();
                }}
              >
                {s.shortLabel}
              </span>
            ))}
          </div>
        )}

        <div className="ts-metrics" aria-hidden="true">
          <span>
            stops: <code>{stops.length}</code> (max=<code>100%</code>)
          </span>
          <span>
            step: <code>{nativeStep}</code>
          </span>
          <span>
            ticks: <code>{showTicksNow ? "visible" : "hidden"}</code>
            {ticks === "auto" ? (stops.length <= 10 ? " (WinUI ≤10)" : " (WinUI >10)") : ""}
          </span>
          {snapMode === "dots" && steps < 4 && (
            <span className="ts-warn">WinUI: &lt;4 档建议改用 Radio</span>
          )}
        </div>
      </div>
      <style>{css}</style>
      <p className="ts-hint">APG 键位: ←/↓ 上一档 · →/↑ 下一档 · PageUp/Down ±2 档 · Home/End 首末档</p>
    </DemoStage>
  );
}
