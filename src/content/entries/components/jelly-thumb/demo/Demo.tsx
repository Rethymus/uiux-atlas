import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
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
.jt-card {
  width: min(440px, calc(100% - 32px));
  padding: 20px 22px 18px;
  border-radius: 14px;
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg, #ffffff);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 12px;
  --jt-thumb-w: 26px;
}
.jt-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.jt-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text, #16181d);
}
.jt-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.jt-readout {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 14px;
  font-weight: 600;
  color: var(--accent, #1a69d2);
  font-variant-numeric: tabular-nums;
}
.jt-flick-btn {
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg-elev, #f6f7fb);
  color: var(--text, #16181d);
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  min-height: 28px;
}
.jt-flick-btn:hover {
  border-color: #1677ff;
  color: var(--accent, #1a69d2);
}
.jt-flick-btn:focus-visible {
  outline: 2px solid #1677ff;
  outline-offset: 2px;
}

/* 彩色纹理底带: 让 glass 激活态的 backdrop-filter 模糊近似清晰可见 */
.jt-backdrop {
  position: relative;
  padding: 12px 14px;
  border-radius: 12px;
  background:
    repeating-linear-gradient(
      115deg,
      rgba(22, 119, 255, 0.14) 0 14px,
      rgba(139, 92, 246, 0.14) 14px 28px,
      rgba(14, 165, 233, 0.12) 28px 42px
    ),
    var(--bg-elev, #f3f5fa);
  border: 1px solid color-mix(in srgb, var(--border, #d9d9d9) 80%, transparent);
}
.jt-shell {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  border-radius: 10px;
}

.jt-track {
  position: relative;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
  overflow: hidden;
  pointer-events: none;
}
.jt-fill {
  width: calc(var(--jt-thumb-w) / 2 + (100% - var(--jt-thumb-w)) * var(--val, 0.56));
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #1677ff, #38bdf8);
}

/* 目标形变包络虚线轮廓: 静止与减动效下也能直观预览 maxStretch 的面积守恒边界 */
.jt-envelope {
  position: absolute;
  top: 50%;
  left: calc(var(--jt-thumb-w) / 2 + (100% - var(--jt-thumb-w)) * var(--val, 0.56));
  width: calc(var(--jt-thumb-w) * (1 + var(--jt-stretch-max, 0.15)));
  height: calc(var(--jt-thumb-w) / (1 + var(--jt-stretch-max, 0.15)));
  border-radius: 999px;
  border: 1.5px dashed color-mix(in srgb, var(--accent, #1677ff) 55%, transparent);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

/* 视觉形变层: GPU transform-only scale(sx, sy), pointer-events: none */
.jt-thumb {
  position: absolute;
  top: 50%;
  left: calc(var(--jt-thumb-w) / 2 + (100% - var(--jt-thumb-w)) * var(--val, 0.56));
  width: var(--jt-thumb-w);
  height: var(--jt-thumb-w);
  border-radius: 999px;
  pointer-events: none;
  transform: translate(-50%, -50%) scale(var(--sx, 1), var(--sy, 1));
  will-change: transform;
  background: #ffffff;
  border: 2px solid #1677ff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}
.jt-shell[data-surface="solid"] .jt-thumb {
  background: #1677ff;
  border-color: #ffffff;
}
.jt-shell[data-surface="solid"][data-active="true"] .jt-thumb {
  background: #0958d9;
  box-shadow: 0 0 0 6px rgba(22, 119, 255, 0.2), 0 3px 10px rgba(0, 0, 0, 0.24);
}
/* Apple HIG Liquid Glass 激活语义的 Web 模糊+高光近似(非原生透镜折射) */
.jt-shell[data-surface="glass"][data-active="true"] .jt-thumb {
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(8px) saturate(1.8);
  -webkit-backdrop-filter: blur(8px) saturate(1.8);
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  box-shadow:
    inset 0 1px 2px rgba(255, 255, 255, 0.85),
    0 6px 18px rgba(15, 23, 42, 0.24);
}

/* 原生 range 透明伪元素方案(不用 opacity: 0, 强制高对比模式与无 :has() 下原生焦点环照常可见)
   特异性 (.jt-shell input[type="range"].jt-range = 0,3,1) 压过 global.css:3400-3486 */
.jt-shell input[type="range"].jt-range {
  -webkit-appearance: none;
  appearance: none;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 44px;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: grab;
}
.jt-shell input[type="range"].jt-range:active {
  cursor: grabbing;
}
.jt-shell input[type="range"].jt-range:focus {
  outline: none;
}
.jt-shell input[type="range"].jt-range:focus-visible {
  outline: 2px solid #1677ff;
  outline-offset: 4px;
  border-radius: 10px;
}
.jt-shell input[type="range"].jt-range::-webkit-slider-runnable-track {
  height: 6px;
  background: transparent;
  border: 0;
}
.jt-shell input[type="range"].jt-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: var(--jt-thumb-w);
  height: var(--jt-thumb-w);
  margin-top: calc((var(--jt-thumb-w) - 6px) / -2);
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
  transition: none;
}
.jt-shell input[type="range"].jt-range:hover::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range:active::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range:focus-visible::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range::-moz-range-track {
  height: 6px;
  background: transparent;
  border: 0;
}
.jt-shell input[type="range"].jt-range::-moz-range-progress {
  height: 6px;
  background: transparent;
  border: 0;
}
.jt-shell input[type="range"].jt-range::-moz-range-thumb {
  width: var(--jt-thumb-w);
  height: var(--jt-thumb-w);
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
  transition: none;
}
.jt-shell input[type="range"].jt-range:hover::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range:active::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range:focus-visible::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}

.jt-metrics {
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
.jt-metrics code {
  font-family: inherit;
  color: var(--text, #16181d);
}
.jt-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-dim, #5e6678);
}

/* 禁用脚本环境真降级: 隐藏视觉替身层, 还原原生 range 控件 */
@media (scripting: none) {
  .jt-track,
  .jt-envelope,
  .jt-thumb {
    display: none;
  }
  .jt-shell input[type="range"].jt-range {
    -webkit-appearance: auto;
    appearance: auto;
    accent-color: #1677ff;
  }
  .jt-shell input[type="range"].jt-range::-webkit-slider-runnable-track {
    all: revert;
  }
  .jt-shell input[type="range"].jt-range::-webkit-slider-thumb {
    all: revert;
  }
  .jt-shell input[type="range"].jt-range::-moz-range-track {
    all: revert;
  }
  .jt-shell input[type="range"].jt-range::-moz-range-thumb {
    all: revert;
  }
}

/* prefers-reduced-motion: 特异性 (0,4,0) 严格匹配上方 [data-surface][data-active] 规则,
   确保 glass/solid 两档在 RM 下均可靠退回高对比纯色变色 */
@media (prefers-reduced-motion: reduce) {
  .jt-thumb {
    transition: none;
    transform: translate(-50%, -50%) scale(1, 1);
  }
  .jt-shell[data-surface][data-active="true"] .jt-thumb {
    background: #0958d9;
    border: 2px solid #ffffff;
    box-shadow: 0 0 0 4px rgba(22, 119, 255, 0.25);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
`;

const SUB_DT = 0.004; // 4ms 半隐式欧拉固定子步(与 motion/spring-integrator 对齐)

/**
 * 果冻拇指演示:原生 range 垫底(44px 命中区 + APG 键位 + aria-valuetext),
 * 上层装饰拇指按拖拽速度挤压拉伸并经半隐式欧拉弹簧(默认 Motion 100/10)回弹。
 * rAF 内零 React setState: 直接通过 ref 写 CSS 变量与 scale 读数节点。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [maxStretch, setMaxStretch] = useState(() => store.get("maxStretch") as number);
  const [stiffness, setStiffness] = useState(() => store.get("stiffness") as number);
  const [damping, setDamping] = useState(() => store.get("damping") as number);
  const [surface, setSurface] = useState(() => store.get("surface") as string);
  const [value, setValue] = useState(56);
  const [active, setActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const thumbRef = useRef<HTMLSpanElement>(null);
  const scaleCodeRef = useRef<HTMLElement>(null);
  const springRef = useRef({
    stretch: 0,
    velocity: 0,
    target: 0,
    rafId: 0,
    lastTime: 0,
    lastMoveTime: 0,
    lastVal: 56,
    dragging: false,
  });
  const paramsRef = useRef({ maxStretch, stiffness, damping, reducedMotion });
  paramsRef.current = { maxStretch, stiffness, damping, reducedMotion };

  useEffect(
    () =>
      store.subscribe(() => {
        setMaxStretch(store.get("maxStretch") as number);
        setStiffness(store.get("stiffness") as number);
        setDamping(store.get("damping") as number);
        setSurface(store.get("surface") as string);
      }),
    [store],
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 零 React setState: 直接更新视觉节点 transform 变量与读数 textContent, 并加双侧安全钳制
  const applyThumbScale = useCallback((stretch: number) => {
    const cap = paramsRef.current.maxStretch;
    const maxSx = 1 + cap * 1.25;
    const minSx = Math.max(0.75, 1 / maxSx);
    const sx = Math.min(maxSx, Math.max(minSx, 1 + stretch));
    const sy = 1 / sx;
    if (thumbRef.current) {
      thumbRef.current.style.setProperty("--sx", sx.toFixed(4));
      thumbRef.current.style.setProperty("--sy", sy.toFixed(4));
    }
    if (scaleCodeRef.current) {
      scaleCodeRef.current.textContent = `${sx.toFixed(2)}×${sy.toFixed(2)}`;
    }
  }, []);

  const startLoop = useCallback(() => {
    const sp = springRef.current;
    if (paramsRef.current.reducedMotion) {
      sp.stretch = 0;
      sp.velocity = 0;
      sp.target = 0;
      applyThumbScale(0);
      return;
    }
    if (sp.rafId) return;
    sp.lastTime = performance.now();

    const tick = (now: number) => {
      const { stiffness: k, damping: c, maxStretch: cap, reducedMotion: rm } = paramsRef.current;
      if (rm) {
        sp.rafId = 0;
        sp.stretch = 0;
        sp.velocity = 0;
        applyThumbScale(0);
        return;
      }

      // 拖拽中停顿超过 90ms 后目标自然回落到基础轻压(30% maxStretch)
      if (sp.dragging && now - sp.lastMoveTime > 90) {
        sp.target = cap * 0.3;
      }

      let remain = Math.min((now - sp.lastTime) / 1000, 0.032);
      sp.lastTime = now;

      while (remain > 0) {
        const dt = Math.min(remain, SUB_DT);
        const acc = -k * (sp.stretch - sp.target) - c * sp.velocity;
        sp.velocity += acc * dt;
        sp.stretch += sp.velocity * dt;
        remain -= dt;
      }

      // 限制内部状态不发散越界
      const bound = cap * 1.25;
      if (sp.stretch > bound) {
        sp.stretch = bound;
        if (sp.velocity > 0) sp.velocity = 0;
      } else if (sp.stretch < -bound) {
        sp.stretch = -bound;
        if (sp.velocity < 0) sp.velocity = 0;
      }

      applyThumbScale(sp.stretch);

      const settled =
        !sp.dragging &&
        Math.abs(sp.stretch - sp.target) < 0.0005 &&
        Math.abs(sp.velocity) < 0.0005;

      if (settled) {
        sp.stretch = sp.target;
        sp.velocity = 0;
        sp.rafId = 0;
        applyThumbScale(sp.target);
        return;
      }
      sp.rafId = requestAnimationFrame(tick);
    };

    sp.rafId = requestAnimationFrame(tick);
  }, [applyThumbScale]);

  useEffect(() => {
    const sp = springRef.current;
    if (reducedMotion && sp.rafId) {
      cancelAnimationFrame(sp.rafId);
      sp.rafId = 0;
      sp.stretch = 0;
      sp.velocity = 0;
      applyThumbScale(0);
    }
  }, [reducedMotion, applyThumbScale]);

  useEffect(() => {
    return () => {
      if (springRef.current.rafId) cancelAnimationFrame(springRef.current.rafId);
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const release = () => {
      setActive(false);
      springRef.current.dragging = false;
      springRef.current.target = 0;
      startLoop();
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [active, startLoop]);

  const exciteFromValue = (nextVal: number, isKeyboard = false) => {
    const sp = springRef.current;
    const now = performance.now();
    const dtMs = Math.max(now - sp.lastMoveTime, 8);
    const speed = Math.abs(nextVal - sp.lastVal) / dtMs;
    sp.lastVal = nextVal;
    sp.lastMoveTime = now;

    if (!paramsRef.current.reducedMotion) {
      const cap = paramsRef.current.maxStretch;
      if (isKeyboard) {
        // 键盘连发加速度上限夹断, 防止长按方向键导致速度无限叠加越出包络框
        const maxVel = Math.max(cap * 8, 1.0);
        sp.target = 0;
        sp.velocity = Math.min(maxVel, sp.velocity + cap * 4);
      } else {
        const base = sp.dragging ? cap * 0.32 : 0;
        sp.target = Math.min(cap, base + speed * 0.65);
      }
      startLoop();
    }
    setValue(nextVal);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "PageUp") {
      e.preventDefault();
      exciteFromValue(Math.min(100, value + 10), true);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      exciteFromValue(Math.max(0, value - 10), true);
    } else if (
      e.key === "ArrowLeft" ||
      e.key === "ArrowDown" ||
      e.key === "ArrowRight" ||
      e.key === "ArrowUp" ||
      e.key === "Home" ||
      e.key === "End"
    ) {
      springRef.current.dragging = false;
    }
  };

  // 从 maxStretch 峰值静释放回弹(velocity=0), 不在首拍冲破包络框上限
  const triggerFlick = () => {
    const next = value > 55 ? 24 : 82;
    const sp = springRef.current;
    sp.dragging = false;
    sp.lastVal = next;
    setValue(next);
    if (!paramsRef.current.reducedMotion) {
      sp.stretch = paramsRef.current.maxStretch;
      sp.velocity = 0;
      sp.target = 0;
      applyThumbScale(sp.stretch);
      startLoop();
    }
  };

  const zeta = damping / (2 * Math.sqrt(stiffness));
  const feelZh = zeta < 0.7 ? "欠阻尼回弹" : zeta < 0.98 ? "轻过冲" : "临界/过阻尼";
  const feelEn = zeta < 0.7 ? "Underdamped bounce" : zeta < 0.98 ? "Gentle overshoot" : "Critical / overdamped";
  const feel = t(feelZh, feelEn);
  const valueText = t(
    `回弹强度 ${value}%（${feel}，ζ=${zeta.toFixed(2)}） / Intensity ${value}% (${feelEn}, ζ=${zeta.toFixed(2)})`,
    `Intensity ${value}% (${feel}, ζ=${zeta.toFixed(2)})`,
  );
  const shellStyle = { "--val": value / 100 } as CSSProperties;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="jt-card">
        <div className="jt-head">
          <label className="jt-label" htmlFor="jt-demo-range">
            {t("果冻拇指 Jelly Thumb", "Jelly Thumb")}
          </label>
          <div className="jt-actions">
            <span className="jt-readout" aria-hidden="true">
              {value}%
            </span>
            <button type="button" className="jt-flick-btn" onClick={triggerFlick}>
              {t("快拖弹跳测试 Flick", "Flick")}
            </button>
          </div>
        </div>

        <div className="jt-backdrop">
          <div
            className="jt-shell"
            data-surface={surface}
            data-active={active ? "true" : "false"}
            style={shellStyle}
          >
            <div className="jt-track" aria-hidden="true">
              <div className="jt-fill" />
            </div>
            <span className="jt-envelope" aria-hidden="true" />
            <span ref={thumbRef} className="jt-thumb" aria-hidden="true" />
            <input
              id="jt-demo-range"
              className="jt-range"
              type="range"
              min={0}
              max={100}
              step={1}
              value={value}
              aria-valuetext={valueText}
              onPointerDown={() => {
                setActive(true);
                const sp = springRef.current;
                sp.dragging = true;
                sp.lastMoveTime = performance.now();
                if (!paramsRef.current.reducedMotion) {
                  sp.target = paramsRef.current.maxStretch * 0.32;
                  startLoop();
                }
              }}
              onChange={(e) => exciteFromValue(Number(e.target.value), !springRef.current.dragging)}
              onKeyDown={onKeyDown}
            />
          </div>
        </div>

        <div className="jt-metrics" aria-hidden="true">
          <span>
            ζ = <code>{zeta.toFixed(2)}</code> ({t(feelZh, feelEn)})
          </span>
          <span>
            cap: <code>{(1 + maxStretch).toFixed(2)}×{(1 / (1 + maxStretch)).toFixed(2)}</code>
          </span>
          <span>
            scale: <code ref={scaleCodeRef}>1.00×1.00</code>
          </span>
          <span>
            k/c: <code>{stiffness}/{damping}</code>
          </span>
          {reducedMotion && <span>{t("RM: 变色降级", "RM: color-only fallback")}</span>}
        </div>
      </div>
      <style>{css}</style>
      <p className="jt-hint">{t("快拖或点 Flick 观察弹簧回弹 · APG: ←/→ ±1 · PageUp/Down ±10 · Home/End 端点", "Drag fast or press Flick to see the spring settle · APG: ←/→ ±1 · PageUp/Down ±10 · Home/End ends")}</p>
    </DemoStage>
  );
}
