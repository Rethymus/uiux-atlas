import { useEffect, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface ChannelDef {
  id: string;
  zh: string;
  en: string;
  initial: number;
}

const MIN_DB = -48;
const MAX_DB = 6;
const PAGE_DB = 6;
const SCALE_MARKS = [6, 0, -6, -18, -32, -48];

const CHANNELS: ChannelDef[] = [
  { id: "vocal", zh: "人声", en: "Vocal", initial: -6 },
  { id: "synth", zh: "合成器", en: "Synth", initial: -12 },
  { id: "drums", zh: "鼓组", en: "Drums", initial: -3 },
];

const css = `
.vf-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: min(440px, calc(100% - 32px));
}
.vf-console {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 20px;
  padding: 20px 24px 18px;
  background: var(--surface, #161b23);
  border: 1px solid var(--border-strong, #3a434f);
  border-radius: 14px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
}
.vf-channel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}
.vf-ch-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--text, #e9edf3);
}
.vf-body {
  display: flex;
  align-items: center;
  gap: 6px;
}
.vf-body[data-scale="left"] {
  flex-direction: row-reverse;
}
.vf-slot {
  position: relative;
  width: 44px;
  height: var(--vf-length, 180px);
  display: flex;
  justify-content: center;
  align-items: center;
}
/* 28×28 等轴伪拇指: 上下各外扩 14px 使可拖中心精确落于 [0, L], 消除两端 14px 追踪错位 */
.vf-input {
  position: absolute;
  left: 0;
  right: 0;
  top: -14px;
  width: 100%;
  height: calc(100% + 28px);
  margin: 0;
  writing-mode: var(--vf-writing-mode, vertical-lr);
  direction: rtl;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  touch-action: none;
  cursor: ns-resize;
  z-index: 4;
}
.vf-slot[data-polarity="bottom-max"] .vf-input {
  direction: ltr;
}
.vf-input:focus {
  outline: none;
}
.vf-input::-webkit-slider-runnable-track {
  background: transparent;
}
.vf-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 28px;
  height: 28px;
  background: transparent;
}
.vf-input::-moz-range-track {
  background: transparent;
}
.vf-input::-moz-range-thumb {
  width: 28px;
  height: 28px;
  border: 0;
  background: transparent;
}
.vf-rail {
  position: relative;
  width: var(--vf-track-w, 4px);
  height: 100%;
  border-radius: 999px;
  background: var(--fill-3, rgba(233, 237, 243, 0.16));
  overflow: hidden;
  pointer-events: none;
  z-index: 1;
}
.vf-zero-tick {
  position: absolute;
  left: 50%;
  width: 16px;
  height: 1px;
  transform: translateX(-50%);
  background: var(--border-strong, #3a434f);
  pointer-events: none;
  z-index: 1;
}
.vf-fill {
  position: absolute;
  left: 0;
  right: 0;
  border-radius: 999px;
  background: #1677ff;
  transition: background-color 0.2s ease;
}
.vf-fill[data-zone="warn"] {
  background: #f59e0b;
}
.vf-fill[data-zone="clip"] {
  background: #ef4444;
}
.vf-cap {
  position: absolute;
  left: 50%;
  width: 28px;
  height: 16px;
  border-radius: 4px;
  background: linear-gradient(to bottom, #ffffff, #cbd5e1);
  border: 1px solid rgba(15, 23, 42, 0.4);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  z-index: 3;
  translate: -50% 50%;
  scale: 1;
  transition: scale 0.15s ease, border-color 0.2s ease;
}
.vf-slot[data-polarity="bottom-max"] .vf-cap {
  translate: -50% -50%;
}
.vf-cap::after {
  content: "";
  position: absolute;
  left: 5px;
  right: 5px;
  top: 50%;
  height: 2px;
  transform: translateY(-50%);
  border-radius: 1px;
  background: #1677ff;
}
.vf-cap[data-zone="warn"]::after {
  background: #f59e0b;
}
.vf-cap[data-zone="clip"]::after {
  background: #ef4444;
}
.vf-input:active ~ .vf-cap {
  scale: 1.07;
  border-color: var(--accent, #6db2ff);
}
.vf-input:focus-visible ~ .vf-cap {
  outline: 2px solid var(--accent, #6db2ff);
  outline-offset: 3px;
}
.vf-scale {
  position: relative;
  height: var(--vf-length, 180px);
  width: 28px;
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  color: var(--text-faint, #8b96a3);
  pointer-events: none;
}
.vf-mark {
  position: absolute;
  left: 0;
  right: 0;
  line-height: 1;
  white-space: nowrap;
}
.vf-body[data-scale="left"] .vf-mark {
  text-align: right;
}
.vf-mark.is-zero {
  font-weight: 700;
  color: var(--text, #e9edf3);
}
.vf-db {
  min-width: 56px;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--surface-2, #1d232d);
  border: 1px solid var(--border, #2b323d);
  color: var(--text, #e9edf3);
}
.vf-db[data-zone="warn"] {
  background: color-mix(in srgb, var(--warn, #ffb86b) 18%, transparent);
  border-color: color-mix(in srgb, var(--warn, #ffb86b) 42%, transparent);
  color: var(--warn, #ffb86b);
}
.vf-db[data-zone="clip"] {
  background: color-mix(in srgb, var(--danger, #ff6165) 18%, transparent);
  border-color: color-mix(in srgb, var(--danger, #ff6165) 42%, transparent);
  color: var(--danger, #ff6165);
}
.vf-status-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-dim, #a7b1bd);
}
.vf-pill {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-2, #1d232d);
  border: 1px solid var(--border, #2b323d);
}
.vf-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-faint, #8b96a3);
}
@media (prefers-reduced-motion: reduce) {
  .vf-fill,
  .vf-cap {
    transition: none;
  }
  .vf-input:active ~ .vf-cap {
    scale: 1;
  }
}
`;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dbZone(db: number): "normal" | "warn" | "clip" {
  if (db >= 4) return "clip";
  if (db > 0) return "warn";
  return "normal";
}

function formatDb(db: number): string {
  if (db <= MIN_DB) return "-∞ dB";
  return db > 0 ? `+${db} dB` : `${db} dB`;
}

function dbMeaning(db: number, t: DemoT): string {
  if (db <= MIN_DB) return t("静音 Mute", "Mute");
  if (db >= 4) return t("削波警示 Clip risk", "Clip risk");
  if (db > 0) return t("过载余量 Headroom", "Headroom");
  return t("标准工作电平 Nominal", "Nominal");
}

/**
 * 垂直推子演示:三通道调音台(原生 <input type="range"> + writing-mode: vertical-lr + direction: rtl)。
 * faderLength(--vf-length) / trackWidth(--vf-track-w) / writingMode(--vf-writing-mode) 为 CSS 变量;
 * direction(top-max vs bottom-max)与 showScale 为 JS 型参数。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [direction, setDirection] = useState(() => String(store.get("direction")));
  const [showScale, setShowScale] = useState(() => String(store.get("showScale")));
  const [writingMode, setWritingMode] = useState(() => String(store.get("writingMode")));
  const [levels, setLevels] = useState<Record<string, number>>(() =>
    Object.fromEntries(CHANNELS.map((c) => [c.id, c.initial])),
  );

  useEffect(
    () =>
      store.subscribe(() => {
        setDirection(String(store.get("direction")));
        setShowScale(String(store.get("showScale")));
        setWritingMode(String(store.get("writingMode")));
      }),
    [store],
  );

  const isTopMax = direction === "top-max";
  const span = MAX_DB - MIN_DB;
  const zeroPct = ((0 - MIN_DB) / span) * 100;

  const setLevel = (id: string, val: number) => {
    setLevels((prev) => ({ ...prev, [id]: clamp(Math.round(val), MIN_DB, MAX_DB) }));
  };

  const handleKeyDown = (id: string, current: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowUp":
      case "ArrowRight":
        e.preventDefault();
        setLevel(id, current + 1);
        break;
      case "ArrowDown":
      case "ArrowLeft":
        e.preventDefault();
        setLevel(id, current - 1);
        break;
      case "PageUp":
        e.preventDefault();
        setLevel(id, current + PAGE_DB);
        break;
      case "PageDown":
        e.preventDefault();
        setLevel(id, current - PAGE_DB);
        break;
      case "Home":
        e.preventDefault();
        setLevel(id, MIN_DB);
        break;
      case "End":
        e.preventDefault();
        setLevel(id, MAX_DB);
        break;
      default:
        break;
    }
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="vf-stage">
        <div className="vf-console" role="group" aria-label={t("调音台垂直推子组 Mixer vertical faders", "Mixer vertical faders")}>
          {CHANNELS.map((ch) => {
            const db = levels[ch.id] ?? ch.initial;
            const pct = ((db - MIN_DB) / span) * 100;
            const zone = dbZone(db);
            const inputId = `vf-${entryId.replace(/[^a-zA-Z0-9_-]/g, "-")}-${ch.id}`;

            return (
              <div className="vf-channel" key={ch.id}>
                <label className="vf-ch-name" htmlFor={inputId}>
                  {t(`${ch.zh} ${ch.en}`, ch.en)}
                </label>

                <div className="vf-body" data-scale={showScale}>
                  <div className="vf-slot" data-polarity={direction}>
                    <input
                      id={inputId}
                      type="range"
                      className="vf-input"
                      min={MIN_DB}
                      max={MAX_DB}
                      step={1}
                      value={db}
                      aria-orientation="vertical"
                      aria-valuetext={`${formatDb(db)} · ${dbMeaning(db, t)}`}
                      onChange={(e) => setLevel(ch.id, Number(e.target.value))}
                      onKeyDown={handleKeyDown(ch.id, db)}
                    />
                    <div
                      className="vf-zero-tick"
                      style={isTopMax ? { bottom: `${zeroPct}%` } : { top: `${zeroPct}%` }}
                      aria-hidden="true"
                    />
                    <div className="vf-rail" aria-hidden="true">
                      <div
                        className="vf-fill"
                        data-zone={zone}
                        style={
                          isTopMax
                            ? { bottom: 0, height: `${pct}%` }
                            : { top: 0, height: `${pct}%` }
                        }
                      />
                    </div>
                    <div
                      className="vf-cap"
                      data-zone={zone}
                      style={isTopMax ? { bottom: `${pct}%` } : { top: `${pct}%` }}
                      aria-hidden="true"
                    />
                  </div>

                  {showScale !== "off" && (
                    <div className="vf-scale" aria-hidden="true">
                      {SCALE_MARKS.map((mark) => {
                        const markPct = ((mark - MIN_DB) / span) * 100;
                        const label = mark > 0 ? `+${mark}` : `${mark}`;
                        return (
                          <span
                            key={mark}
                            className={`vf-mark${mark === 0 ? " is-zero" : ""}`}
                            style={
                              isTopMax
                                ? { bottom: `${markPct}%`, transform: "translateY(50%)" }
                                : { top: `${markPct}%`, transform: "translateY(-50%)" }
                            }
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <output className="vf-db" data-zone={zone} htmlFor={inputId}>
                  {formatDb(db)}
                </output>
              </div>
            );
          })}
        </div>

        <div className="vf-status-bar" aria-hidden="true">
          <span className="vf-pill">writing-mode: {writingMode}</span>
          <span className="vf-pill">direction: {isTopMax ? t("rtl (顶大底小)", "rtl (top max)") : t("ltr (顶小底大)", "ltr (bottom max)")}</span>
          <span className="vf-pill">aria-orientation="vertical"</span>
        </div>
      </div>

      <style>{css}</style>
      <p className="vf-hint">
        {t("上下拖推子 · 键盘 Tab 切换通道 · ↑↓←→ ±1 dB · PgUp/Dn ±6 dB · Home/End", "Drag faders up/down · Tab switches channels · ↑↓←→ ±1 dB · PgUp/Dn ±6 dB · Home/End")}
      </p>
    </DemoStage>
  );
}
