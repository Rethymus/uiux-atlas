import { useEffect, useRef, useState } from "react";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const MIN = 24;
const MAX = 96;

const css = `
.sz-stage {
  width: min(380px, calc(100% - 40px));
  padding: 20px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--border, rgba(15, 23, 42, 0.12));
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}
.sz-preview-box {
  height: 112px;
  width: 100%;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.04);
  border: 1px solid rgba(15, 23, 42, 0.08);
}
.sz-tile {
  width: 96px;
  height: 96px;
  border-radius: 18px;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.28);
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  will-change: transform;
}
.sz-readout {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 999px;
  background: #0f172a;
  color: #f8fafc;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  transform: scale(var(--sz-scale, 1));
  transform-origin: center bottom;
  transition: transform var(--sz-settle, 150ms) cubic-bezier(0.2, 0.8, 0.2, 1),
    box-shadow 120ms ease;
}
.sz-stage[data-dragging="true"] .sz-readout {
  transition: transform 60ms linear, box-shadow 120ms ease;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.22);
}
.sz-unit {
  font-size: 12px;
  font-weight: 500;
  opacity: 0.72;
}
.sz-track-hit {
  width: 100%;
  min-height: 32px;
  display: flex;
  align-items: center;
}
.sz-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 28px;
  background: transparent;
  cursor: pointer;
  margin: 0;
}
.sz-range::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 999px;
  background:
    linear-gradient(#2563eb 0 0) 0 / calc(var(--sz-pct, 0.44) * 100%) 100% no-repeat,
    rgba(15, 23, 42, 0.16);
}
.sz-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #2563eb;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.28);
  margin-top: -8px;
}
.sz-range::-moz-range-track {
  height: 4px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.16);
}
.sz-range::-moz-range-progress {
  height: 4px;
  border-radius: 999px;
  background: #2563eb;
}
.sz-range::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #2563eb;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.28);
}
.sz-range:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 4px;
  border-radius: 8px;
}
.sz-meta {
  width: 100%;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(15, 23, 42, 0.62);
  font-variant-numeric: tabular-nums;
}
.sz-curve-bar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.04);
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-sizing: border-box;
}
.sz-curve-svg {
  flex: 0 0 auto;
  display: block;
}
.sz-curve-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 11.5px;
  line-height: 1.35;
  color: rgba(15, 23, 42, 0.78);
  font-variant-numeric: tabular-nums;
}
.sz-curve-info strong {
  color: #0f172a;
  font-weight: 600;
}
.sz-curve-sub {
  color: rgba(15, 23, 42, 0.66); /* 浅底 4.0 → 5.9:1(V25) */
}
.sz-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-faint, rgba(148, 163, 184, 0.85));
}
@media (prefers-reduced-motion: reduce) {
  .sz-readout {
    transform: none !important;
    transition: none !important;
  }
  .sz-stage[data-dragging="true"] .sz-readout,
  .sz-stage[data-focused="true"] .sz-readout {
    outline: 2px solid #2563eb;
    outline-offset: 2px;
  }
}
`;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [gain, setGain] = useState(() => store.get("gain") as number);
  const [maxScale, setMaxScale] = useState(() => store.get("maxScale") as number);
  const [settleMs, setSettleMs] = useState(() => store.get("settleMs") as number);
  const [mode, setMode] = useState(() => store.get("mode") as string);
  const [value, setValue] = useState(56);
  const [scale, setScale] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const draggingRef = useRef(false);
  const lastRef = useRef<{ val: number; time: number }>({ val: 56, time: 0 });
  const decayTimer = useRef<number | null>(null);

  useEffect(
    () =>
      store.subscribe(() => {
        setGain(store.get("gain") as number);
        setMaxScale(store.get("maxScale") as number);
        setSettleMs(store.get("settleMs") as number);
        setMode(store.get("mode") as string);
      }),
    [store],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setScale(1);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      if (decayTimer.current !== null) window.clearTimeout(decayTimer.current);
    };
  }, []);

  const pct = (value - MIN) / (MAX - MIN);
  const pctInt = Math.round(pct * 100);

  // 速度→放大响应折线几何(横轴 v ∈ [0, 5] 步/50ms, 纵轴 scale ∈ [1.0, 2.0])
  const vMaxAxis = 5;
  const vCap = gain > 0 ? (maxScale - 1) / gain : vMaxAxis;
  const chartW = 104;
  const chartH = 30;
  const padX = 4;
  const padY = 4;
  const mapX = (v: number) => padX + (Math.min(v, vMaxAxis) / vMaxAxis) * (chartW - padX * 2);
  const mapY = (s: number) => chartH - padY - ((s - 1) / 1) * (chartH - padY * 2);
  const capY = mapY(maxScale);
  const curvePoints =
    mode === "constant"
      ? `${mapX(0).toFixed(1)},${mapY(1).toFixed(1)} ${mapX(0.18).toFixed(1)},${capY.toFixed(1)} ${mapX(vMaxAxis).toFixed(1)},${capY.toFixed(1)}`
      : vCap <= vMaxAxis
        ? `${mapX(0).toFixed(1)},${mapY(1).toFixed(1)} ${mapX(vCap).toFixed(1)},${capY.toFixed(1)} ${mapX(vMaxAxis).toFixed(1)},${capY.toFixed(1)}`
        : `${mapX(0).toFixed(1)},${mapY(1).toFixed(1)} ${mapX(vMaxAxis).toFixed(1)},${mapY(1 + vMaxAxis * gain).toFixed(1)}`;
  const capDotX = mode === "constant" ? mapX(0.18) : mapX(Math.min(vCap, vMaxAxis));
  const capDotY = mode === "constant" ? capY : mapY(Math.min(1 + vMaxAxis * gain, maxScale));

  const scheduleDecay = (force: boolean) => {
    if (decayTimer.current !== null) window.clearTimeout(decayTimer.current);
    decayTimer.current = window.setTimeout(() => {
      if (force || !draggingRef.current) setScale(1);
    }, 140);
  };

  const handleInput = (nextVal: number, fromKeyboard = false) => {
    const now = performance.now();
    const dt = Math.max(now - (lastRef.current.time || now - 16), 16);
    const dv = Math.abs(nextVal - lastRef.current.val);
    lastRef.current = { val: nextVal, time: now };
    setValue(nextVal);

    if (reducedMotion) {
      setScale(1);
      return;
    }

    if (mode === "constant") {
      setScale(maxScale);
      if (fromKeyboard || !draggingRef.current) scheduleDecay(true);
    } else {
      const velocity = dv / (dt / 50); // steps per 50ms
      const boost = Math.min(velocity * gain, maxScale - 1);
      setScale(Number((1 + boost).toFixed(3)));
      scheduleDecay(true);
    }
  };

  const handleRelease = () => {
    draggingRef.current = false;
    setDragging(false);
    setScale(1);
  };

  const handlePointerDown = () => {
    draggingRef.current = true;
    setDragging(true);
    lastRef.current = { val: value, time: performance.now() };
    if (!reducedMotion && mode === "constant") setScale(maxScale);
    window.addEventListener("pointerup", handleRelease, { once: true });
    window.addEventListener("pointercancel", handleRelease, { once: true });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "PageUp") {
      e.preventDefault();
      handleInput(Math.min(MAX, value + 10), true);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      handleInput(Math.max(MIN, value - 10), true);
    }
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        className="sz-stage"
        data-dragging={dragging ? "true" : "false"}
        data-focused={focused ? "true" : "false"}
        style={{ "--sz-scale": String(reducedMotion ? 1 : scale), "--sz-pct": String(pct) } as React.CSSProperties}
      >
        <div className="sz-preview-box" aria-hidden="true">
          <div className="sz-tile" style={{ transform: `scale(${(value / MAX).toFixed(3)})` }}>
            {value}
          </div>
        </div>
        <output className="sz-readout" htmlFor={`sz-range-${entryId}`}>
          <span>{value}</span>
          <span className="sz-unit">px</span>
        </output>
        <div className="sz-track-hit">
          <input
            id={`sz-range-${entryId}`}
            className="sz-range"
            type="range"
            min={MIN}
            max={MAX}
            step={1}
            value={value}
            aria-label={t("图标尺寸 Icon size", "Icon size")}
            aria-valuetext={t(`图标尺寸 ${value} 像素，占 ${pctInt}% / Icon size ${value} px, ${pctInt}%`, `Icon size ${value} px, ${pctInt}%`)}
            onPointerDown={handlePointerDown}
            onPointerUp={handleRelease}
            onPointerCancel={handleRelease}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              handleRelease();
            }}
            onKeyDown={handleKeyDown}
            onChange={(e) => handleInput(Number(e.target.value), !draggingRef.current)}
          />
        </div>
        <div className="sz-meta">
          <span>24 px</span>
          <span>
            scale {(reducedMotion ? 1 : scale).toFixed(2)}×{reducedMotion ? " (RM)" : ""}
          </span>
          <span>96 px</span>
        </div>
        <div className="sz-curve-bar" aria-hidden="true">
          <svg
            className="sz-curve-svg"
            width={chartW}
            height={chartH}
            viewBox={`0 0 ${chartW} ${chartH}`}
          >
            <line
              x1={padX}
              y1={chartH - padY}
              x2={chartW - padX}
              y2={chartH - padY}
              stroke="rgba(15, 23, 42, 0.2)"
              strokeWidth="1"
            />
            <line
              x1={padX}
              y1={capY}
              x2={chartW - padX}
              y2={capY}
              stroke="rgba(37, 99, 235, 0.32)"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={curvePoints}
            />
            <circle cx={capDotX} cy={capDotY} r="2.5" fill="#2563eb" />
          </svg>
          <div className="sz-curve-info">
            <span>
              <strong>k = {gain.toFixed(2)}</strong> · cap {maxScale.toFixed(1)}× · {settleMs}ms
            </span>
            <span className="sz-curve-sub">
              {mode === "velocity"
                ? t(`速度模式 · v ≥ ${vCap.toFixed(1)} 步/50ms 触顶`, `Velocity · caps at v ≥ ${vCap.toFixed(1)} steps/50ms`)
                : t(`恒定模式 · 拖拽保持 ${maxScale.toFixed(1)}×`, `Constant · drag holds ${maxScale.toFixed(1)}×`)}
            </span>
          </div>
        </div>
      </div>
      <style>{css}</style>
      <p className="sz-hint">{t("键盘 Keyboard: ←/→ 步进 · PageUp/Down ±10 · Home/End 端点", "Keyboard: ←/→ step · PageUp/Down ±10 · Home/End endpoints")}</p>
    </DemoStage>
  );
}
