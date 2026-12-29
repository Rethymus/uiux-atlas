import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import { getAudioContextCtor } from "@/lib/platform-capabilities";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const css = `
.hc-stage {
  width: min(400px, calc(100% - 40px));
  padding: 20px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--border, rgba(15, 23, 42, 0.12));
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.hc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.hc-readout {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}
.hc-badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.hc-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  color: rgba(15, 23, 42, 0.72);
  font-variant-numeric: tabular-nums;
}
.hc-badge[data-active="true"] {
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
}
.hc-track-wrap {
  position: relative;
  min-height: 32px;
  display: flex;
  align-items: center;
}
.hc-rail {
  position: absolute;
  left: 0;
  right: 0;
  height: 4px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.16);
  pointer-events: none;
}
.hc-fill {
  position: absolute;
  left: 0;
  height: 4px;
  border-radius: 999px;
  background: #2563eb;
  pointer-events: none;
}
.hc-ticks {
  position: relative;
  margin-top: -6px;
  padding: 0 10px;
  height: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  pointer-events: none;
}
.hc-tick {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.25);
  transition: transform 100ms ease, background-color 100ms ease;
}
.hc-tick[data-passed="true"] {
  background: rgba(37, 99, 235, 0.48);
}
.hc-tick[data-current="true"] {
  background: #2563eb;
  transform: scale(1.6);
}
.hc-ticks-note {
  margin: -6px 0 0;
  font-size: 11px;
  color: rgba(15, 23, 42, 0.54);
}
.hc-thumb-vis {
  position: absolute;
  top: 50%;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #2563eb;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.28);
  transform: translate(-50%, -50%) scale(1);
  pointer-events: none;
}
@keyframes hc-pop {
  0% { transform: translate(-50%, -50%) scale(1); }
  45% { transform: translate(-50%, -50%) scale(var(--hc-pulse-scale, 1.08)); }
  100% { transform: translate(-50%, -50%) scale(1); }
}
.hc-thumb-vis.is-pulsing {
  animation: hc-pop 80ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.hc-range {
  -webkit-appearance: none;
  appearance: none;
  position: relative;
  z-index: 2;
  width: 100%;
  height: 32px;
  margin: 0;
  background: transparent;
  cursor: pointer;
}
.hc-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: transparent;
}
.hc-range::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 50%;
  background: transparent;
}
.hc-range:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 4px;
  border-radius: 8px;
}
.hc-log {
  margin: 0;
  font-size: 12px;
  color: rgba(15, 23, 42, 0.64);
  font-variant-numeric: tabular-nums;
}
.hc-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-faint, rgba(148, 163, 184, 0.85));
}
@media (prefers-reduced-motion: reduce) {
  .hc-thumb-vis.is-pulsing {
    animation: none !important;
  }
  .hc-tick {
    transition: none;
  }
}
`;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [steps, setSteps] = useState(() => store.get("steps") as number);
  const [vibrateMs, setVibrateMs] = useState(() => store.get("vibrateMs") as number);
  const [sound, setSound] = useState(() => store.get("sound") as string);
  const [value, setValue] = useState(5);
  const [pulseKey, setPulseKey] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lastTier, setLastTier] = useState(t("待触发 Ready", "Ready"));

  const audioCtxRef = useRef<AudioContext | null>(null);
  const hasVibrate =
    typeof navigator !== "undefined" && typeof navigator.vibrate === "function";

  useEffect(
    () =>
      store.subscribe(() => {
        const nextSteps = store.get("steps") as number;
        setSteps(nextSteps);
        setVibrateMs(store.get("vibrateMs") as number);
        setSound(store.get("sound") as string);
        setValue((prev) => Math.max(1, Math.min(prev, nextSteps)));
      }),
    [store],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  const playClickTone = () => {
    try {
      const Ctx = getAudioContextCtor();
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(920, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.012);
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.012);
    } catch {
      // Ignore audio restrictions silently
    }
  };

  const triggerDetent = (nextVal: number) => {
    if (nextVal === value) return;
    setValue(nextVal);

    if (reducedMotion) {
      setLastTier(t("L3 减动效静态高亮 / Reduced-motion static", "Reduced-motion static"));
      return;
    }

    setPulseKey((k) => k + 1);

    let vibrated = false;
    if (hasVibrate) {
      try {
        vibrated = navigator.vibrate(vibrateMs);
      } catch {
        vibrated = false;
      }
    }

    if (sound === "on") playClickTone();

    setLastTier(
      vibrated
        ? t(`L1 硬件振动 ${vibrateMs}ms + 视觉脉冲`, `L1 hardware vibration ${vibrateMs}ms + visual pulse`)
        : t("L2 视觉脉冲 80ms（无硬件振动）", "L2 visual pulse 80ms (no hardware vibration)"),
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "PageUp") {
      e.preventDefault();
      triggerDetent(Math.min(steps, value + 2));
    } else if (e.key === "PageDown") {
      e.preventDefault();
      triggerDetent(Math.max(1, value - 2));
    }
  };

  const ratio = steps > 1 ? (value - 1) / (steps - 1) : 0;
  const pctInt = Math.round(ratio * 100);
  const posExpr = `calc(10px + (100% - 20px) * ${ratio})`;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="hc-stage">
        <div className="hc-header">
          <span className="hc-readout">
            {t(`档位 ${value} / ${steps}（${pctInt}%）`, `Step ${value} / ${steps} (${pctInt}%)`)}
          </span>
          <div className="hc-badges">
            <span className="hc-badge" data-active={hasVibrate && !reducedMotion ? "true" : "false"}>
              vibrate: {hasVibrate ? t("API 有", "available") : t("降级", "fallback")}
            </span>
            <span className="hc-badge" data-active={!reducedMotion ? "true" : "false"}>
              pulse: {reducedMotion ? t("关", "Off") : "80ms"}
            </span>
            <span className="hc-badge" data-active={reducedMotion ? "true" : "false"}>
              RM: {reducedMotion ? t("开", "On") : t("关", "Off")}
            </span>
          </div>
        </div>

        <div className="hc-track-wrap">
          <div className="hc-rail" />
          <div className="hc-fill" style={{ width: posExpr }} />
          <div
            key={pulseKey}
            className={`hc-thumb-vis${pulseKey > 0 ? " is-pulsing" : ""}`}
            style={{ left: posExpr }}
            aria-hidden="true"
          />
          <input
            className="hc-range"
            type="range"
            min={1}
            max={steps}
            step={1}
            value={value}
            aria-label={t("触觉档位滑杆 Haptic detent slider", "Haptic detent slider")}
            aria-valuetext={t(
              `第 ${value} 档，共 ${steps} 档（${pctInt}%） / Step ${value} of ${steps} (${pctInt}%)`,
              `Step ${value} of ${steps} (${pctInt}%)`,
            )}
            onKeyDown={handleKeyDown}
            onChange={(e) => triggerDetent(Number(e.target.value))}
          />
        </div>

        {steps <= 10 ? (
          <div className="hc-ticks" aria-hidden="true">
            {Array.from({ length: steps }, (_, idx) => {
              const stepNum = idx + 1;
              return (
                <span
                  key={stepNum}
                  className="hc-tick"
                  data-passed={stepNum < value ? "true" : "false"}
                  data-current={stepNum === value ? "true" : "false"}
                />
              );
            })}
          </div>
        ) : (
          <p className="hc-ticks-note">
            {t(">10 档自动隐藏刻度（WinUI 阈值） / Ticks auto-hidden above 10 steps", "Ticks auto-hidden above 10 steps")}
          </p>
        )}

        <p className="hc-log" aria-live="polite">
          {t(`当前通道 Channel: ${lastTier}`, `Channel: ${lastTier}`)}
          {sound === "on" ? " · 12ms click" : ""}
        </p>
      </div>
      <style>{css}</style>
      <p className="hc-hint">{t("键盘 Keyboard: ←/→ 切档 · PageUp/Down ±2 · Home/End 端点", "Keyboard: ←/→ step · PageUp/Down ±2 · Home/End ends")}</p>
    </DemoStage>
  );
}
