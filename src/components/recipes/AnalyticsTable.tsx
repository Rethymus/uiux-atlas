import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/types";

type Size = "lg" | "md" | "sm";

const SIZES: { id: Size; zh: string; en: string }[] = [
  { id: "lg", zh: "大", en: "Large" },
  { id: "md", zh: "中", en: "Medium" },
  { id: "sm", zh: "小", en: "Small" },
];

/* 数据分析表盘 demo 的官方默认值(= 各组合条目 schema.json params 默认,
   与「复制复刻 Prompt」导出的参数快照同源):
   table size=lg(Ant Table 默认 large;三档 cellPadding 16/12·8/8 =
   padding/paddingSM/paddingXS 16/12/8,cellFontSize 恒 14)/bordered=off/
   striped=off/rowCount=5;dataviz-chart-axes gridOpacity=0.09(Grafana
   getGridColor 9% 公式)/axisLine=on(#6E7079 宽 1,ECharts 默认)/
   tickCount=5(ECharts splitNumber 默认,nice-ticks 取整档距);
   dataviz-tooltip-legend legendPos=right(ggplot2 源码默认)/tooltipFollow=on
   (ECharts mousemove 触发;showDelay 0/hideDelay 100ms 悬停宽限,WCAG 1.4.13);
   small-multiples(点缀)layout=multiples/scaleMode=shared(共用 0–100)/
   panelGap=8px(Grafana GRID_CELL_VMARGIN);
   AntV 纪律:单位进轴标题、标签省略单位;数字 tabular-nums 右对齐;
   组件海拔四档透明度给图内元素排 Z 序。 */
const GRID_OPACITY = 0.09; // dataviz-chart-axes 条目默认(Grafana 9%)
const AXIS_COLOR = "#6E7079"; // ECharts axisLine 默认色
const TICK_COUNT = 5; // ECharts splitNumber 默认
const TICK_LEN = 5; // ECharts axisTick.length 默认
const LABEL_MARGIN = 8; // ECharts axisLabel.margin 默认
const TOOLTIP_HIDE_DELAY = 100; // ECharts tooltip.hideDelay 默认(WCAG 1.4.13 宽限)
const PANEL_GAP = 8; // Grafana GRID_CELL_VMARGIN(small-multiples 条目默认)
const SCALE_MAX = 100; // small-multiples scaleMode=shared:全面板共用 0–100

const MONTHS = [
  { zh: "1月", en: "Jan" },
  { zh: "2月", en: "Feb" },
  { zh: "3月", en: "Mar" },
  { zh: "4月", en: "Apr" },
  { zh: "5月", en: "May" },
  { zh: "6月", en: "Jun" },
];
/** 双系列(Okabe-Ito 色板,色盲安全;与 dataviz-tooltip-legend 条目同源数据) */
const SERIES = [
  { zh: "本年", en: "This year", hex: "#0072B2", values: [64, 58, 71, 66, 78, 84] },
  { zh: "上年", en: "Last year", hex: "#E69F00", values: [42, 47, 39, 52, 48, 56] },
];
/** 小倍数面板(点缀):四区域,全部共用 0–100 标度 */
const REGIONS = [
  { zh: "华东", en: "East", values: [72, 80, 76, 88, 84, 90], hex: "#0072B2" },
  { zh: "华南", en: "South", values: [58, 64, 60, 72, 68, 75], hex: "#009E73" },
  { zh: "华北", en: "North", values: [46, 52, 58, 54, 62, 66], hex: "#CC79A7" },
  { zh: "西部", en: "West", values: [30, 34, 40, 38, 46, 52], hex: "#E69F00" },
];

/** nice-ticks:档距取整到 1/2/2.5/5×10ⁿ(与主流图表库一致,实际档数可能少 1-2 档) */
function niceTicks(max: number, count: number): number[] {
  const n = Math.max(2, Math.round(count));
  const rawStep = max / (n - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = nice * mag;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
  return ticks;
}

const W = 520;
const H = 190;
const M = { top: 16, right: 18, bottom: 26, left: 34 };
const PLOT_W = W - M.left - M.right;
const PLOT_H = H - M.top - M.bottom;

const css = `
.at-scene { position: absolute; inset: 0; overflow: hidden; padding: 48px 12px 12px; display: flex; flex-direction: column; gap: 10px; } /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
.at-main { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr); gap: 10px; }
.at-card {
  position: relative;
  min-width: 0; min-height: 0;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
}
.at-card-label { margin: 0; font-size: 11px; font-weight: 600; letter-spacing: 0.02em; color: var(--text-faint); }
/* ── 图表区:网格 9% · 轴线 #6E7079 · 图例右置(ggplot2 默认)── */
.at-chart { position: relative; flex: 1; min-height: 0; display: flex; gap: 10px; }
.at-chart svg { flex: 1; min-width: 0; max-height: 100%; color: var(--text); }
.at-legend { flex: none; display: flex; flex-direction: column; gap: 8px; justify-content: center; font-size: 12px; color: var(--text); }
.at-legend i { display: inline-block; width: 10px; height: 10px; border-radius: 999px; margin-right: 6px; vertical-align: -1px; }
.at-band { fill: transparent; cursor: pointer; outline: none; }
.at-band:focus-visible { fill: color-mix(in srgb, var(--accent) 8%, transparent); stroke: var(--accent); stroke-width: 1; }
.at-axis-title { font-size: 11px; fill: var(--text-dim); }
/* tooltip:WCAG 1.4.13 三条全齐——Esc 可关(dismissible)/ pointer-events auto
   可移入(hoverable)/ 移出 100ms 宽限(ECharts hideDelay) */
.at-tip {
  position: absolute;
  z-index: 4;
  min-width: 118px;
  padding: 6px 9px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--surface);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  font-size: 12px;
  line-height: 1.5;
  color: var(--text);
  pointer-events: auto;
}
.at-tip b { font-variant-numeric: tabular-nums; }
/* ── 数据表:Ant Table 三档密度(16/12·8/8)+ sticky 表头 + 滚动列(scroll.y 口径);
      数字列 tabular-nums 右对齐(AntV);行 hover 恒开(Ant rowHoverBg 语义)── */
.at-table-wrap { flex: 1; min-height: 0; overflow: auto; border-radius: 6px; }
.at-table { width: 100%; border-collapse: collapse; font-size: 12.5px; color: var(--text); background: var(--surface); }
/* 三档密度:antd cellPadding large 16 / medium 12·8 / small 8(table/style/index.ts:457-462) */
.at-table[data-size="lg"] th, .at-table[data-size="lg"] td { padding: 16px; }
.at-table[data-size="md"] th, .at-table[data-size="md"] td { padding: 12px 8px; }
.at-table[data-size="sm"] th, .at-table[data-size="sm"] td { padding: 8px; }
.at-table th {
  position: sticky; top: 0; z-index: 1;
  text-align: left; font-weight: 600;
  background: var(--surface);
  border-bottom: 1px solid var(--border-strong);
  white-space: nowrap;
}
.at-table td { border-bottom: 1px solid var(--border); }
.at-table tbody tr { transition: background-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1); }
.at-table tbody tr:hover { background: color-mix(in srgb, var(--text) 4%, transparent); }
.at-num { text-align: right; font-variant-numeric: tabular-nums; } /* AntV:数字等宽右对齐 */
.at-sort {
  position: relative;
  border: 0; background: none; padding: 0; font: inherit; cursor: pointer; color: inherit;
  display: inline-flex; align-items: center; gap: 4px;
}
.at-sort:hover { color: var(--accent); }
.at-sort:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 2px; }
.at-arrow { font-size: 10px; opacity: 0.55; letter-spacing: -1px; }
.at-sort[aria-sort] .at-arrow { opacity: 1; color: var(--accent); }
/* ── 小倍数点缀:4 面板共用 0–100 标度,gap 8px(Grafana GRID_CELL_VMARGIN)── */
.at-multiples {
  flex: none;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${PANEL_GAP}px;
}
.at-panel {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 6px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: var(--surface);
  min-width: 0;
}
.at-panel-label { display: flex; align-items: baseline; gap: 5px; font-size: 10.5px; color: var(--text-dim); white-space: nowrap; }
.at-panel-label b { color: var(--text); font-weight: 600; font-variant-numeric: tabular-nums; }
.at-panel svg { display: block; width: 100%; height: 22px; }
/* ── 工具栏 / 铭牌(mono 元数据纪律)── */
.at-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg) 72%, transparent);
  border: 1px solid var(--border);
  z-index: 2;
}
.at-toolbar button {
  position: relative;
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: var(--text-dim);
  background: transparent;
}
.at-toolbar button::after { content: ""; position: absolute; inset: -8px; } /* 热区 ≥42px */
.at-toolbar button[aria-pressed="true"] { background: var(--surface-2); color: var(--text); }
.at-layers {
  position: absolute;
  left: 12px;
  bottom: 12px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  border: 1px solid var(--border);
  color: var(--text-dim);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  line-height: 1.45;
  pointer-events: none;
  z-index: 2;
}
.at-layers b { font-weight: 600; color: var(--text); }
@media (max-width: 900px) {
  .at-main { grid-template-columns: 1fr; }
  .at-layers { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .at-table tbody tr { transition: none; }
}
`;

interface Hover {
  qi: number;
  x: number;
  y: number;
}

/**
 * 设计配方 demo「数据分析表盘 Analytics Table」(16 号调研 §7-配方 h):
 *   ① 数据表(components/table):Ant Table 三档密度 lg/md/sm(cellPadding 16/12·8/8,
 *      cellFontSize 恒 14——密度只动间距不动字号)、sticky 表头 + 滚动列(scroll.y 口径)、
 *      数字列 tabular-nums 右对齐(AntV 语言规范);
 *   ② 图表轴(dataviz/dataviz-chart-axes):手绘 SVG——网格 opacity 0.09(Grafana 9%)、
 *      轴线 #6E7079 宽 1(ECharts 默认)、nice-ticks 5 档(splitNumber 默认)、
 *      单位进轴标题、标签省略单位(AntV 坐标轴五件套纪律);
 *   ③ 提示框与图例(dataviz/dataviz-tooltip-legend):图例右置(ggplot2 源码默认)、
 *      tooltip 跟随指针(mousemove 触发)+ 移出 100ms 宽限(ECharts hideDelay,
 *      WCAG 1.4.13)+ Esc 可关 + 月带可聚焦(键盘读值通道);
 *   ④ 小倍数点缀(dataviz/small-multiples):四区域面板共用 0–100 标度(shared)、
 *      gap 8px(Grafana GRID_CELL_VMARGIN)。
 * 全部默认值 = 组合条目 schema.json 官方默认;零第三方依赖;
 * reduced-motion:行 hover 过渡停、tooltip 行为不依赖动画(可发现性不靠动效)。
 */
export default function AnalyticsTable({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [size, setSize] = useState<Size>("lg"); // table size 条目默认 lg
  const [hover, setHover] = useState<Hover | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc" | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setHover(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => window.clearTimeout(hideTimerRef.current), []);

  const dataMax = useMemo(() => Math.max(...SERIES.flatMap((s) => s.values)), []);
  const ticks = useMemo(() => niceTicks(dataMax, TICK_COUNT), [dataMax]);
  const yMax = ticks[ticks.length - 1];
  const y = (v: number) => M.top + PLOT_H * (1 - v / yMax);
  const x = (i: number) => M.left + (PLOT_W * i) / (MONTHS.length - 1);
  const bandW = PLOT_W / MONTHS.length;

  /* tooltip 定位:跟随指针(ECharts mousemove 口径),钳在图表框内 */
  const showTip = (qi: number, clientX: number, clientY: number) => {
    const box = chartRef.current?.getBoundingClientRect();
    if (!box) return;
    setHover({
      qi,
      x: Math.min(clientX - box.left + 14, box.width - 132),
      y: Math.min(clientY - box.top + 12, box.height - 76),
    });
  };

  const scheduleHide = () => {
    window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setHover(null), TOOLTIP_HIDE_DELAY);
  };
  const cancelHide = () => window.clearTimeout(hideTimerRef.current);

  /* 表格数据:前 5 行(rowCount 条目默认);本年列可排序(asc → desc → 默认) */
  const rows = useMemo(() => {
    const shown = MONTHS.slice(0, 5).map((mo, i) => ({
      mo,
      now: SERIES[0].values[i],
      prev: SERIES[1].values[i],
      delta: SERIES[0].values[i] - SERIES[1].values[i],
    }));
    if (sortDir === null) return shown;
    return [...shown].sort((a, b) => (sortDir === "asc" ? a.now - b.now : b.now - a.now));
  }, [sortDir]);

  const ariaSort = sortDir === "asc" ? "ascending" : sortDir === "desc" ? "descending" : undefined;
  const sizeNote = size === "lg" ? "16" : size === "md" ? "12·8" : "8";

  return (
    <div className="demo-stage">
      <span className="stage-plate" aria-hidden="true">
        <span className="stage-plate-dot" />
        Analytics Table
      </span>
      <div className="at-scene">
        <div className="at-main">
          {/* ── 图表卡:轴纪律 + 图例右置 + tooltip ── */}
          <div className="at-card">
            <p className="at-card-label">
              {zh ? "月度活跃指数 · 图表轴 + 提示框" : "Monthly activity index · axes + tooltip"}
            </p>
            <div className="at-chart" ref={chartRef}>
              <svg
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={
                  zh
                    ? "折线图:本年与上月活跃指数,6 个月,纵轴 0 到 100"
                    : "Line chart: this year vs last year activity index over 6 months, y axis 0 to 100"
                }
              >
                {/* 网格线:只画值轴方向,opacity 0.09(Grafana getGridColor 公式) */}
                {ticks.map((t) => (
                  <line
                    key={t}
                    x1={M.left}
                    x2={M.left + PLOT_W}
                    y1={y(t)}
                    y2={y(t)}
                    stroke="currentColor"
                    style={{ opacity: GRID_OPACITY }}
                  />
                ))}
                {/* 轴线(#6E7079 宽 1 = ECharts 默认)+ 刻度(长 5) */}
                <g stroke={AXIS_COLOR} strokeWidth="1">
                  <line x1={M.left} x2={M.left} y1={M.top} y2={M.top + PLOT_H} />
                  <line x1={M.left} x2={M.left + PLOT_W} y1={y(0)} y2={y(0)} />
                  {ticks.map((t) => (
                    <line key={t} x1={M.left - TICK_LEN} x2={M.left} y1={y(t)} y2={y(t)} />
                  ))}
                </g>
                {/* 轴标题承载单位(AntV:单位进轴标题,标签省略单位);类目自明,省 X 轴标题 */}
                <text className="at-axis-title" x={M.left} y={M.top - 4}>
                  {zh ? "活跃指数(分)" : "Activity index (pts)"}
                </text>
                {/* 值轴标签(fontSize 12 / margin 8 = ECharts 默认) */}
                {ticks.map((t) => (
                  <text key={t} x={M.left - LABEL_MARGIN} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--text-dim)">
                    {t}
                  </text>
                ))}
                {/* 类目轴标签 */}
                {MONTHS.map((mo, i) => (
                  <text key={mo.en} x={x(i)} y={y(0) + 15} textAnchor="middle" fontSize="11" fill="var(--text-dim)">
                    {zh ? mo.zh : mo.en}
                  </text>
                ))}
                {/* 月带:指针/键盘读值通道(透明命中区,focus-visible 高亮) */}
                {MONTHS.map((mo, i) => (
                  <rect
                    key={mo.en}
                    className="at-band"
                    x={M.left + bandW * i}
                    y={M.top}
                    width={bandW}
                    height={PLOT_H}
                    tabIndex={0}
                    role="img"
                    aria-label={`${zh ? mo.zh : mo.en}: ${zh ? SERIES[0].zh : SERIES[0].en} ${SERIES[0].values[i]} · ${zh ? SERIES[1].zh : SERIES[1].en} ${SERIES[1].values[i]}`}
                    onMouseMove={(e) => {
                      cancelHide();
                      showTip(i, e.clientX, e.clientY);
                    }}
                    onMouseLeave={scheduleHide}
                    onFocus={(e) => {
                      const r = (e.target as SVGRectElement).getBoundingClientRect();
                      const box = chartRef.current?.getBoundingClientRect();
                      if (box) setHover({ qi: i, x: r.left - box.left + bandW * 0.35, y: r.top - box.top + 8 });
                    }}
                    onBlur={() => setHover(null)}
                  />
                ))}
                {/* 数据线 + 终点直标(series 端点直标 = AntV「图上直标优于远处对色」点缀) */}
                {SERIES.map((s) => (
                  <g key={s.en}>
                    <polyline
                      points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
                      fill="none"
                      stroke={s.hex}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    {s.values.map((v, i) => (
                      <circle key={i} cx={x(i)} cy={y(v)} r="2.5" fill={s.hex} pointerEvents="none" />
                    ))}
                    <text x={x(5) + 4} y={y(s.values[5]) + 3} fontSize="10" fill={s.hex}>
                      {s.values[5]}
                    </text>
                  </g>
                ))}
              </svg>
              {/* 图例:右置 = ggplot2 legend.position 默认(阅读动线:轴→图→图例) */}
              <div className="at-legend">
                {SERIES.map((s) => (
                  <span key={s.en}>
                    <i style={{ background: s.hex }} aria-hidden="true" />
                    {zh ? s.zh : s.en}
                  </span>
                ))}
              </div>
              {/* tooltip:跟随指针 + 100ms 宽限 + Esc 可关 + 可移入(1.4.13);数据同时可经月带聚焦与表格读取 */}
              {hover && (
                <div
                  className="at-tip"
                  role="status"
                  style={{ left: hover.x, top: hover.y }}
                  onMouseEnter={cancelHide}
                  onMouseLeave={scheduleHide}
                >
                  <div>{zh ? MONTHS[hover.qi].zh : MONTHS[hover.qi].en}</div>
                  <div>
                    <b style={{ color: SERIES[0].hex }}>{SERIES[0].values[hover.qi]}</b>{" "}
                    {zh ? SERIES[0].zh : SERIES[0].en}
                  </div>
                  <div>
                    <b style={{ color: SERIES[1].hex }}>{SERIES[1].values[hover.qi]}</b>{" "}
                    {zh ? SERIES[1].zh : SERIES[1].en}
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* ── 数据表卡:三档密度 + sticky 表头 + 数字右对齐 ── */}
          <div className="at-card">
            <p className="at-card-label">
              {zh
                ? `月度明细 · 密度 cellPadding ${sizeNote}px(数字列右对齐)`
                : `Monthly detail · cellPadding ${sizeNote}px (numbers right-aligned)`}
            </p>
            <div className="at-table-wrap" tabIndex={0} role="region" aria-label={zh ? "数据表(可滚动)" : "Data table (scrollable)"}>
              <table className="at-table" data-size={size}>
                <thead>
                  <tr>
                    <th scope="col">{zh ? "月份" : "Month"}</th>
                    <th scope="col" className="at-num" aria-sort={ariaSort}>
                      <button
                        type="button"
                        className="at-sort"
                        onClick={() => setSortDir(sortDir === "asc" ? "desc" : sortDir === "desc" ? null : "asc")}
                      >
                        {zh ? "本年" : "This year"} <span className="at-arrow" aria-hidden="true">↑↓</span>
                      </button>
                    </th>
                    <th scope="col" className="at-num">{zh ? "上年" : "Last year"}</th>
                    <th scope="col" className="at-num">Δ</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.mo.en}>
                      <td>{zh ? r.mo.zh : r.mo.en}</td>
                      <td className="at-num">{r.now}</td>
                      <td className="at-num">{r.prev}</td>
                      <td className="at-num">{r.delta > 0 ? `+${r.delta}` : r.delta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="at-card-label" style={{ fontWeight: 400 }}>
              {zh
                ? "sticky 表头 + 滚动列(Ant scroll.y 口径);行 hover 恒开;数字 tabular-nums 右对齐(AntV)"
                : "Sticky header + scrollable body (Ant scroll.y); row hover always on; tabular-nums right-aligned (AntV)"}
            </p>
          </div>
        </div>
        {/* ── 小倍数点缀:四区域共用 0–100 标度,面板 gap 8px ── */}
        <div className="at-multiples" role="group" aria-label={zh ? "区域小倍数面板(共用 0–100 标度)" : "Region small multiples (shared 0–100 scale)"}>
          {REGIONS.map((r) => {
            const py = (v: number) => 20 - (v / SCALE_MAX) * 18;
            const px = (i: number) => (i / (r.values.length - 1)) * 100;
            return (
              <div className="at-panel" key={r.en}>
                <span className="at-panel-label">
                  <i aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: r.hex, display: "inline-block", marginRight: 4, verticalAlign: 0 }} />
                  {zh ? r.zh : r.en} <b>{r.values[r.values.length - 1]}</b>
                </span>
                <svg viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  <polyline
                    points={r.values.map((v, i) => `${px(i)},${py(v)}`).join(" ")}
                    fill="none"
                    stroke={r.hex}
                    strokeWidth="1.6"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            );
          })}
        </div>
        {/* 密度工具栏:只动 cellPadding 不动字号(Ant Table 三档 cellFontSize 恒 14) */}
        <div className="at-toolbar" role="group" aria-label={zh ? "表格密度 Density" : "Table density"}>
          {SIZES.map((s) => (
            <button key={s.id} type="button" aria-pressed={size === s.id} title={s.en} onClick={() => setSize(s.id)}>
              {s.zh}
            </button>
          ))}
        </div>
        {/* 四层铭牌(mono 元数据纪律;默认值 = 条目 schema 官方默认) */}
        <p className="at-layers" aria-hidden="true">
          <span>
            <b>1</b> table: lg 16 / md 12·8 / sm 8 · sticky + scroll · nums right
          </span>
          <span>
            <b>2</b> axes: grid 0.09 (Grafana) · line #6E7079 · ticks {ticks.length} (nice)
          </span>
          <span>
            <b>3</b> info: legend right · tooltip follow + {TOOLTIP_HIDE_DELAY}ms grace · Esc
          </span>
          <span>
            <b>4</b> multiples: 4 panels · shared 0–{SCALE_MAX} · gap {PANEL_GAP}px
          </span>
        </p>
      </div>
      <style>{css}</style>
    </div>
  );
}
