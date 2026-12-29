import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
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
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .st-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .st-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 手机档:统计卡最小宽度 300px,比 360 档的场地(262)还宽,居中后被场地的 overflow 裁掉左右各 19px(大数字首位被裁;成品目检发现) */
@media (max-width: 640px) {
  .st-card { min-width: 0; max-width: 100%; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .st-field { flex-basis: 300px; }
}
/* V27 补(版面转储):卡片最小宽 300px + 场景自带 16px 左右内边距,768 档场景内容区只有 604px——场地 300 + 面板 300 + 间距 12 = 612,
   差 8px 折行、舞台被拉到 810 高(上一轮把缩略联系表看成了并排)。内边距收到 8px;卡片定宽 300、放不下时收到场地内;
   场地的 flex-grow 给 999、面板给 1(并排时面板仍是 300,真折行时面板独占一行);面板最小高度 240 */
@media (max-width: 900px) {
  .st-stage { padding-inline: 8px; }
  .st-field { flex-grow: 999; }
  .st-card { min-width: 0; width: 300px; max-width: 100%; }
  .st-panel { flex-grow: 1; min-height: 240px; }
}
`;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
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
  const [lastAction, setLastAction] = useState(() => t("默认态:4,820 · delta ↑ 12.4% default combo", "Default state: 4,820 · delta ↑ 12.4%"));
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
        setLastAction(t(`直显终值 ${fmt(value, dec)}${UNIT_SUFFIX[unit]}(RM 跳过补间)`, `Final value shown ${fmt(value, dec)}${UNIT_SUFFIX[unit]} (RM skips tween)`));
        return value;
      }
      const start = cur;
      const t0 = performance.now();
      const DUR = 400;
      const step = (now: number) => { // 参数改名 now,避开翻译函数 t
        const k = Math.min(1, (now - t0) / DUR);
        const eased = 1 - Math.pow(1 - k, 3);
        setShown(Math.round(start + (value - start) * eased));
        if (k < 1) tweenRef.current = requestAnimationFrame(step);
        else {
          tweenRef.current = null;
          setLastAction(t(`补间完成 · ${fmt(value, dec)}${UNIT_SUFFIX[unit]}`, `Tween complete · ${fmt(value, dec)}${UNIT_SUFFIX[unit]}`));
          addLog(t(`value 补间 ${Math.round(start)} → ${value} · 400ms 有界后静止`, `value tween ${Math.round(start)} → ${value} · settles after bounded 400ms`));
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
            <p className="st-caption">{t("今日访问量", "Visits today")}</p>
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
                  {deltaMode === "percent" ? t(`${DELTA_PCT}% vs 昨日`, `${DELTA_PCT}% vs yesterday`) : t(`${DELTA_ABS} vs 昨日`, `${DELTA_ABS} vs yesterday`)}
                </span>
              </p>
            )}
            <svg className="st-spark" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
              <polyline points={pts} />
              <circle cx={px(SERIES.length - 1)} cy={py(SERIES[SERIES.length - 1])} r={3} fill="var(--accent)" />
            </svg>
          </div>
        </div>
        <div className="st-panel" role="group" aria-label={t("读数条 Readouts", "Readouts")}>
          <p className="st-panel-title">{t("读数条 Readouts", "Readouts")}</p>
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
