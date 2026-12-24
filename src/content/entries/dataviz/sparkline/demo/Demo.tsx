import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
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

export default function Demo({ entryId, schema }: DemoProps) {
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

  const [lastAction, setLastAction] = useState("默认态:线宽 2 · area · 末端点 default combo");
  const prevCombo = useRef("");
  useEffect(() => {
    const combo = `线宽 ${strokeWidth} · ${fillArea} · 点 ${dotMode} · 线型 ${smoothing}`;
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
            <p className="sk-caption">7 日访问量 · 迷你趋势</p>
            <p className="sk-value">{LAST}</p>
            <svg
              className="sk-spark"
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="7 日访问量迷你趋势:整体上升,最新值 84"
              style={{ "--sk-width": `${strokeWidth}px` } as CSSProperties}
            >
              {fillArea === "area" && <path className="area" d={areaD} />}
              <path className="line" d={lineD} />
              {dotMode === "all" &&
                pts.map((p, i) => <circle key={i} className="pt-dot" cx={p.x} cy={p.y} r={2.5} />)}
              {dotMode === "endpoint" && <circle className="end-dot" cx={lastPt.x} cy={lastPt.y} r={4} />}
            </svg>
            <p className="sk-endlabel">最新值 {LAST} · 整体上升</p>
          </div>
        </div>
        <div className="sk-panel" role="group" aria-label="读数条 Readouts">
          <p className="sk-panel-title">读数条 Readouts</p>
          <ul className="sk-log">
            <li>参数组合:{prevCombo.current || "线宽 2 · area · endpoint · curve"}</li>
            <li data-kind="event">确定性序列 10 点 · 零随机 · 重渲同形</li>
          </ul>
          <p className="sk-status" role="status">
            {lastAction}
          </p>
        </div>
      </div>
    </DemoStage>
  );
}
