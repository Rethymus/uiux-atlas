import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type FillArea = "area" | "line";
type DotMode = "endpoint" | "all" | "none";
type Smoothing = "curve" | "straight";

/** 10 点确定性序列(零随机:同参数重渲同形,demo-clock 纪律) */
const SERIES = [32, 45, 38, 52, 47, 61, 58, 73, 69, 84];
const LAST = SERIES[SERIES.length - 1];

const W = 320;
const H = 120;
const PAD = 8;
const MIN = Math.min(...SERIES);
const MAX = Math.max(...SERIES);

/** 值 → SVG 坐标(y 翻转,pad 内缩) */
const px = (i: number) => PAD + (i * (W - PAD * 2)) / (SERIES.length - 1);
const py = (v: number) => H - PAD - ((v - MIN) / (MAX - MIN)) * (H - PAD * 2);

const css = `
.sk-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.sk-field {
  position: relative;
  flex: 1 1 340px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.sk-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 20px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  min-width: 300px;
}
.sk-caption {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.sk-value {
  margin: 0;
  font-size: 30px;
  font-weight: 700;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}
.sk-spark {
  width: 100%;
  height: auto;
  display: block;
}
.sk-spark .line {
  fill: none;
  stroke: var(--accent);
  stroke-width: var(--sk-width, 2px);
  stroke-linecap: round;
  stroke-linejoin: round;
}
.sk-spark .area {
  fill: color-mix(in srgb, var(--accent) 18%, transparent);
  stroke: none;
}
.sk-spark .end-dot {
  fill: var(--accent);
  stroke: var(--bg);
  stroke-width: 1.5;
}
.sk-spark .pt-dot {
  fill: var(--text-mute);
}
.sk-endlabel {
  margin: 0;
  font-size: 12px;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.sk-panel {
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
.sk-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.sk-log {
  margin: 0;
  padding: 0;
  list-style: none;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sk-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.sk-log li[data-kind="event"] {
  color: var(--accent);
}
.sk-status {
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
  .sk-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .sk-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .sk-field { flex-basis: 300px; }
}
/* V27 补(版面转储):卡片最小宽 300px + 场景自带 16px 左右内边距,768 档场景内容区只有 604px——场地 300 + 面板 300 + 间距 12 = 612,
   差 8px 折行、舞台被拉到 810 高(上一轮把缩略联系表看成了并排)。内边距收到 8px;卡片定宽 300、放不下时收到场地内;
   场地的 flex-grow 给 999、面板给 1(并排时面板仍是 300,真折行时面板独占一行);面板最小高度 240 */
@media (max-width: 900px) {
  .sk-stage { padding-inline: 8px; }
  .sk-field { flex-grow: 999; }
  .sk-card { min-width: 0; width: 300px; max-width: 100%; }
  .sk-panel { flex-grow: 1; min-height: 240px; }
}
`;

/** 平滑线:逐段三次贝塞尔(中点控制,简单且单调保形) */
function smoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const mx = (prev.x + cur.x) / 2;
    d += ` C ${mx} ${prev.y}, ${mx} ${cur.y}, ${cur.x} ${cur.y}`;
  }
  return d;
}

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    strokeWidth: store.get("strokeWidth") as number,
    fillArea: store.get("fillArea") as FillArea,
    dotMode: store.get("dotMode") as DotMode,
    smoothing: store.get("smoothing") as Smoothing,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { strokeWidth, fillArea, dotMode, smoothing } = params;

  const pts = SERIES.map((v, i) => ({ x: px(i), y: py(v) }));
  const lastPt = pts.at(-1) ?? { x: 0, y: 0 };
  const lineD =
    smoothing === "curve"
      ? smoothPath(pts)
      : pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaD = `${lineD} L ${lastPt.x} ${H - PAD} L ${pts[0].x} ${H - PAD} Z`;

  const [lastAction, setLastAction] = useState(t("默认态:线宽 2 · area · 末端点 default combo", "Idle: width 2 · area · endpoint default combo"));
  const prevCombo = useRef("");
  useEffect(() => {
    const combo = t(`线宽 ${strokeWidth} · ${fillArea} · 点 ${dotMode} · 线型 ${smoothing}`, `Width ${strokeWidth} · ${fillArea} · dots ${dotMode} · line ${smoothing}`);
    if (prevCombo.current && prevCombo.current !== combo) {
      setLastAction(combo);
    }
    prevCombo.current = combo;
  }, [strokeWidth, fillArea, dotMode, smoothing]);

  const stageStyle = {
    // cssVar 型参数(strokeWidth)由 DemoStage 的 store.setRoot 机制落到舞台根(SJ-04)
  } as CSSProperties;
  void stageStyle;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="sk-stage">
        <div className="sk-field">
          <div className="sk-card">
            <p className="sk-caption">{t("7 日访问量 · 迷你趋势", "7-day visits · mini trend")}</p>
            <p className="sk-value">{LAST}</p>
            <svg
              className="sk-spark"
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label={t("7 日访问量迷你趋势:整体上升,最新值 84", "7-day visits sparkline: rising overall, latest 84")}
              style={{ "--sk-width": `${strokeWidth}px` } as CSSProperties}
            >
              {fillArea === "area" && <path className="area" d={areaD} />}
              <path className="line" d={lineD} />
              {dotMode === "all" &&
                pts.map((p, i) => <circle key={i} className="pt-dot" cx={p.x} cy={p.y} r={2.5} />)}
              {dotMode === "endpoint" && <circle className="end-dot" cx={lastPt.x} cy={lastPt.y} r={4} />}
            </svg>
            <p className="sk-endlabel">{t(`最新值 ${LAST} · 整体上升`, `Latest ${LAST} · rising overall`)}</p>
          </div>
        </div>
        <div className="sk-panel" role="group" aria-label={t("读数条 Readouts", "Readouts")}>
          <p className="sk-panel-title">{t("读数条 Readouts", "Readouts")}</p>
          <ul className="sk-log">
            <li>{t("参数组合:", "Param combo: ")}{prevCombo.current || t("线宽 2 · area · endpoint · curve", "width 2 · area · endpoint · curve")}</li>
            <li data-kind="event">{t("确定性序列 10 点 · 零随机 · 重渲同形", "Deterministic 10-point series · zero randomness · same shape on re-render")}</li>
          </ul>
          <p className="sk-status" role="status">
            {lastAction}
          </p>
        </div>
      </div>
    </DemoStage>
  );
}
