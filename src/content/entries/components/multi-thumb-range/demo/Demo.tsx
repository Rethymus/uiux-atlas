import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const DOMAIN_MIN = 100;
const DOMAIN_MAX = 1000;
const STEP = 10;
const PAGE_STEP = 50;

const css = `
.mtr-stage {
  width: min(440px, calc(100% - 32px));
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.mtr-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.mtr-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--text, #e9edf3);
}
.mtr-badge {
  font-size: 14px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: light-dark(var(--accent-strong), var(--accent));
  background: var(--accent-dim, rgba(109, 178, 255, 0.14));
  border: 1px solid color-mix(in srgb, var(--accent, #6db2ff) 28%, transparent);
  padding: 3px 10px;
  border-radius: 999px;
}
.mtr-card {
  background: var(--surface, #161b23);
  border: 1px solid var(--border-strong, #3a434f);
  border-radius: 14px;
  padding: 26px 28px 18px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.mtr-control {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  touch-action: none;
}
.mtr-rail {
  position: absolute;
  left: 0;
  right: 0;
  height: var(--mtr-track-h, 4px);
  border-radius: 999px;
  background: var(--fill-3, rgba(233, 237, 243, 0.16));
}
.mtr-fill {
  position: absolute;
  height: var(--mtr-track-h, 4px);
  border-radius: 999px;
  background: #1677ff;
  pointer-events: none;
}
.mtr-pan-hit {
  position: absolute;
  top: 4px;
  bottom: 4px;
  background: transparent;
  cursor: grab;
  z-index: 2;
  touch-action: none;
}
.mtr-pan-hit.is-panning {
  cursor: grabbing;
}
.mtr-thumb {
  position: absolute;
  top: 50%;
  width: var(--mtr-thumb-size, 20px);
  height: var(--mtr-thumb-size, 20px);
  border-radius: 50%;
  background: #1677ff;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 3;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.mtr-thumb::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(22, 119, 255, 0.22);
  transform: translate(-50%, -50%) scale(0);
  transition: transform 0.2s ease, opacity 0.2s ease;
  opacity: 0;
}
.mtr-input-low:active ~ .mtr-thumb-low::before,
.mtr-input-high:active ~ .mtr-thumb-high::before,
.mtr-thumb[data-panning="true"]::before {
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
}
.mtr-input-low:active ~ .mtr-thumb-low,
.mtr-input-high:active ~ .mtr-thumb-high,
.mtr-thumb[data-panning="true"] {
  transform: translate(-50%, -50%) scale(1.08);
  box-shadow: 0 0 0 4px rgba(22, 119, 255, 0.24);
}
.mtr-thumb[data-overlap="true"] {
  box-shadow: 0 0 0 var(--mtr-overlap-outline, 1px) #ffffff, 0 1px 4px rgba(0, 0, 0, 0.35);
}
.mtr-input-low:focus-visible ~ .mtr-thumb-low,
.mtr-input-high:focus-visible ~ .mtr-thumb-high {
  outline: 2px solid var(--accent, #6db2ff);
  outline-offset: 3px;
}
.mtr-input-low:focus-visible ~ .mtr-thumb-low::before,
.mtr-input-high:focus-visible ~ .mtr-thumb-high::before {
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
}
.mtr-thumb-tag {
  position: absolute;
  bottom: calc(100% + 7px);
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--surface-2, #1d232d);
  color: var(--text, #e9edf3);
  border: 1px solid var(--border-strong, #3a434f);
}
/* 双层原生 range: 伪拇指宽 40px, 左右各扩 20px 使可拖中心精确映射 [0, W] 与视觉圆柄 0px 重合 */
.mtr-input {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -20px;
  width: calc(100% + 40px);
  height: 100%;
  margin: 0;
  pointer-events: none;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
}
.mtr-input:focus {
  outline: none;
}
.mtr-input::-webkit-slider-runnable-track {
  height: 100%;
  background: transparent;
}
.mtr-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  pointer-events: auto;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: transparent;
  cursor: grab;
}
.mtr-input:active::-webkit-slider-thumb {
  cursor: grabbing;
}
.mtr-input::-moz-range-track {
  height: 100%;
  background: transparent;
}
.mtr-input::-moz-range-thumb {
  pointer-events: auto;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: grab;
}
.mtr-input:active::-moz-range-thumb {
  cursor: grabbing;
}
.mtr-axis {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--text-faint, #8b96a3);
}
.mtr-aria-panel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.mtr-aria-box {
  background: var(--surface, #161b23);
  border: 1px solid var(--border, #2b323d);
  border-radius: 8px;
  padding: 7px 9px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--text-dim, #a7b1bd);
  line-height: 1.5;
}
.mtr-aria-box strong {
  display: block;
  font-size: 11px;
  color: var(--text, #e9edf3);
}
.mtr-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-faint, #8b96a3);
}
@media (prefers-reduced-motion: reduce) {
  .mtr-thumb,
  .mtr-thumb::before {
    transition: none;
  }
  .mtr-input-low:active ~ .mtr-thumb-low,
  .mtr-input-high:active ~ .mtr-thumb-high,
  .mtr-thumb[data-panning="true"] {
    transform: translate(-50%, -50%);
  }
}
`;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function snapStep(v: number): number {
  return Math.round((v - DOMAIN_MIN) / STEP) * STEP + DOMAIN_MIN;
}

/**
 * 双柄区间滑杆演示:酒店价格区间 ¥100–¥1000(W3C APG Multi-Thumb 官方题材)。
 * trackHeight(--mtr-track-h) / thumbSize(--mtr-thumb-size) / overlapOutline(--mtr-overlap-outline)
 * 走 CSS 变量;minGap / draggableTrack 为 JS 型参数。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [thumbSize, setThumbSize] = useState(() => Number(store.get("thumbSize")));
  const [minGap, setMinGap] = useState(() => Number(store.get("minGap")));
  const [draggableTrack, setDraggableTrack] = useState(() => String(store.get("draggableTrack")) === "on");

  const [range, setRange] = useState({ low: 260, high: 740 });
  const [topThumb, setTopThumb] = useState<"low" | "high">("high");
  const [isPanning, setIsPanning] = useState(false);
  const [controlWidth, setControlWidth] = useState(384);

  const controlRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startLow: number;
    startHigh: number;
    width: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startLow: 260,
    startHigh: 740,
    width: 300,
  });

  useEffect(
    () =>
      store.subscribe(() => {
        setThumbSize(Number(store.get("thumbSize")));
        setMinGap(Number(store.get("minGap")));
        setDraggableTrack(String(store.get("draggableTrack")) === "on");
      }),
    [store],
  );

  // 实测轨道容器宽度,窄屏下精确触发交叠描边
  useEffect(() => {
    const el = controlRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setControlWidth(w);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // minGap 调大时以单一原子状态纯更新推开过近两柄(无嵌套副作用)
  useEffect(() => {
    setRange((prev) => {
      if (prev.high - prev.low >= minGap) return prev;
      const nextHigh = Math.min(DOMAIN_MAX, prev.low + minGap);
      const nextLow = nextHigh - prev.low < minGap ? Math.max(DOMAIN_MIN, nextHigh - minGap) : prev.low;
      return { low: nextLow, high: nextHigh };
    });
  }, [minGap]);

  const { low, high } = range;

  const setLowSafe = (next: number) => {
    setRange((prev) => ({
      low: clamp(snapStep(next), DOMAIN_MIN, prev.high - minGap),
      high: prev.high,
    }));
    setTopThumb("low");
  };

  const setHighSafe = (next: number) => {
    setRange((prev) => ({
      low: prev.low,
      high: clamp(snapStep(next), prev.low + minGap, DOMAIN_MAX),
    }));
    setTopThumb("high");
  };

  const handleThumbKeyDown = (which: "low" | "high") => (e: React.KeyboardEvent<HTMLInputElement>) => {
    const cur = which === "low" ? low : high;
    const minBound = which === "low" ? DOMAIN_MIN : low + minGap;
    const maxBound = which === "low" ? high - minGap : DOMAIN_MAX;
    const setter = which === "low" ? setLowSafe : setHighSafe;

    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        e.preventDefault();
        setter(Math.min(maxBound, cur + STEP));
        break;
      case "ArrowLeft":
      case "ArrowDown":
        e.preventDefault();
        setter(Math.max(minBound, cur - STEP));
        break;
      case "PageUp":
        e.preventDefault();
        setter(Math.min(maxBound, cur + PAGE_STEP));
        break;
      case "PageDown":
        e.preventDefault();
        setter(Math.max(minBound, cur - PAGE_STEP));
        break;
      case "Home":
        e.preventDefault();
        setter(minBound);
        break;
      case "End":
        e.preventDefault();
        setter(maxBound);
        break;
      default:
        break;
    }
  };

  const handlePanDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggableTrack) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const rect = controlRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    panRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startLow: low,
      startHigh: high,
      width: rect.width,
    };
    setIsPanning(true);
  };

  const handlePanMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = panRef.current;
    if (!p.active || p.pointerId !== e.pointerId) return;
    const span = p.startHigh - p.startLow;
    const dxRatio = (e.clientX - p.startX) / p.width;
    const rawDelta = dxRatio * (DOMAIN_MAX - DOMAIN_MIN);
    const snappedDelta = Math.round(rawDelta / STEP) * STEP;
    const nextLow = clamp(p.startLow + snappedDelta, DOMAIN_MIN, DOMAIN_MAX - span);
    setRange({ low: nextLow, high: nextLow + span });
  };

  const handlePanEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = panRef.current;
    if (!p.active || p.pointerId !== e.pointerId) return;
    p.active = false;
    setIsPanning(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const domainSpan = DOMAIN_MAX - DOMAIN_MIN;
  const lowPct = ((low - DOMAIN_MIN) / domainSpan) * 100;
  const highPct = ((high - DOMAIN_MIN) / domainSpan) * 100;
  const centerDistPx = ((highPct - lowPct) / 100) * controlWidth;
  const isOverlap = centerDistPx <= thumbSize + 6;
  const canPanMid = draggableTrack && centerDistPx >= thumbSize + 24;

  // 双端对称防死锁: 贴近右极限优先低柄、贴近左极限优先高柄,永不改 DOM/Tab 顺序
  const edgeThreshold = Math.max(minGap, 80);
  const nearLowEnd = high <= DOMAIN_MIN + edgeThreshold;
  const nearHighEnd = low >= DOMAIN_MAX - edgeThreshold;
  const lowZ = nearLowEnd ? 4 : nearHighEnd ? 5 : topThumb === "low" ? 5 : 4;
  const highZ = lowZ === 5 ? 4 : 5;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="mtr-stage">
        <div className="mtr-head">
          <p className="mtr-title">{t("酒店每晚价格 Hotel Price Range", "Hotel Price Range")}</p>
          <output className="mtr-badge" aria-live="polite">
            ¥{low} – ¥{high}
          </output>
        </div>

        <div className="mtr-card">
          <div className="mtr-control" ref={controlRef} role="group" aria-label={t("酒店价格区间 Hotel price range", "Hotel price range")}>
            <div className="mtr-rail" aria-hidden="true" />
            <div
              className="mtr-fill"
              style={{ left: `${lowPct}%`, width: `${Math.max(0, highPct - lowPct)}%` }}
              aria-hidden="true"
            />

            {canPanMid && (
              <div
                className={`mtr-pan-hit${isPanning ? " is-panning" : ""}`}
                style={{
                  left: `calc(${lowPct}% + ${thumbSize * 0.65}px)`,
                  width: `calc(${highPct - lowPct}% - ${thumbSize * 1.3}px)`,
                }}
                aria-hidden="true"
                onPointerDown={handlePanDown}
                onPointerMove={handlePanMove}
                onPointerUp={handlePanEnd}
                onPointerCancel={handlePanEnd}
              />
            )}

            {/* 原生 range #1: 永远在 Tab 序首位; 置于视觉拇指之前供 :focus-visible ~ / :active ~ 驱动反馈 */}
            <input
              type="range"
              className="mtr-input mtr-input-low"
              style={{ zIndex: lowZ }}
              min={DOMAIN_MIN}
              max={DOMAIN_MAX}
              step={STEP}
              value={low}
              aria-label={t("最低价 Minimum price", "Minimum price")}
              aria-valuemin={DOMAIN_MIN}
              aria-valuemax={high - minGap}
              aria-valuenow={low}
              aria-valuetext={t(
                `最低价 ¥${low}(可用上限 ¥${high - minGap}) / Min ¥${low} (max allowed ¥${high - minGap})`,
                `Min ¥${low} (max allowed ¥${high - minGap})`,
              )}
              onChange={(e) => setLowSafe(Number(e.target.value))}
              onKeyDown={handleThumbKeyDown("low")}
              onFocus={() => setTopThumb("low")}
            />

            {/* 原生 range #2: 永远在 Tab 序次位 */}
            <input
              type="range"
              className="mtr-input mtr-input-high"
              style={{ zIndex: highZ }}
              min={DOMAIN_MIN}
              max={DOMAIN_MAX}
              step={STEP}
              value={high}
              aria-label={t("最高价 Maximum price", "Maximum price")}
              aria-valuemin={low + minGap}
              aria-valuemax={DOMAIN_MAX}
              aria-valuenow={high}
              aria-valuetext={t(
                `最高价 ¥${high}(可用下限 ¥${low + minGap}) / Max ¥${high} (min allowed ¥${low + minGap})`,
                `Max ¥${high} (min allowed ¥${low + minGap})`,
              )}
              onChange={(e) => setHighSafe(Number(e.target.value))}
              onKeyDown={handleThumbKeyDown("high")}
              onFocus={() => setTopThumb("high")}
            />

            {/* 视觉拇指与标签(纯装饰,指针与焦点由上方两枚原生 range 承载) */}
            <div
              className="mtr-thumb mtr-thumb-low"
              style={{ left: `${lowPct}%`, zIndex: lowZ === 5 ? 4 : 3 }}
              data-panning={isPanning ? "true" : "false"}
              data-overlap={isOverlap ? "true" : "false"}
              aria-hidden="true"
            >
              <span className="mtr-thumb-tag">¥{low}</span>
            </div>
            <div
              className="mtr-thumb mtr-thumb-high"
              style={{ left: `${highPct}%`, zIndex: highZ === 5 ? 4 : 3 }}
              data-panning={isPanning ? "true" : "false"}
              data-overlap={isOverlap ? "true" : "false"}
              aria-hidden="true"
            >
              <span className="mtr-thumb-tag">¥{high}</span>
            </div>
          </div>

          <div className="mtr-axis" aria-hidden="true">
            <span>¥100</span>
            <span>{t("跨度 Span: ¥", "Span: ¥")}{high - low} · minGap: ¥{minGap}</span>
            <span>¥1000</span>
          </div>
        </div>

        <div className="mtr-aria-panel" aria-hidden="true">
          <div className="mtr-aria-box">
            <strong>Tab #1 · Low Handle</strong>
            valuemin={DOMAIN_MIN} · valuemax={high - minGap} · now={low}
          </div>
          <div className="mtr-aria-box">
            <strong>Tab #2 · High Handle</strong>
            valuemin={low + minGap} · valuemax={DOMAIN_MAX} · now={high}
          </div>
        </div>
      </div>

      <style>{css}</style>
      <p className="mtr-hint">
        {t("拖双柄 / 拖中段平移 · Tab 恒序(低→高) · ←→↑↓ ±10 · PgUp/Dn ±50 · Home/End", "Drag thumbs / drag the middle to pan · fixed Tab order (low→high) · ←→↑↓ ±10 · PgUp/Dn ±50 · Home/End")}
      </p>
    </DemoStage>
  );
}
