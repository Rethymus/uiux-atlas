import { useCallback, useEffect, useRef, useState } from "react";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const css = `
.ad-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: min(380px, calc(100% - 32px));
  user-select: none;
}
.ad-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px 26px 18px;
  background: var(--surface, #161b23);
  border: 1px solid var(--border-strong, #3a434f);
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}
.ad-dial {
  position: relative;
  display: grid;
  place-items: center;
  min-width: calc((var(--ad-radius, 84px) + 28px) * 2);
  min-height: calc((var(--ad-radius, 84px) + 28px) * 2);
  border-radius: 50%;
  touch-action: none;
  cursor: grab;
}
.ad-dial:active {
  cursor: grabbing;
}
.ad-dial:focus-visible {
  outline: 3px solid var(--accent, #6db2ff);
  outline-offset: 4px;
}
.ad-svg {
  display: block;
  overflow: visible;
}
.ad-track {
  fill: none;
  stroke: var(--fill-3, rgba(233, 237, 243, 0.16));
  stroke-width: var(--ad-stroke-w, 10px);
  stroke-linecap: round;
}
.ad-fill {
  fill: none;
  stroke-width: var(--ad-stroke-w, 10px);
  stroke-linecap: round;
  transition: stroke 0.2s ease;
}
.ad-tick {
  fill: color-mix(in srgb, var(--text, #e9edf3) 38%, transparent);
  transition: fill 0.15s ease;
}
.ad-tick.is-passed {
  fill: color-mix(in srgb, var(--accent, #6db2ff) 78%, transparent);
}
.ad-tick.is-pulse {
  fill: var(--accent, #6db2ff);
}
.ad-handle-halo {
  fill: color-mix(in srgb, var(--accent, #6db2ff) 24%, transparent);
  transition: r 0.18s ease, opacity 0.18s ease;
}
.ad-handle {
  fill: var(--surface, #ffffff);
  stroke: #1677ff;
  stroke-width: 3px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}
.ad-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  pointer-events: none;
  text-align: center;
}
.ad-value {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--text, #e9edf3);
}
.ad-sub {
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-dim, #a7b1bd);
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.ad-swatch {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
  border: 1px solid var(--border-strong, #3a434f);
}
.ad-endpoints {
  width: 100%;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--text-faint, #8b96a3);
  padding: 0 8px;
}
.ad-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-dim, #a7b1bd);
}
.ad-chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-2, #1d232d);
  border: 1px solid var(--border, #2b323d);
  font-variant-numeric: tabular-nums;
}
.ad-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-faint, #8b96a3);
}
@media (prefers-reduced-motion: reduce) {
  .ad-fill,
  .ad-tick,
  .ad-handle-halo {
    transition: none;
  }
}
`;

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * 环形/弧形拨盘演示:SVG stroke-dasharray 进度弧 + atan2(dy,dx) 绕心拖拽 + 死区防跳变。
 * radius(--ad-radius) 与 strokeWidth(--ad-stroke-w) 为 CSS/JS 协同变量;
 * sweepAngle(270/360) / stepDeg(15/5/1) / wrapMode(clamp/loop) 为 JS 型参数。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [sweepAngle, setSweepAngle] = useState(() => Number(store.get("sweepAngle")));
  const [radius, setRadius] = useState(() => Number(store.get("radius")));
  const [stepDeg, setStepDeg] = useState(() => Number(store.get("stepDeg")));
  const [wrapMode, setWrapMode] = useState(() => String(store.get("wrapMode")));
  const [angle, setAngle] = useState(135);
  const [dragging, setDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const dialRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(angle);
  angleRef.current = angle;
  const activePointerIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(
    () =>
      store.subscribe(() => {
        setSweepAngle(Number(store.get("sweepAngle")));
        setRadius(Number(store.get("radius")));
        setStepDeg(Number(store.get("stepDeg")));
        setWrapMode(String(store.get("wrapMode")));
      }),
    [store],
  );

  const maxAngle = sweepAngle === 360 && wrapMode === "loop" ? 360 - stepDeg : sweepAngle;

  // 扫掠角或步进变更时对齐当前角度
  useEffect(() => {
    setAngle((prev) => {
      const snapped = Math.round(prev / stepDeg) * stepDeg;
      if (sweepAngle === 360 && wrapMode === "loop") return mod(snapped, 360);
      return clamp(snapped, 0, sweepAngle);
    });
  }, [sweepAngle, stepDeg, wrapMode]);

  const startDeg = sweepAngle === 270 ? 135 : -90;
  const isLoop = wrapMode === "loop";

  const commitAngle = useCallback(
    (rawVal: number) => {
      const snapped = Math.round(rawVal / stepDeg) * stepDeg;
      if (isLoop) {
        const span = sweepAngle === 360 ? 360 : sweepAngle + stepDeg;
        setAngle(mod(snapped, span));
      } else {
        setAngle(clamp(snapped, 0, sweepAngle));
      }
    },
    [isLoop, stepDeg, sweepAngle],
  );

  // 原生 non-passive wheel 监听: 阻止页面滚动并消除 React passive 警告
  useEffect(() => {
    const el = dialRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? stepDeg : -stepDeg;
      commitAngle(angleRef.current + delta);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [commitAngle, stepDeg]);

  const updateFromPointer = (clientX: number, clientY: number, isContinuousDrag: boolean) => {
    const el = dialRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    // 避开圆心 10px 奇异点
    if (dx * dx + dy * dy < 100) return;

    const pointerDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const rel = mod(pointerDeg - startDeg, 360);
    const cur = angleRef.current;

    if (sweepAngle === 270) {
      if (rel > 270) {
        // 落入底部 90° 开口死区: 保护两极不发生 270° ↔ 0° 突变
        if (!isLoop) {
          if (cur >= 180) {
            commitAngle(270);
          } else if (cur <= 90) {
            commitAngle(0);
          } else {
            commitAngle(rel >= 315 ? 0 : 270);
          }
        } else {
          commitAngle(rel >= 315 ? 0 : 270);
        }
        return;
      }
      // 持续拖拽跨死区进入对侧弧段时的跨隙防跳变守卫(如 270° 快速滑过死区进入 0°–60°)
      if (isContinuousDrag && !isLoop) {
        if (cur >= 240 && rel <= 60) {
          commitAngle(270);
          return;
        }
        if (cur <= 30 && rel >= 210) {
          commitAngle(0);
          return;
        }
      }
    }

    if (sweepAngle === 360 && !isLoop && isContinuousDrag) {
      // 360° 限位模式下防止跨越 12 点钟接缝反向跳变
      if (cur > 270 && rel < 90) {
        commitAngle(360);
        return;
      }
      if (cur < 90 && rel > 270) {
        commitAngle(0);
        return;
      }
    }

    commitAngle(rel);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromPointer(e.clientX, e.clientY, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    updateFromPointer(e.clientX, e.clientY, true);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const pageStep = stepDeg * 3;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        e.preventDefault();
        commitAngle(angleRef.current + stepDeg);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        e.preventDefault();
        commitAngle(angleRef.current - stepDeg);
        break;
      case "PageUp":
        e.preventDefault();
        commitAngle(angleRef.current + pageStep);
        break;
      case "PageDown":
        e.preventDefault();
        commitAngle(angleRef.current - pageStep);
        break;
      case "Home":
        e.preventDefault();
        setAngle(0);
        break;
      case "End":
        e.preventDefault();
        setAngle(maxAngle);
        break;
      default:
        break;
    }
  };

  const pad = 28;
  const size = (radius + pad) * 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const arcLen = circumference * (sweepAngle / 360);
  const ratio = sweepAngle > 0 ? clamp(angle / sweepAngle, 0, 1) : 0;
  const activeLen = arcLen * ratio;

  const handleDeg = startDeg + angle;
  const handleX = cx + radius * Math.cos(degToRad(handleDeg));
  const handleY = cy + radius * Math.sin(degToRad(handleDeg));

  // 环上 M3 2px 刻度点(按 15° 视觉主刻度排列, 避免 1° 档出现 360 个重叠圆点)
  const tickInterval = 15;
  const tickCount = sweepAngle === 360 ? Math.floor(360 / tickInterval) : Math.floor(sweepAngle / tickInterval) + 1;
  const tickRadius = radius - 16;

  // 语义读数: 270° 对应恒温 16.0–30.0°C(Nest 先例); 360° 对应 0–359° 色相/旋转
  const tempC = (16 + ratio * 14).toFixed(1);
  const pct = Math.round(ratio * 100);
  const accentStroke = sweepAngle === 360 ? `hsl(${angle}, 78%, 48%)` : "#1677ff";
  const valueText =
    sweepAngle === 270
      ? `${tempC}°C · ${angle}°(${pct}%) / Thermostat ${tempC}°C (${angle} deg)`
      : t(`${angle}° 旋转角 · 色相 H=${angle}° / Rotation ${angle} deg`, `${angle}° rotation · hue H=${angle}°`);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ad-stage">
        <div className="ad-card">
          <div
            ref={dialRef}
            className="ad-dial"
            style={{ width: `${size}px`, height: `${size}px` }}
            role="slider"
            tabIndex={0}
            aria-label={sweepAngle === 270 ? t("恒温弧形拨盘 Thermostat arc dial", "Thermostat arc dial") : t("环形角度拨盘 Circular angle dial", "Circular angle dial")}
            aria-valuemin={0}
            aria-valuemax={maxAngle}
            aria-valuenow={angle}
            aria-valuetext={valueText}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onKeyDown={handleKeyDown}
          >
            <svg className="ad-svg" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
              {/* 底轨弧 */}
              <circle
                className="ad-track"
                cx={cx}
                cy={cy}
                r={radius}
                strokeDasharray={`${arcLen.toFixed(2)} ${circumference.toFixed(2)}`}
                transform={`rotate(${startDeg} ${cx} ${cy})`}
              />

              {/* 激活进度弧 */}
              <circle
                className="ad-fill"
                cx={cx}
                cy={cy}
                r={radius}
                stroke={accentStroke}
                strokeDasharray={`${Math.max(0.5, activeLen).toFixed(2)} ${circumference.toFixed(2)}`}
                transform={`rotate(${startDeg} ${cx} ${cy})`}
              />

              {/* M3 规格 2px(r=1) @ 0.38 刻度点 */}
              {Array.from({ length: tickCount }, (_, i) => {
                const tickDeg = i * tickInterval;
                const rad = degToRad(startDeg + tickDeg);
                const tx = cx + tickRadius * Math.cos(rad);
                const ty = cy + tickRadius * Math.sin(rad);
                const isPulse = Math.abs(tickDeg - angle) < 0.5;
                const isPassed = tickDeg <= angle;
                return (
                  <circle
                    key={tickDeg}
                    className={`ad-tick${isPulse ? " is-pulse" : isPassed ? " is-passed" : ""}`}
                    cx={tx}
                    cy={ty}
                    r={!reducedMotion && isPulse ? 2 : 1}
                  />
                );
              })}

              {/* 44px 不可见触控捕获圈 + 20px M3 视觉手柄(r=8.5 + stroke-width 3px = 外径 20px) */}
              <circle cx={handleX} cy={handleY} r={22} fill="transparent" />
              <circle
                className="ad-handle-halo"
                cx={handleX}
                cy={handleY}
                r={reducedMotion ? 14 : dragging ? 20 : 14}
                opacity={dragging ? 1 : 0.45}
              />
              <circle className="ad-handle" cx={handleX} cy={handleY} r={8.5} style={{ stroke: accentStroke }} />
            </svg>

            <div className="ad-center" aria-hidden="true">
              <strong className="ad-value">{sweepAngle === 270 ? `${tempC}°C` : `${angle}°`}</strong>
              <span className="ad-sub">
                {sweepAngle === 360 && <span className="ad-swatch" style={{ background: accentStroke }} />}
                {sweepAngle === 270 ? `${angle}° · ${pct}%` : t(`色相 Hue · ${isLoop ? "循环" : "限位"}`, `Hue · ${isLoop ? "loop" : "clamped"}`)}
              </span>
            </div>
          </div>

          {sweepAngle === 270 && (
            <div className="ad-endpoints" aria-hidden="true">
              <span>16.0°C (0°)</span>
              <span>30.0°C (270°)</span>
            </div>
          )}
        </div>

        <div className="ad-meta" aria-hidden="true">
          <span className="ad-chip">sweep {sweepAngle}°</span>
          <span className="ad-chip">r = {radius}px</span>
          <span className="ad-chip">step {stepDeg}°</span>
          <span className="ad-chip">{isLoop ? t("loop 取模", "loop (wraps)") : t("clamp 限位", "clamp (bounded)")}</span>
        </div>
      </div>

      <style>{css}</style>
      <p className="ad-hint">
        {t(`绕环拖拽 / 滚轮 · 键盘 ←→↑↓ ±${stepDeg}° · PgUp/Dn ±${stepDeg * 3}° · Home/End`, `Drag around the ring / scroll · keys ←→↑↓ ±${stepDeg}° · PgUp/Dn ±${stepDeg * 3}° · Home/End`)}
      </p>
    </DemoStage>
  );
}
