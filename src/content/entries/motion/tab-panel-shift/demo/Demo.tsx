import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type Position = "top" | "left";
type AxisMode = "follow" | "fixed" | "fade";
type Dir = "right" | "left" | "below" | "above" | "fade";

/** 面板内容全部预载,故方向键采用选中随焦点(APG 自动激活) */
const TABS = [
  {
    key: "overview",
    zh: "概览",
    en: "Overview",
    body: "切换标签时,新面板带着方向位移进场:向右切,自右滑入;向左切,自左滑入。",
    rows: ["位移 60px · 200ms · ease-in-out(Semi 官方值)", "起始透明度 0 → 1", "方向恒沿标签轴"],
  },
  {
    key: "spec",
    zh: "规格",
    en: "Spec",
    body: "四个方向 keyframe 与 Semi 源码一一对应:leftShow / rightShow / topShow / bottomShow。",
    rows: [
      "leftShow:translateX 60px → 0(自右进入)",
      "rightShow:translateX −60px → 0(自左进入)",
      "topShow / bottomShow:translateY ±60px",
    ],
  },
  {
    key: "motion",
    zh: "动效",
    en: "Motion",
    body: "指示条与面板共用同一组时长与曲线;面板内容首帧即在 DOM 中,动画只在视觉层。",
    rows: ["animation-fill-mode: forwards", "延迟 0s", "reduced-motion:位移归零,只剩淡入"],
  },
  {
    key: "keys",
    zh: "键盘",
    en: "Keyboard",
    body: "方向键在标签间漫游并选中随焦点(内容已预载);Home / End 跳首尾。",
    rows: ["← →(横排)/ ↑ ↓(左置)漫游", "Home / End 首尾", "指示条 aria-hidden,选中只由 aria-selected 承载"],
  },
];

/** 进场示意图的坐标系(位移按 0.4 倍缩放绘制) */
const SPEC = { w: 220, h: 100, x: 24, y: 12, rw: 120, rh: 34, k: 0.4 };

interface SpecProps {
  vertical: boolean;
  shifted: boolean;
  distance: number;
  duration: number;
  fade: number;
}

/** 进场示意图:实线框 = 终态,虚线框 = 第 0 帧的起点(纯装饰,aria-hidden) */
function ShiftSpec({ vertical, shifted, distance, duration, fade }: SpecProps) {
  const off = distance * SPEC.k;
  const ox = vertical ? 0 : off;
  const oy = vertical ? off : 0;
  const endLabel = vertical ? "自下滑入" : "自右滑入";
  return (
    <svg className="tp-spec-svg" width={SPEC.w} height={SPEC.h} viewBox={`0 0 ${SPEC.w} ${SPEC.h}`} focusable="false">
      <defs>
        <marker id="tpanel-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 10 5 0 10z" fill="var(--accent)" />
        </marker>
      </defs>
      {shifted && (
        <rect
          x={SPEC.x + ox}
          y={SPEC.y + oy}
          width={SPEC.rw}
          height={SPEC.rh}
          rx={6}
          fill="var(--accent)"
          fillOpacity={fade * 0.3}
          stroke="var(--accent)"
          strokeDasharray="4 3"
        />
      )}
      <rect x={SPEC.x} y={SPEC.y} width={SPEC.rw} height={SPEC.rh} rx={6} fill="var(--surface)" stroke="var(--border-strong)" />
      <text x={SPEC.x + SPEC.rw / 2} y={SPEC.y + SPEC.rh / 2 + 4} textAnchor="middle">
        终态
      </text>
      {shifted && (
        <>
          <line
            x1={vertical ? SPEC.x + SPEC.rw / 2 : SPEC.x + ox}
            y1={vertical ? SPEC.y + oy : SPEC.y + SPEC.rh / 2}
            x2={vertical ? SPEC.x + SPEC.rw / 2 : SPEC.x}
            y2={vertical ? SPEC.y : SPEC.y + SPEC.rh / 2}
            stroke="var(--accent)"
            strokeWidth={1.5}
            markerEnd="url(#tpanel-arrow)"
          />
          <text
            x={vertical ? SPEC.x + SPEC.rw / 2 + 6 : SPEC.x + ox / 2}
            y={vertical ? SPEC.y + oy / 2 + 4 : SPEC.y - 5}
            textAnchor={vertical ? "start" : "middle"}
          >
            {distance}px
          </text>
        </>
      )}
      <text x={SPEC.w - 8} y={SPEC.h - 8} textAnchor="end">
        {shifted ? `${endLabel} · ${duration}ms` : `只淡入 · ${duration}ms`}
      </text>
      <text x={SPEC.w - 8} y={SPEC.h - 22} textAnchor="end">
        opacity {fade.toFixed(2)} → 1
      </text>
    </svg>
  );
}

const css = `
.tp-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 8px; }
@media (max-width: 900px) {
  .tp-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
.tp-frame {
  width: min(560px, 100%); display: flex; flex-direction: column;
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;
}
.tp-stage[data-horizontal="false"] .tp-frame { flex-direction: row; align-items: stretch; }
.tp-list {
  position: relative; display: flex; gap: 2px; margin: 0; padding: 4px 8px; flex-shrink: 0;
  border-bottom: 1px solid var(--border);
}
.tp-stage[data-horizontal="false"] .tp-list {
  flex-direction: column; padding: 8px 4px; min-width: 112px;
  border-bottom: 0; border-right: 1px solid var(--border);
}
/* 窄屏(≤480px):左置标签条没有并排的余地,退成顶部横排;横竖由 data-horizontal 统一驱动 */
@media (max-width: 480px) {
  .tp-stage[data-horizontal="false"] .tp-frame { flex-direction: column; }
  .tp-stage[data-horizontal="false"] .tp-list {
    flex-direction: row; flex-wrap: wrap; padding: 4px 8px; min-width: 0;
    border-bottom: 1px solid var(--border); border-right: 0;
  }
}
.tp-tab {
  border: 0; background: none; cursor: pointer; padding: 8px 14px; border-radius: 8px;
  font-size: 14px; font-family: inherit; color: var(--text-dim); white-space: nowrap;
}
.tp-tab:hover { color: var(--accent-strong); }
.tp-tab[aria-selected="true"] { color: var(--text); font-weight: 650; }
/* 焦点环画在标签上,独立于指示条 */
.tp-tab:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
/* 滑动指示条:装饰,选中只由 aria-selected 承载 */
.tp-ink {
  position: absolute; left: 0; top: 0; width: 0; height: 2px; border-radius: 2px;
  background: var(--accent); pointer-events: none;
  transition: transform var(--tp-duration, 200ms) ease-in-out,
    width var(--tp-duration, 200ms) ease-in-out,
    height var(--tp-duration, 200ms) ease-in-out;
}
.tp-panel { flex: 1; min-height: 176px; margin: 0; padding: 16px 20px; }
.tp-panel:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
@media (min-width: 901px) and (max-height: 700px) {
  .tp-panel { min-height: 140px; }
  .tp-hint { display: none; }
}

/* 面板进场:时长 / 位移 / 起始透明度经 --tp-* 注入;曲线与延迟照 Semi(ease-in-out, 0s) */
.tp-pane { animation: tp-in-fade var(--tp-duration, 200ms) ease-in-out 0s both; }
.tp-pane[data-dir="right"] { animation-name: tp-in-right; }
.tp-pane[data-dir="left"] { animation-name: tp-in-left; }
.tp-pane[data-dir="below"] { animation-name: tp-in-below; }
.tp-pane[data-dir="above"] { animation-name: tp-in-above; }
@keyframes tp-in-right {
  from { opacity: var(--tp-fade, 0); transform: translateX(var(--tp-distance, 60px)); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes tp-in-left {
  from { opacity: var(--tp-fade, 0); transform: translateX(calc(-1 * var(--tp-distance, 60px))); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes tp-in-below {
  from { opacity: var(--tp-fade, 0); transform: translateY(var(--tp-distance, 60px)); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes tp-in-above {
  from { opacity: var(--tp-fade, 0); transform: translateY(calc(-1 * var(--tp-distance, 60px))); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes tp-in-fade {
  from { opacity: var(--tp-fade, 0); transform: none; }
  to { opacity: 1; transform: none; }
}
.tp-title { margin: 0 0 8px; font-size: 15px; font-weight: 650; color: var(--text); }
.tp-body { margin: 0 0 10px; font-size: 13px; line-height: 1.7; color: var(--text-dim); }
.tp-row {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; padding: 6px 10px; border-radius: 6px;
  background: var(--surface-2); color: var(--text-dim); margin-bottom: 6px;
}
.tp-row::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: var(--accent); flex-shrink: 0; }

/* 进场示意图 / 读数 / 底注(窄屏下说明列换到示意图下方) */
.tp-spec {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px;
  width: min(420px, 100%); padding: 8px 10px; box-sizing: border-box;
  border-radius: 10px; background: var(--surface-2); border: 1px solid var(--border);
}
.tp-spec-svg { flex: 0 1 auto; max-width: 100%; display: block; }
.tp-spec-svg text { fill: var(--text-dim); font-size: 10px; font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
.tp-spec-info {
  flex: 1 1 160px; display: flex; flex-direction: column; gap: 2px;
  font-size: 11.5px; line-height: 1.35; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.tp-spec-info strong { color: var(--text); font-weight: 600; }
.tp-spec-sub { color: var(--text-faint); }
.tp-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.tp-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); white-space: nowrap; }
.tp-hint {
  max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6;
  color: var(--text-faint); text-align: left;
}
@media (prefers-reduced-motion: reduce) {
  /* 位移归零:只剩透明度淡入;指示条直落 */
  .tp-pane { animation-name: tp-in-fade !important; }
  .tp-ink { transition: none; }
}
`;

/**
 * 标签面板共享轴过渡演示:position / axis 为 JS 型(订阅 store),
 * distance / duration / fade 为 CSS 型(--tp-distance / --tp-duration / --tp-fade)。
 * 方向判定与 Semi TabPane 同义:follow 档下,新面板从新标签所在一侧进入。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const storeRef = useRef(store);
  storeRef.current = store;
  const [position, setPosition] = useState<Position>(() => store.get("position") as Position);
  const [axisMode, setAxisMode] = useState<AxisMode>(() => store.get("axis") as AxisMode);
  // CSS 型参数只读一份镜像,供进场示意图与读数随面板同步刷新
  const [cssParams, setCssParams] = useState(() => ({
    distance: Number(store.get("distance")),
    duration: Number(store.get("duration")),
    fade: Number(store.get("fade")),
  }));
  const [reduced, setReduced] = useState(false);
  // 窄屏(≤480px)下左置标签条退成顶部横排:轴向随之变横(与 CSS 的 data-horizontal 规则同源)
  const [narrow, setNarrow] = useState(false);
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState<Dir>("fade");
  const [runId, setRunId] = useState(0);
  const [ink, setInk] = useState({ x: 0, size: 0 });
  // V31:布局变化(字体换入 / 容器变宽)后由 ResizeObserver 拨动的重算计数
  const [tick, setTick] = useState(0);

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);

  useEffect(
    () =>
      store.subscribe(() => {
        setPosition(storeRef.current.get("position") as Position);
        setAxisMode(storeRef.current.get("axis") as AxisMode);
        setCssParams({
          distance: Number(storeRef.current.get("distance")),
          duration: Number(storeRef.current.get("duration")),
          fade: Number(storeRef.current.get("fade")),
        });
      }),
    [store],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 480px)");
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const horizontal = position === "top" || narrow;

  // 指示条对齐活动标签(offsetLeft/offsetWidth 不受 transform 影响)。tick:RO 报布局变化后补一次重算
  useEffect(() => {
    const el = tabRefs.current[active];
    if (!el) return;
    setInk(
      horizontal
        ? { x: el.offsetLeft, size: el.offsetWidth }
        : { x: el.offsetTop, size: el.offsetHeight },
    );
  }, [active, horizontal, tick]);

  // V31:布局变化(字体换入 / 容器变宽)不触发 React 状态,指示条会留在旧位——
  // 盯住标签轴与各标签的盒子变化补一次重算(gooey-tabs 同款;无 RO 的环境跳过)
  useEffect(() => {
    const list = listRef.current;
    if (typeof ResizeObserver === "undefined" || !list) return;
    const ro = new ResizeObserver(() => setTick((n) => n + 1));
    ro.observe(list);
    for (const el of tabRefs.current) if (el) ro.observe(el);
    return () => ro.disconnect();
  }, [active, horizontal]);

  /** 进场方向:follow = 从新标签所在一侧;fixed = 恒自右(纵排自下);fade = 不位移 */
  const dirFor = (from: number, to: number, horiz: boolean, axis: AxisMode, rm: boolean): Dir => {
    if (rm || axis === "fade") return "fade";
    const forward = to > from;
    if (axis === "fixed") return horiz ? "right" : "below";
    if (horiz) return forward ? "right" : "left";
    return forward ? "below" : "above";
  };

  const activate = (to: number) => {
    const from = activeRef.current;
    if (to !== from) {
      activeRef.current = to;
      setDir(dirFor(from, to, horizontal, axisMode, reduced));
      setRunId((n) => n + 1);
      setActive(to);
    }
    tabRefs.current[to]?.focus();
  };
  // 示意图恒画「向右 / 向下切」的起点帧(未切换时也画),方向随 axis / reduced-motion 归零
  const specShifted = runId > 0 ? dir !== "fade" : axisMode !== "fade" && !reduced;
  const dirLabel =
    dir === "fade" ? "只淡入" : `自${dir === "right" ? "右" : dir === "left" ? "左" : dir === "below" ? "下" : "上"}滑入`;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="tp-stage" data-horizontal={horizontal} data-rm={reduced}>
        <div className="tp-frame">
          <div
            className="tp-list"
            ref={listRef}
            role="tablist"
            aria-label="详情分区 Detail sections"
            aria-orientation={horizontal ? undefined : "vertical"}
            onKeyDown={(e) => {
              const idx = activeRef.current;
              let target = -1;
              const nextKey = horizontal ? "ArrowRight" : "ArrowDown";
              const prevKey = horizontal ? "ArrowLeft" : "ArrowUp";
              if (e.key === nextKey) target = (idx + 1) % TABS.length;
              else if (e.key === prevKey) target = (idx - 1 + TABS.length) % TABS.length;
              else if (e.key === "Home") target = 0;
              else if (e.key === "End") target = TABS.length - 1;
              if (target >= 0) {
                e.preventDefault();
                activate(target); // 内容已预载 → 选中随焦点(APG 自动激活)
              }
            }}
          >
            {TABS.map((t, i) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`tpanel-tab-${t.key}`}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                aria-selected={i === active}
                aria-controls={`tpanel-panel-${t.key}`}
                tabIndex={i === active ? 0 : -1}
                className="tp-tab"
                onClick={() => activate(i)}
              >
                {t.zh}
              </button>
            ))}
            <span
              className="tp-ink"
              aria-hidden="true"
              style={
                horizontal
                  ? { transform: `translateX(${ink.x}px)`, width: ink.size, top: "auto", bottom: -1 }
                  : { transform: `translateY(${ink.x}px)`, height: ink.size, width: 2, left: "auto", right: -1 }
              }
            />
          </div>
          {TABS.map((t, i) => (
            <div
              key={t.key}
              role="tabpanel"
              id={`tpanel-panel-${t.key}`}
              aria-labelledby={`tpanel-tab-${t.key}`}
              tabIndex={0}
              className="tp-panel"
              hidden={i !== active}
            >
              {i === active && (
                <div
                  key={runId}
                  className="tp-pane"
                  data-dir={runId > 0 ? dir : undefined}
                  onAnimationEnd={(e) => {
                    e.currentTarget.style.animation = "none"; // 动画结束即撤,不留 transform 栈上下文
                  }}
                >
                  <p className="tp-title">
                    {t.zh} {t.en}
                  </p>
                  <p className="tp-body">{t.body}</p>
                  {t.rows.map((r) => (
                    <div key={r} className="tp-row">
                      {r}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="tp-spec" aria-hidden="true">
          <ShiftSpec
            vertical={!horizontal && specShifted}
            shifted={specShifted}
            distance={cssParams.distance}
            duration={cssParams.duration}
            fade={cssParams.fade}
          />
          <div className="tp-spec-info">
            <span>
              上次进场:<strong>{runId > 0 ? dirLabel : "尚未切换"}</strong>
            </span>
            <span className="tp-spec-sub">示意图画的是「向右 / 向下切」:虚线框 = 第 0 帧,实线框 = 终态</span>
          </div>
        </div>
        <div className="tp-readout">
          <span className="tp-tag">方向 {runId > 0 ? dirLabel : "—"}</span>
          <span className="tp-tag">{cssParams.distance}px → 0</span>
          <span className="tp-tag">{cssParams.duration}ms · ease-in-out</span>
          <span className="tp-tag">opacity {cssParams.fade.toFixed(2)} → 1</span>
          {reduced && <span className="tp-tag">RM · 位移归零</span>}
        </div>
        <p className="tp-hint">
          点击标签或用方向键 / Home / End 切换:新面板沿标签轴从新标签所在一侧滑入。指示条是装饰,
          选中只由 aria-selected 承载;prefers-reduced-motion 下位移归零、只保留淡入。
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
