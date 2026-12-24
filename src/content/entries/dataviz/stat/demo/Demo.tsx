import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type Unit = "none" | "percent" | "millis";
type Decimals = "0" | "1" | "2";
type DeltaMode = "percent" | "absolute" | "none";

/** 内嵌迷你趋势伴侣:与 sparkline 条目同源序列(Grafana 配对) */
const SERIES = [32, 45, 38, 52, 47, 61, 58, 73, 69, 84];
const BASE = 4238; // delta 基准(昨日值):4820 - 4238 = 582,12.4%
const DELTA_ABS = 4820 - BASE;
const DELTA_PCT = 12.4;

const W = 280;
const H = 64;
const PAD = 6;
const MIN = Math.min(...SERIES);
const MAX = Math.max(...SERIES);
const px = (i: number) => PAD + (i * (W - PAD * 2)) / (SERIES.length - 1);
const py = (v: number) => H - PAD - ((v - MIN) / (MAX - MIN)) * (H - PAD * 2);

const UNIT_SUFFIX: Record<Unit, string> = { none: "", percent: "%", millis: "ms" };

const fmt = (v: number, decimals: number) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(v);

const css = `
.st-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.st-field {
  position: relative;
  flex: 1 1 340px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.st-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 24px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  min-width: 300px;
}
.st-caption {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.st-number {
  margin: 0;
  font-size: 44px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}
.st-number .suffix {
  font-size: 0.5em;
  font-weight: 500;
  color: var(--text-soft);
  margin-left: 6px;
}
.st-delta {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.st-delta[data-dir="up"] {
  color: light-dark(#0f7a3d, var(--ok)); /* 深色主题原 2.6:1;按主题取墨(V25) */
}
.st-delta[data-dir="flat"] {
  color: var(--text-mute);
}
.st-delta .arrow {
  font-weight: 700;
}
.st-spark {
  width: 100%;
  height: auto;
  display: block;
}
.st-spark polyline {
  fill: none;
  stroke: color-mix(in srgb, var(--accent) 55%, transparent);
  stroke-width: 1.5;
}
.st-panel {
  flex: 0 0 300px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  padding: 12px 14px;
  overflow: hidden;
}
.st-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.st-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.st-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.st-status {
  margin: 0;
  font-size: 12px;
  color: var(--text);
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
`;

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    value: store.get("value") as number,
    unit: store.get("unit") as Unit,
    decimals: store.get("decimals") as Decimals,
    deltaMode: store.get("deltaMode") as DeltaMode,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { value, unit, decimals, deltaMode } = params;
  const dec = Number(decimals);

  // 有界补间:400ms 计数到新值后静止(取消安全;RM 直显终值跳过补间)
  const [shown, setShown] = useState(value);
  const tweenRef = useRef<number | null>(null);
  const [rm, setRm] = useState(false);
  const [lastAction, setLastAction] = useState("默认态:4,820 · delta ↑ 12.4% default combo");
  const [log, setLog] = useState<LogEntryTmp[]>([]);
  const logIdRef = useRef(0);
  const logListRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setRm(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => () => {
    if (tweenRef.current !== null) cancelAnimationFrame(tweenRef.current);
  }, []);

  const addLog = (text: string, kind: "path" | "event" = "path") => {
    logIdRef.current += 1;
    setLog((prev) => [...prev.slice(-23), { id: logIdRef.current, text, kind }]);
  };

  useEffect(() => {
    logListRef.current?.scrollTo({ top: logListRef.current.scrollHeight });
  }, [log]);

  useEffect(() => {
    setShown((cur) => {
      if (cur === value) return cur;
      if (rm) {
        setLastAction(`直显终值 ${fmt(value, dec)}${UNIT_SUFFIX[unit]}(RM 跳过补间)`);
        return value;
      }
      const start = cur;
      const t0 = performance.now();
      const DUR = 400;
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / DUR);
        const eased = 1 - Math.pow(1 - k, 3);
        setShown(Math.round(start + (value - start) * eased));
        if (k < 1) tweenRef.current = requestAnimationFrame(step);
        else {
          tweenRef.current = null;
          setLastAction(`补间完成 · ${fmt(value, dec)}${UNIT_SUFFIX[unit]}`);
          addLog(`value 补间 ${Math.round(start)} → ${value} · 400ms 有界后静止`);
        }
      };
      tweenRef.current = requestAnimationFrame(step);
      return cur;
    });
  }, [value, rm]);

  const pts = SERIES.map((v, i) => `${px(i)},${py(v)}`).join(" ");
  const suffix = UNIT_SUFFIX[unit];
  const deltaDir = DELTA_ABS >= 0 ? "up" : "flat";
  const deltaLabel =
    deltaMode === "percent"
      ? `↑ ${DELTA_PCT}%`
      : deltaMode === "absolute"
        ? `↑ ${DELTA_ABS}`
        : "";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="st-stage">
        <div className="st-field">
          <div className="st-card">
            <p className="st-caption">今日访问量</p>
            <p className="st-number" aria-label={`${fmt(shown, dec)}${suffix}`}>
              {fmt(shown, dec)}
              {suffix && (
                <span className="suffix" aria-hidden="true">
                  {suffix}
                </span>
              )}
            </p>
            {deltaMode !== "none" && (
              <p className="st-delta" data-dir={deltaDir}>
                <span className="arrow" aria-hidden="true">
                  ↑
                </span>
                <span>
                  {deltaMode === "percent" ? `${DELTA_PCT}% vs 昨日` : `${DELTA_ABS} vs 昨日`}
                </span>
              </p>
            )}
            <svg className="st-spark" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
              <polyline points={pts} />
              <circle cx={px(SERIES.length - 1)} cy={py(SERIES[SERIES.length - 1])} r={3} fill="var(--accent)" />
            </svg>
          </div>
        </div>
        <div className="st-panel" role="group" aria-label="读数条 Readouts">
          <p className="st-panel-title">读数条 Readouts</p>
          <ul className="st-log" ref={logListRef}>
            {log.map((l) => (
              <li key={l.id} data-kind={l.kind}>
                {l.text}
              </li>
            ))}
          </ul>
          <p className="st-status" role="status">
            {lastAction}
          </p>
        </div>
      </div>
    </DemoStage>
  );
}

interface LogEntryTmp {
  id: number;
  text: string;
  kind: "path" | "event";
}
