import { useEffect, useState } from "react";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface BpParams {
  system: string;
  viewport: number;
  compare: string;
}

interface Cls {
  name: string;
  /** 该档起始宽度(px;M3 官方单位为 dp) */
  from: number;
  /** 官方页面印出的范围原样 */
  range: string;
}

type Kind = "panes" | "framework" | "columns" | "grid24" | "sizeclass";

interface Sys {
  id: string;
  label: string;
  kind: Kind;
  classes: Cls[];
  cols?: number[];
  gutter?: number[];
  margin?: number[];
  panes?: string[];
}

/**
 * 六家官方断点。数值逐条取自 schema.json sources(2026-12-25 抓取,底稿
 * out/design-study/v28-foundation/research.md §2)。只在图里出现的数值不收:
 * M3 与 Fluent 2 未公布各档列数/槽/边距;Apple 不用像素断点。
 */
/** 六家体系数据工厂:t 只在组件体内可用(M3 panes 里的建议文案含中文) */
const makeSystems = (t: DemoT): Sys[] => [
  {
    id: "m3",
    label: "Material 3",
    kind: "panes",
    classes: [
      { name: "Compact", from: 0, range: "< 600dp" },
      { name: "Medium", from: 600, range: "600–839dp" },
      { name: "Expanded", from: 840, range: "840–1199dp" },
      { name: "Large", from: 1200, range: "1200–1599dp" },
      { name: "Extra-large", from: 1600, range: "1600dp+" },
    ],
    panes: ["1", t("1(推荐)或 2", "1 or 2 (recommended)"), t("1 或 2(推荐)", "1 or 2 (recommended)"), t("1 或 2(推荐)", "1 or 2 (recommended)"), t("1 到 3(推荐)", "1-3 (recommended)")],
  },
  {
    id: "fluent",
    label: "Fluent 2",
    kind: "framework",
    classes: [
      { name: "small", from: 320, range: "320–479" },
      { name: "medium", from: 480, range: "480–639" },
      { name: "large", from: 640, range: "640–1023" },
      { name: "x-large", from: 1024, range: "1024–1365" },
      { name: "xx-large", from: 1366, range: "1366–1919" },
      { name: "xxx-large", from: 1920, range: "1920+" },
    ],
  },
  {
    id: "carbon",
    label: "Carbon",
    kind: "columns",
    cols: [4, 8, 16, 16, 16],
    margin: [0, 16, 16, 16, 24],
    classes: [
      { name: "Small", from: 320, range: "≥ 320px" },
      { name: "Medium", from: 672, range: "≥ 672px" },
      { name: "Large", from: 1056, range: "≥ 1056px" },
      { name: "X-Large", from: 1312, range: "≥ 1312px" },
      { name: "Max", from: 1584, range: "≥ 1584px" },
    ],
  },
  {
    id: "atlassian",
    label: "Atlassian",
    kind: "columns",
    cols: [2, 6, 6, 12, 12, 12],
    gutter: [12, 12, 12, 16, 16, 16],
    margin: [16, 16, 16, 32, 32, 32],
    classes: [
      { name: "xxs", from: 320, range: "320–479px" },
      { name: "xs", from: 480, range: "480–767px" },
      { name: "s", from: 768, range: "768–1023px" },
      { name: "m", from: 1024, range: "1024–1439px" },
      { name: "l", from: 1440, range: "1440–1767px" },
      { name: "xl", from: 1768, range: "1768px+" },
    ],
  },
  {
    id: "antd",
    label: "Ant Design",
    kind: "grid24",
    classes: [
      { name: "xs", from: 0, range: "< 576px" },
      { name: "sm", from: 576, range: "≥ 576px" },
      { name: "md", from: 768, range: "≥ 768px" },
      { name: "lg", from: 992, range: "≥ 992px" },
      { name: "xl", from: 1200, range: "≥ 1200px" },
      { name: "xxl", from: 1600, range: "≥ 1600px" },
      { name: "xxxl", from: 1920, range: "≥ 1920px" },
    ],
  },
  { id: "apple", label: "Apple HIG", kind: "sizeclass", classes: [] },
];

/** 轴的上限(略高于最宽阈值 1920,给最右一档留出可见宽度) */
const AXIS_MAX = 2000;
/** M3 各档官方建议的 pane 数上限(Compact 1 … Extra-large 3) */
const M3_PANES = [1, 2, 2, 2, 3];
/** 示意图画框宽度(px) */
const FRAME_W = 280;

const pct = (v: number) => `${(v / AXIS_MAX) * 100}%`;

/** 当前视口落在哪一档:取起始宽度不大于视口的最后一档 */
function clsAt(sys: Sys, viewport: number): { cls: Cls; index: number } | null {
  let found: Cls | null = null;
  let index = -1;
  sys.classes.forEach((c, i) => {
    if (c.from <= viewport) {
      found = c;
      index = i;
    }
  });
  return found ? { cls: found, index } : null;
}

function caption(t: DemoT, sys: Sys, index: number): string {
  if (sys.kind === "columns" && sys.cols && sys.margin) {
    const cols = sys.cols[index];
    const margin = sys.margin[index];
    if (sys.gutter) return t(`${cols} 列 · 槽 ${sys.gutter[index]}px · 边距 ${margin}px`, `${cols} columns · gutter ${sys.gutter[index]}px · margin ${margin}px`);
    return t(`${cols} 列 · padding 16px · margin ${margin}px`, `${cols} columns · padding 16px · margin ${margin}px`);
  }
  if (sys.kind === "panes") return t(`pane 数(官方建议):${sys.panes?.[index]}`, `Panes (official advice): ${sys.panes?.[index]}`);
  if (sys.kind === "framework") return t("12 列框架为常见做法;各档列数、槽、边距未公布", "12-column framework is common practice; per-class columns, gutters, margins unpublished");
  if (sys.kind === "grid24") return t("24 栅格;槽推荐 (16 + 8n) px;各档 span 自行分配", "24-grid; gutters recommended at (16 + 8n) px; spans assigned per class");
  return t("compact / regular:尺寸类由系统按设备、窗口与多任务状态给出", "compact / regular: the system decides the size class (device, window, multitasking)");
}

function Schematic({ sys, index, viewport }: { sys: Sys; index: number; viewport: number }) {
  const s = FRAME_W / viewport;
  if (sys.kind === "columns" && sys.cols && sys.margin) {
    const cols = sys.cols[index] ?? 0;
    const margin = Math.max(1, (sys.margin[index] ?? 0) * s);
    const gutter = sys.gutter ? (sys.gutter[index] ?? 0) * s : 0;
    return (
      <div className="brk-frame" style={{ padding: `0 ${margin}px` }}>
        <div className="brk-cols" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: `${gutter}px` }}>
          {Array.from({ length: cols }, (_, i) => (
            <span key={i} className={"brk-col" + (i % 2 ? " brk-col-alt" : "")} />
          ))}
        </div>
      </div>
    );
  }
  if (sys.kind === "panes") {
    const n = M3_PANES[index] ?? 1;
    return (
      <div className="brk-frame">
        <div className="brk-cols" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: "6px" }}>
          {Array.from({ length: n }, (_, i) => (
            <span key={i} className="brk-col brk-pane" />
          ))}
        </div>
      </div>
    );
  }
  if (sys.kind === "framework") {
    return (
      <div className="brk-frame">
        <div className="brk-cols brk-cols-dash" style={{ gridTemplateColumns: "repeat(12, minmax(0, 1fr))", gap: "2px" }}>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="brk-col brk-col-dash" />
          ))}
        </div>
      </div>
    );
  }
  if (sys.kind === "grid24") {
    return (
      <div className="brk-frame" style={{ padding: "0 8px" }}>
        <div className="brk-cols" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))", gap: "2px" }}>
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} className={"brk-col" + (i % 2 ? " brk-col-alt" : "")} />
          ))}
        </div>
      </div>
    );
  }
  return <div className="brk-frame brk-frame-hatch" />;
}

const css = `
.brk-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; padding: 48px 16px 12px; overflow: hidden; font-size: 11px; color: var(--text); }
.brk-top { display: flex; align-items: center; gap: 8px; height: 44px; flex: none; }
.brk-top > span:first-child { color: var(--text-dim); white-space: nowrap; }
.brk-top input { flex: 1; min-width: 0; height: 44px; margin: 0; accent-color: var(--accent); }
.brk-top .brk-vpval { min-width: 46px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 600; }
.brk-ruler { position: relative; flex: none; }
.brk-band { position: relative; height: 62px; }
.brk-seg { position: absolute; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; gap: 1px; padding: 0 6px; overflow: hidden; white-space: nowrap; border-right: 1px solid var(--border-strong); background: var(--fill-1); }
.brk-seg:nth-child(even) { background: var(--fill-2); }
.brk-seg b { font-size: 11px; }
.brk-seg span { font-size: 10px; color: var(--text-dim); }
.brk-seg.brk-narrow span { display: none; }
.brk-seg.brk-narrow b { font-size: 10px; }
.brk-seg.brk-active { background: var(--accent); }
.brk-seg.brk-active b, .brk-seg.brk-active span { color: var(--bg); }
.brk-frame-hatch { background: repeating-linear-gradient(135deg, var(--fill-1) 0 6px, var(--fill-2) 6px 12px); }
.brk-hatch { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient(135deg, var(--fill-1) 0 6px, var(--fill-2) 6px 12px); }
.brk-lanes { display: flex; flex-direction: column; gap: 2px; margin-top: 4px; }
.brk-lane { display: grid; grid-template-columns: 84px 1fr; align-items: center; gap: 6px; height: 15px; color: var(--text-dim); }
.brk-lane-name { font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.brk-lane-track { position: relative; height: 100%; border-bottom: 1px solid var(--border); }
.brk-lane-track i { position: absolute; top: 0; bottom: 0; width: 1px; background: currentColor; }
.brk-lane.brk-active { color: var(--accent); }
.brk-lane.brk-active .brk-lane-name { color: var(--text); font-weight: 600; }
.brk-axis { position: relative; height: 16px; margin-top: 2px; color: var(--text-dim); font-size: 10px; font-variant-numeric: tabular-nums; }
.brk-axis span { position: absolute; top: 0; transform: translateX(-50%); }
.brk-axis span:first-child { transform: none; }
.brk-axis span:last-child { transform: translateX(-100%); }
.brk-marker { position: absolute; top: -4px; bottom: -2px; width: 2px; margin-left: -1px; background: var(--text); pointer-events: none; }
.brk-marker span { position: absolute; top: -15px; left: 4px; font-size: 10px; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--text); white-space: nowrap; }
.brk-marker.brk-right span { left: auto; right: 4px; }
.brk-bottom { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 14px; }
.brk-schem { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 0; border: 1px dashed var(--border); border-radius: var(--radius-m); padding: 8px; overflow: hidden; }
.brk-frame { box-sizing: border-box; width: min(${FRAME_W}px, 100%); height: 104px; border: 1px solid var(--border-strong); background: var(--surface); display: flex; align-items: stretch; }
.brk-cols { flex: 1; min-width: 0; display: grid; }
.brk-col { background: var(--accent-dim); border-radius: 2px; }
.brk-col-alt { background: var(--fill-2); }
.brk-col-dash { background: none; border: 1px dashed var(--accent-dim); }
.brk-pane { border-radius: var(--radius-s); }
.brk-cap { font-size: 10px; color: var(--text-dim); text-align: center; }
.brk-readout { display: flex; flex-direction: column; gap: 4px; min-height: 0; overflow: hidden; }
.brk-readout > b { font-size: 12px; }
.brk-readout ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; font-variant-numeric: tabular-nums; }
.brk-readout li { display: grid; grid-template-columns: 84px 1fr; gap: 6px; padding: 1px 6px; border-radius: var(--radius-s); }
.brk-readout li span:last-child { color: var(--text-dim); }
.brk-readout li.brk-active { background: var(--fill-2); }
.brk-readout li.brk-active span { color: var(--text); font-weight: 600; }
.brk-note { color: var(--text-dim); }
.brk-stage { animation: brk-in 0.4s ease-out both; }
@keyframes brk-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .brk-stage { animation: none; } }
/* 画布下限(窄屏档舞台画布,见 global.css「窄屏档的演示舞台」):0–2000px 的轴、六条对照道与底部
   「示意图 | 读数」并排是横向构图——手机档 294 宽的舞台里读数整列落到舞台外;不压扁,舞台横向可拖。
   单栏档(≤900px)舞台没有定高、只保底 320px,底部那行连说明要 500px 才放得下 */
.demo-stage { --stage-min-width: 560px; }
@media (max-width: 900px) { .demo-stage { min-height: 500px; } }
`;

/**
 * 断点对照演示:一条 0–2000px 的轴,所选体系的各档画成色带,视口标线停在 viewport 上;
 * 开启对照时下方并排六条阈值轨道;底部是所选体系当前档的示意图与「六家各归哪一档」读数。
 * system/viewport/compare 均订阅 store;无 transition。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const systems = makeSystems(t);
  const read = (): BpParams => ({
    system: store.get("system") as string,
    viewport: store.get("viewport") as number,
    compare: store.get("compare") as string,
  });
  const [p, setP] = useState<BpParams>(read);

  useEffect(
    () =>
      store.subscribe(() => {
        setP(read());
      }),
    [store],
  );

  const sys = systems.find((s) => s.id === p.system) ?? systems[0];
  const viewport = Math.min(AXIS_MAX, Math.max(0, p.viewport));
  const hit = clsAt(sys, viewport);
  const compare = p.compare === "on";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="brk-stage">
        <div className="brk-top">
          <span>{t("视口宽度 viewport", "Viewport width")}</span>
          <input
            type="range"
            min={320}
            max={1920}
            step={1}
            value={viewport}
            aria-label={t("视口宽度(像素)", "Viewport width (px)")}
            onChange={(e) => store.set("viewport", Number(e.target.value))}
          />
          <span className="brk-vpval">{viewport}px</span>
        </div>
        <div className="brk-ruler">
          <div className="brk-band" aria-hidden="true">
            {sys.classes.length === 0 ? (
              <div className="brk-hatch">
                <span>{t("compact ↔ regular:由系统给出,无固定阈值", "compact ↔ regular: set by the system, no fixed thresholds")}</span>
              </div>
            ) : (
              sys.classes.map((c, i) => {
                const to = sys.classes[i + 1]?.from ?? AXIS_MAX;
                const narrow = (to - c.from) / AXIS_MAX < 0.07;
                return (
                  <div
                    key={c.name}
                    className={
                      "brk-seg" +
                      (narrow ? " brk-narrow" : "") +
                      (hit && hit.index === i ? " brk-active" : "")
                    }
                    style={{ left: pct(c.from), width: `calc(${pct(to)} - ${pct(c.from)})` }}
                  >
                    <b>{c.name}</b>
                    <span>{c.range}</span>
                  </div>
                );
              })
            )}
          </div>
          {compare && (
            <div className="brk-lanes" aria-hidden="true">
              {systems.map((s) => (
                <div key={s.id} className={"brk-lane" + (s.id === sys.id ? " brk-active" : "")}>
                  <span className="brk-lane-name">{s.label}</span>
                  <span className="brk-lane-track">
                    {s.classes.map((c) => (
                      <i key={c.name} style={{ left: pct(c.from) }} />
                    ))}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="brk-axis" aria-hidden="true">
            {[0, 400, 800, 1200, 1600, 2000].map((t) => (
              <span key={t} style={{ left: pct(t) }}>
                {t}
              </span>
            ))}
          </div>
          <div className={"brk-marker" + (viewport > 1700 ? " brk-right" : "")} style={{ left: pct(viewport) }} aria-hidden="true">
            <span>{viewport}px</span>
          </div>
        </div>
        <div className="brk-bottom">
          <div className="brk-schem" aria-hidden="true">
            <Schematic sys={sys} index={hit ? hit.index : 0} viewport={viewport} />
            <span className="brk-cap">{caption(t, sys, hit ? hit.index : 0)}</span>
          </div>
          <div className="brk-readout">
            <b>{t(`在 ${viewport}px 处,六家各归哪一档`, `At ${viewport}px, where each system lands`)}</b>
            <ul>
              {systems.map((s) => {
                const h = clsAt(s, viewport);
                return (
                  <li key={s.id} className={s.id === sys.id ? "brk-active" : ""}>
                    <span>{s.label}</span>
                    <span>{h ? `${h.cls.name} · ${h.cls.range}` : t("尺寸类随设备,无像素断点", "Size classes follow the device — no pixel breakpoints")}</span>
                  </li>
                );
              })}
            </ul>
            <span className="brk-note">{t("同一宽度,六家给出不同答案;两套体系的断点不能混用。", "Same width, different answers; the systems' breakpoints must not be mixed.")}</span>
          </div>
        </div>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
