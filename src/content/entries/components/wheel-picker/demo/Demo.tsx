import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const PITCH_DEG = 20;
const DECAY_TAU_MS = 325;

const css = `
.wp-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: min(340px, calc(100% - 32px));
  user-select: none;
}
.wp-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.wp-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--text, #e9edf3);
}
.wp-readout {
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: light-dark(var(--accent-strong), var(--accent));
  background: var(--accent-dim, rgba(109, 178, 255, 0.14));
  border: 1px solid color-mix(in srgb, var(--accent, #6db2ff) 28%, transparent);
  padding: 2px 10px;
  border-radius: 999px;
}
.wp-frame {
  position: relative;
  width: 224px;
  border-radius: 14px;
  background: var(--surface, #161b23);
  border: 1px solid var(--border-strong, #3a434f);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
  overflow: visible;
}
.wp-viewport {
  position: relative;
  width: 100%;
  perspective: 900px;
  touch-action: none;
  cursor: grab;
  overflow: hidden;
  border-radius: 13px;
}
.wp-viewport:active {
  cursor: grabbing;
}
.wp-viewport:focus-visible {
  outline: 2px solid var(--accent, #6db2ff);
  outline-offset: 3px;
}
.wp-highlight {
  position: absolute;
  left: 10px;
  right: 10px;
  top: 50%;
  height: var(--wp-item-h, 40px);
  transform: translateY(-50%);
  border-top: 1px solid color-mix(in srgb, var(--accent, #6db2ff) 45%, transparent);
  border-bottom: 1px solid color-mix(in srgb, var(--accent, #6db2ff) 45%, transparent);
  background: var(--accent-dim, rgba(109, 178, 255, 0.14));
  border-radius: 8px;
  pointer-events: none;
  z-index: 1;
}
.wp-drum {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  z-index: 2;
}
.wp-item {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: var(--wp-item-h, 40px);
  margin-top: calc(var(--wp-item-h, 40px) * -0.5);
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-dim, #a7b1bd);
  cursor: pointer;
  backface-visibility: hidden;
  padding: 0;
}
.wp-item.is-active {
  font-weight: 700;
  color: var(--text, #e9edf3);
}
.wp-item-sub {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-faint, #8b96a3);
}
.wp-item.is-active .wp-item-sub {
  color: var(--accent, #6db2ff);
}
.wp-mask {
  position: absolute;
  left: 0;
  right: 0;
  pointer-events: none;
  z-index: 3;
}
.wp-mask-top {
  top: 0;
  background: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--surface, #161b23) calc(var(--wp-mask-opacity, 0.8) * 100%), transparent) 12%,
    transparent 100%
  );
}
.wp-mask-bottom {
  bottom: 0;
  background: linear-gradient(
    to top,
    color-mix(in srgb, var(--surface, #161b23) calc(var(--wp-mask-opacity, 0.8) * 100%), transparent) 12%,
    transparent 100%
  );
}
.wp-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-dim, #a7b1bd);
}
.wp-chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-2, #1d232d);
  border: 1px solid var(--border, #2b323d);
  font-variant-numeric: tabular-nums;
}
.wp-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-faint, #8b96a3);
}
@media (prefers-reduced-motion: reduce) {
  .wp-viewport {
    perspective: none;
  }
  .wp-drum {
    transform-style: flat;
  }
}
`;

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

/**
 * 拾取轮演示:3D 圆柱排布 + 指数惯性吸附 + 无限循环开关 + APG Slider 键盘契约。
 * itemHeight(--wp-item-h) 与 maskOpacity(--wp-mask-opacity) 走 CSS 变量并联动半径 R;
 * visibleRows / minuteStep / loop 为 JS 型参数。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [itemHeight, setItemHeight] = useState(() => Number(store.get("itemHeight")));
  const [visibleRows, setVisibleRows] = useState(() => Number(store.get("visibleRows")));
  const [minuteStep, setMinuteStep] = useState(() => Number(store.get("minuteStep")));
  const [loop, setLoop] = useState(() => String(store.get("loop")) === "on");
  const reducedMotion = useReducedMotion();

  const options = useMemo(() => {
    const out: number[] = [];
    for (let m = 0; m < 60; m += minuteStep) out.push(m);
    return out;
  }, [minuteStep]);

  const count = options.length;
  // 连续浮点索引 pos: 整数即精准停在某档
  const [pos, setPos] = useState(() => (options.length > 1 ? 1 : 0));
  const posRef = useRef(pos);
  posRef.current = pos;

  const viewportRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startY: number;
    lastY: number;
    lastTime: number;
    velocity: number; // items / ms
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  const stopAnim = useCallback(() => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  }, []);

  useEffect(
    () =>
      store.subscribe(() => {
        setItemHeight(Number(store.get("itemHeight")));
        setVisibleRows(Number(store.get("visibleRows")));
        setMinuteStep(Number(store.get("minuteStep")));
        setLoop(String(store.get("loop")) === "on");
      }),
    [store],
  );

  // 步进粒度或循环模式改变时归一当前位置
  useEffect(() => {
    stopAnim();
    setPos((prev) => {
      const snapped = Math.round(prev);
      return loop ? mod(snapped, count) : clamp(snapped, 0, count - 1);
    });
  }, [count, loop, stopAnim]);

  useEffect(() => stopAnim, [stopAnim]);

  const animateTo = useCallback(
    (targetPos: number, durationMs = 220) => {
      stopAnim();
      const finalTarget = loop ? targetPos : clamp(targetPos, 0, count - 1);
      if (reducedMotion || durationMs <= 0) {
        setPos(loop ? mod(Math.round(finalTarget), count) : clamp(Math.round(finalTarget), 0, count - 1));
        return;
      }
      const startPos = posRef.current;
      const delta = finalTarget - startPos;
      if (Math.abs(delta) < 0.001) {
        setPos(loop ? mod(Math.round(finalTarget), count) : clamp(Math.round(finalTarget), 0, count - 1));
        return;
      }
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / durationMs);
        const eased = 1 - Math.pow(1 - p, 3);
        const next = startPos + delta * eased;
        setPos(next);
        if (p < 1) {
          animRef.current = requestAnimationFrame(tick);
        } else {
          animRef.current = null;
          setPos(loop ? mod(Math.round(finalTarget), count) : clamp(Math.round(finalTarget), 0, count - 1));
        }
      };
      animRef.current = requestAnimationFrame(tick);
    },
    [count, loop, reducedMotion, stopAnim],
  );

  const startInertia = useCallback(
    (initialVelocity: number) => {
      stopAnim();
      const current = posRef.current;
      if (reducedMotion || Math.abs(initialVelocity) < 0.0015) {
        animateTo(Math.round(current), reducedMotion ? 0 : 180);
        return;
      }
      // 指数衰减理想落点: y_target = y0 + v0 * tau
      const rawTarget = current + initialVelocity * DECAY_TAU_MS;
      const snappedTarget = loop ? Math.round(rawTarget) : clamp(Math.round(rawTarget), 0, count - 1);
      const amplitude = snappedTarget - current;
      if (Math.abs(amplitude) < 0.01) {
        setPos(loop ? mod(snappedTarget, count) : snappedTarget);
        return;
      }
      const t0 = performance.now();
      const tick = (now: number) => {
        const dt = now - t0;
        const decay = Math.exp(-dt / DECAY_TAU_MS);
        const next = snappedTarget - amplitude * decay;
        if (Math.abs(snappedTarget - next) < 0.008 || dt > DECAY_TAU_MS * 4.5) {
          animRef.current = null;
          setPos(loop ? mod(snappedTarget, count) : snappedTarget);
          return;
        }
        setPos(next);
        animRef.current = requestAnimationFrame(tick);
      };
      animRef.current = requestAnimationFrame(tick);
    },
    [animateTo, count, loop, reducedMotion, stopAnim],
  );

  const stepBy = useCallback(
    (delta: number) => {
      const base = Math.round(posRef.current);
      const next = loop ? base + delta : clamp(base + delta, 0, count - 1);
      animateTo(next, reducedMotion ? 0 : 170);
    },
    [animateTo, count, loop, reducedMotion],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    stopAnim();
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const now = performance.now();
    const dy = e.clientY - d.lastY;
    if (Math.abs(e.clientY - d.startY) > 4) d.moved = true;
    const dt = Math.max(1, now - d.lastTime);
    const deltaItems = -dy / itemHeight;
    let nextPos = posRef.current + deltaItems;
    if (!loop) {
      // 端点柔和橡胶阻力
      if (nextPos < 0) nextPos = nextPos * 0.35;
      if (nextPos > count - 1) nextPos = count - 1 + (nextPos - (count - 1)) * 0.35;
    }
    const instVel = deltaItems / dt;
    d.velocity = d.velocity * 0.55 + instVel * 0.45;
    d.lastY = e.clientY;
    d.lastTime = now;
    setPos(nextPos);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    d.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!d.moved) {
      const rect = e.currentTarget.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      const offsetSlots = Math.round((e.clientY - centerY) / itemHeight);
      if (offsetSlots !== 0) {
        animateTo(Math.round(posRef.current) + offsetSlots, reducedMotion ? 0 : 190);
      } else if (Math.abs(posRef.current - Math.round(posRef.current)) > 0.001) {
        // 惯性滑行中途点击中心槽时补齐整数档对齐,避免停在小数位悬浮
        animateTo(Math.round(posRef.current), reducedMotion ? 0 : 140);
      }
      return;
    }
    startInertia(d.velocity);
  };

  // 原生 non-passive wheel 监听: 避免 React 合成 passive 警告并真正阻止页面滚动
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dir = e.deltaY > 0 ? 1 : -1;
      stepBy(dir);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [stepBy]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case "ArrowUp":
      case "ArrowRight":
        e.preventDefault();
        stepBy(1);
        break;
      case "ArrowDown":
      case "ArrowLeft":
        e.preventDefault();
        stepBy(-1);
        break;
      case "PageUp":
        e.preventDefault();
        stepBy(3);
        break;
      case "PageDown":
        e.preventDefault();
        stepBy(-3);
        break;
      case "Home":
        e.preventDefault();
        animateTo(0, reducedMotion ? 0 : 180);
        break;
      case "End":
        e.preventDefault();
        animateTo(count - 1, reducedMotion ? 0 : 180);
        break;
      default:
        break;
    }
  };

  const activeIdx = loop ? mod(Math.round(pos), count) : clamp(Math.round(pos), 0, count - 1);
  const activeMinute = options[activeIdx] ?? 0;
  const formattedMinute = String(activeMinute).padStart(2, "0");
  const radiusPx = itemHeight / (2 * Math.tan(((PITCH_DEG / 2) * Math.PI) / 180));
  const halfSlots = Math.floor(visibleRows / 2) + 1;
  const baseIndex = Math.round(pos);
  const viewportHeight = itemHeight * visibleRows;
  const maskHeight = Math.max(itemHeight * 0.75, (viewportHeight - itemHeight) / 2);

  const visibleSlots: { virtualIdx: number; optionIdx: number; offset: number }[] = [];
  for (let delta = -halfSlots; delta <= halfSlots; delta += 1) {
    const virtualIdx = baseIndex + delta;
    if (!loop && (virtualIdx < 0 || virtualIdx >= count)) continue;
    const optionIdx = loop ? mod(virtualIdx, count) : virtualIdx;
    visibleSlots.push({ virtualIdx, optionIdx, offset: virtualIdx - pos });
  }

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="wp-stage">
        <div className="wp-header">
          <p className="wp-title">{t("提醒分钟 Minute Wheel", "Minute Wheel")}</p>
          <output className="wp-readout" aria-live="polite">
            00:{formattedMinute}
          </output>
        </div>

        <div className="wp-frame">
          <div
            ref={viewportRef}
            className="wp-viewport"
            style={{ height: `${viewportHeight}px` }}
            role="slider"
            tabIndex={0}
            aria-label={t("分钟拾取轮 Minute wheel picker", "Minute wheel picker")}
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={count - 1}
            aria-valuenow={activeIdx}
            aria-valuetext={t(
              `${formattedMinute} 分 · 第 ${activeIdx + 1}/${count} 档 (${formattedMinute} min, stop ${activeIdx + 1} of ${count})`,
              `${formattedMinute} min · stop ${activeIdx + 1} of ${count}`,
            )}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onKeyDown={handleKeyDown}
          >
            <div className="wp-highlight" aria-hidden="true" />
            <div className="wp-drum" aria-hidden="true">
              {visibleSlots.map(({ virtualIdx, optionIdx, offset }) => {
                const angle = -offset * PITCH_DEG;
                const isActive = Math.abs(offset) < 0.5;
                const opacity = clamp(1 - Math.abs(offset) / (halfSlots + 0.4), 0.12, 1);
                const transform = reducedMotion
                  ? `translateY(${offset * itemHeight}px)`
                  : `rotateX(${angle.toFixed(2)}deg) translateZ(${radiusPx.toFixed(2)}px)`;
                const minuteVal = String(options[optionIdx] ?? 0).padStart(2, "0");

                return (
                  <div
                    key={virtualIdx}
                    className={`wp-item${isActive ? " is-active" : ""}`}
                    style={{ transform, opacity }}
                  >
                    <span>{minuteVal}</span>
                    <span className="wp-item-sub">{t("分 min", "min")}</span>
                  </div>
                );
              })}
            </div>
            <div className="wp-mask wp-mask-top" style={{ height: `${maskHeight}px` }} aria-hidden="true" />
            <div className="wp-mask wp-mask-bottom" style={{ height: `${maskHeight}px` }} aria-hidden="true" />
          </div>
        </div>

        <div className="wp-meta">
          <span className="wp-chip">R = {radiusPx.toFixed(1)}px</span>
          <span className="wp-chip">{t(`${count} 档 · ${minuteStep}m`, `${count} stops · ${minuteStep}m`)}</span>
          <span className="wp-chip">{loop ? t("循环 Loop", "Loop") : t("限位 Clamp", "Clamp")}</span>
          {reducedMotion && <span className="wp-chip">{t("RM 平面降级", "RM flattened")}</span>}
        </div>
      </div>

      <style>{css}</style>
      <p className="wp-hint">
        {t("拖拽甩动 / 滚轮 / 点击邻项 · 键盘 ↑↓←→ 步进 · PgUp/Dn ±3 · Home/End", "Drag to fling / wheel / click a neighbour · arrow keys step · PgUp/Dn ±3 · Home/End")}
      </p>
    </DemoStage>
  );
}
