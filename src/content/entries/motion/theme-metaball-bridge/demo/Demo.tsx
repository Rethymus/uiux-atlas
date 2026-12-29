import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface BridgeParams {
  handleLenRate: number;
  v: number;
  maxDistFactor: number;
  duration: number;
}

type ThemeName = "dark" | "light";
interface Vec {
  x: number;
  y: number;
}

/** 固定几何:大圆在前(varun 移植版按 radius1 为大圆设计,原文不做半径交换,见 §2.1) */
const R1 = 64;
const R2 = 34;
/** 出航目标距离 = 断膜距离 + 出航余量:保证飞行途中必然越过得膜阈值(断裂可见) */
const OVERSHOOT = 44;
/** 拖拽松手回巢时长(demo 副交互;切换钮主动画时长走 duration 参数) */
const HOME_MS = 300;

/**
 * 缓动曲线 cubic-bezier(0.3, 0, 0.2, 1) —— 调研 20§6.3 记录的液块曲线。
 * JS 逐帧驱动进度需在本地求解:x(t) 三次多项式先二分反解 t,再取 y(t)。
 */
function makeCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i += 1) {
      const v = sampleX(t);
      if (Math.abs(v - x) < 1e-5) break;
      if (v < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return sampleY(t);
  };
}
const ease = makeCubicBezier(0.3, 0, 0.2, 1);

function dist(a: Vec, b: Vec): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
/** 从 from 指向 to 的方向角(对应原文 angle(center2, center1) 的语义) */
function angleTo(from: Vec, to: Vec): number {
  return Math.atan2(to.y - from.y, to.x - from.x);
}
function at(origin: Vec, a: number, r: number): Vec {
  return { x: origin.x + r * Math.cos(a), y: origin.y + r * Math.sin(a) };
}
function fmt(n: number): string {
  return n.toFixed(2);
}

/**
 * SATO Hiroyuki metaball 公式(varun.ca/metaballs 移植版逐字,调研 20§2.1;
 * 2026-11-28 重抓原文复核一致)。与原文唯一差异:maxDist 的 r2 系数由 demo 参数
 * maxDistFactor 注入(原文固定 2.5,默认值不变)。
 */
function metaball(
  radius1: number,
  radius2: number,
  center1: Vec,
  center2: Vec,
  handleLenRate: number,
  v: number,
  maxDistFactor: number,
): string {
  const HALF_PI = Math.PI / 2;
  const d = dist(center1, center2);
  // 原式:maxDist = radius1 + radius2 * 2.5 —— 超过即脱膜返回空 path
  const maxDist = radius1 + radius2 * maxDistFactor;
  if (radius1 === 0 || radius2 === 0) return "";
  if (d > maxDist) return "";
  if (d <= Math.abs(radius1 - radius2)) return "";
  let u1: number;
  let u2: number;
  if (d < radius1 + radius2) {
    // 余弦定理求切点角(原文逐字)
    u1 = Math.acos((radius1 * radius1 + d * d - radius2 * radius2) / (2 * radius1 * d));
    u2 = Math.acos((radius2 * radius2 + d * d - radius1 * radius1) / (2 * radius2 * d));
  } else {
    u1 = 0;
    u2 = 0;
  }
  const angle1 = angleTo(center1, center2);
  const angle2 = Math.acos((radius1 - radius2) / d);
  // 切点角按 v 在 [u, 公切角] 区间内插值(原文逐字)
  const angle1a = angle1 + u1 + (angle2 - u1) * v;
  const angle1b = angle1 - u1 - (angle2 - u1) * v;
  const angle2a = angle1 + Math.PI - u2 - (Math.PI - u2 - angle2) * v;
  const angle2b = angle1 - Math.PI + u2 + (Math.PI - u2 - angle2) * v;
  const p1a = at(center1, angle1a, radius1);
  const p1b = at(center1, angle1b, radius1);
  const p2a = at(center2, angle2a, radius2);
  const p2b = at(center2, angle2b, radius2);
  // 控制柄长(原文逐字):随重叠收缩
  const totalRadius = radius1 + radius2;
  const d2Base = Math.min(v * handleLenRate, dist(p1a, p2a) / totalRadius);
  const d2 = d2Base * Math.min(1, (d * 2) / totalRadius);
  const r1 = radius1 * d2;
  const r2 = radius2 * d2;
  const h1 = at(p1a, angle1a - HALF_PI, r1);
  const h2 = at(p2a, angle2a + HALF_PI, r2);
  const h3 = at(p2b, angle2b - HALF_PI, r2);
  const h4 = at(p1b, angle1b + HALF_PI, r1);
  // 原文:large-arc flag = d > radius1 —— 圆心距越过半径 1 时圆 2 上的弧改走长弧
  const escaped = d > radius1;
  return [
    `M ${fmt(p1a.x)} ${fmt(p1a.y)}`,
    `C ${fmt(h1.x)} ${fmt(h1.y)} ${fmt(h2.x)} ${fmt(h2.y)} ${fmt(p2a.x)} ${fmt(p2a.y)}`,
    `A ${radius2} ${radius2} 0 ${escaped ? 1 : 0} 0 ${fmt(p2b.x)} ${fmt(p2b.y)}`,
    `C ${fmt(h3.x)} ${fmt(h3.y)} ${fmt(h4.x)} ${fmt(h4.y)} ${fmt(p1b.x)} ${fmt(p1b.y)}`,
  ].join(" ");
}

const css = `
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.mb-stage {
  position: absolute; inset: 0; overflow: hidden;
  --mb-bg-dark: #12161f;
  --mb-bg-light: #eef1f6;
  --mb-fg-dark: #e8ecf4;
  --mb-fg-light: #1b2230;
  --mb-line-dark: rgba(255, 255, 255, 0.16);
  --mb-line-light: rgba(15, 23, 42, 0.16);
  --mb-panel-dark: rgba(255, 255, 255, 0.06);
  --mb-panel-light: rgba(15, 23, 42, 0.05);
  /* 液体色 = demo 设计值:两主题下都对舞台底色高对比(膜与圆同色才读作一体) */
  --mb-liquid-dark: #d8e4f6;
  --mb-liquid-light: #26324a;
  background: var(--mb-bg-dark);
  color: var(--mb-fg-dark);
}
.mb-stage[data-fx-theme="light"] {
  background: var(--mb-bg-light);
  color: var(--mb-fg-light);
}
.mb-stage[data-fx-theme="dark"] { --mb-liquid: var(--mb-liquid-dark); --mb-line: var(--mb-line-dark); --mb-panel: var(--mb-panel-dark); }
.mb-stage[data-fx-theme="light"] { --mb-liquid: var(--mb-liquid-light); --mb-line: var(--mb-line-light); --mb-panel: var(--mb-panel-light); }
.mb-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.mb-membrane, .mb-drop { fill: var(--mb-liquid); }
.mb-drop-child { cursor: grab; touch-action: none; }
.mb-drop-child:active { cursor: grabbing; }
.mb-page {
  position: absolute; left: 16px; right: 16px; bottom: 14px;
  display: flex; flex-direction: column; gap: 8px; align-items: flex-start;
  pointer-events: none;
}
.mb-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.mb-chips { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; font-variant-numeric: tabular-nums; }
.mb-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--mb-line); background: var(--mb-panel); }
.mb-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.75; text-align: left; }
.mb-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--mb-line); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--mb-panel); color: inherit;
}
.mb-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;

/**
 * 液滴连接桥演示:大圆(主液滴)+ 小圆(子液滴)+ 一条 metaball 连接膜,三元素同色。
 * handleLenRate / v / maxDistFactor / duration 为 JS 型参数——订阅 store 后驱动:
 * - 膜 path 每帧用 SATO/varun 公式重算(公式逐字见上方 metaball(),调研 20§2.1);
 * - 切换钮:子液滴出航(膜拉细→断)→ 悬停(断膜可见)→ 归位(膜重接),主题在周期
 *   完成瞬间原子提交,data-fx-duration 与该周期一致;
 * - 拖拽(Pointer Events):膜实时跟随,松手超出 maxDist 回巢重接;
 * - 动画进行中再次点击:旧过渡立即收尾(commit)、新过渡完整播放,不停在半途;
 * - prefers-reduced-motion:瞬时落位(时长视作 0),拖拽松手瞬时跳回。
 * 断裂瞬间膜 path 直接置空——绝不做两段拓扑不同 path 间的补间(spike 20a S7)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): BridgeParams => ({
    handleLenRate: store.get("handleLenRate") as number,
    v: store.get("v") as number,
    maxDistFactor: store.get("maxDistFactor") as number,
    duration: store.get("duration") as number,
  });
  const [params, setParams] = useState<BridgeParams>(readParams);
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [reduced, setReduced] = useState(false);

  const paramsRef = useRef(params);
  paramsRef.current = params;
  const themeRef = useRef<ThemeName>("dark");
  const reducedRef = useRef(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const parentRef = useRef<SVGCircleElement>(null);
  const childRef = useRef<SVGCircleElement>(null);
  const membraneRef = useRef<SVGPathElement>(null);
  const dChipRef = useRef<HTMLSpanElement>(null);
  const linkChipRef = useRef<HTMLSpanElement>(null);

  interface Layout {
    w: number;
    h: number;
    parent: Vec;
    dock: Vec;
    target: Vec;
  }
  const layoutRef = useRef<Layout>({ w: 640, h: 400, parent: { x: 230, y: 220 }, dock: { x: 352, y: 220 }, target: { x: 460, y: 130 } });
  const childPosRef = useRef<Vec>({ x: 352, y: 220 });
  /** 进行中的 rAF 过渡:flip=切换钮飞行(完成时提交主题);homing=拖拽松手回巢 */
  const runRef = useRef<{ raf: number; target: ThemeName; flip: boolean } | null>(null);
  const dragRef = useRef<number | null>(null);

  const maxDistNow = () => R1 + R2 * paramsRef.current.maxDistFactor;

  /** 依当前子液滴位置重绘膜/圆/读数(直接写属性,不走 React 渲染) */
  const draw = () => {
    const child = childPosRef.current;
    const parent = layoutRef.current.parent;
    if (childRef.current) {
      childRef.current.setAttribute("cx", String(child.x));
      childRef.current.setAttribute("cy", String(child.y));
    }
    const p = paramsRef.current;
    const d = dist(parent, child);
    if (membraneRef.current) {
      membraneRef.current.setAttribute(
        "d",
        metaball(R1, R2, parent, child, p.handleLenRate, p.v, p.maxDistFactor),
      );
    }
    if (dChipRef.current) dChipRef.current.textContent = String(Math.round(d));
    if (linkChipRef.current) {
      linkChipRef.current.textContent = d > maxDistNow() ? t("已断膜 broken", "broken") : t("膜连接 bridged", "bridged");
    }
  };

  /** 量测舞台并落位:父圆固定,停靠位与出航目标按断膜距离推导 */
  const layoutStage = () => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    if (!stage || !svg) return;
    const rect = stage.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const parent: Vec = { x: Math.round(w * 0.36), y: Math.round(h * 0.55) };
    const dock: Vec = { x: parent.x + R1 + R2 + 24, y: parent.y };
    const leg = maxDistNow() + OVERSHOOT;
    const target: Vec = {
      x: Math.min(parent.x + leg * Math.SQRT1_2, w - R2 - 8),
      y: Math.max(parent.y - leg * Math.SQRT1_2, R2 + 8),
    };
    layoutRef.current = { w, h, parent, dock, target };
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    if (parentRef.current) {
      parentRef.current.setAttribute("cx", String(parent.x));
      parentRef.current.setAttribute("cy", String(parent.y));
    }
  };

  /** 主题落定 + 子液滴归位(一次性原子提交,界面永不停在半途) */
  const commit = (t: ThemeName) => {
    themeRef.current = t;
    setTheme(t);
    childPosRef.current = { ...layoutRef.current.dock };
    draw();
  };

  /** 进行中的过渡立即收尾:取消 rAF、液滴落位、飞行类过渡提交主题——绝不停在半途 */
  const finishNow = () => {
    const run = runRef.current;
    if (!run) return;
    cancelAnimationFrame(run.raf);
    runRef.current = null;
    if (run.flip) commit(run.target);
    else {
      childPosRef.current = { ...layoutRef.current.dock };
      draw();
    }
  };

  /** 切换钮主动画:出航(膜拉细→断)→ 悬停 → 归位(膜重接),完成瞬间提交主题 */
  const startFlight = (target: ThemeName) => {
    const from = { ...childPosRef.current };
    const far = layoutRef.current.target;
    const dock = layoutRef.current.dock;
    const dur = Math.max(1, paramsRef.current.duration);
    const started = performance.now();
    const run = { raf: 0, target, flip: true };
    runRef.current = run;
    const lerp = (a: Vec, b: Vec, t: number): Vec => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const frame = (now: number) => {
      const t = Math.min(1, (now - started) / dur);
      if (t < 0.45) childPosRef.current = lerp(from, far, ease(t / 0.45));
      else if (t < 0.6) childPosRef.current = far;
      else childPosRef.current = lerp(far, dock, ease((t - 0.6) / 0.4));
      draw();
      if (t >= 1) {
        runRef.current = null;
        commit(target);
        return;
      }
      run.raf = requestAnimationFrame(frame);
    };
    run.raf = requestAnimationFrame(frame);
  };

  /** 拖拽松手回巢(副交互,固定 300ms;reduced-motion 直接跳回) */
  const startHome = () => {
    if (reducedRef.current) {
      childPosRef.current = { ...layoutRef.current.dock };
      draw();
      return;
    }
    const from = { ...childPosRef.current };
    const dock = layoutRef.current.dock;
    const started = performance.now();
    const run = { raf: 0, target: themeRef.current, flip: false };
    runRef.current = run;
    const frame = (now: number) => {
      const t = Math.min(1, (now - started) / HOME_MS);
      childPosRef.current = { x: from.x + (dock.x - from.x) * ease(t), y: from.y + (dock.y - from.y) * ease(t) };
      draw();
      if (t >= 1) {
        runRef.current = null;
        return;
      }
      run.raf = requestAnimationFrame(frame);
    };
    run.raf = requestAnimationFrame(frame);
  };

  const onToggle = () => {
    finishNow();
    const target: ThemeName = themeRef.current === "dark" ? "light" : "dark";
    if (reducedRef.current || paramsRef.current.duration <= 0) {
      commit(target);
      return;
    }
    startFlight(target);
  };

  const moveChildTo = (clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    childPosRef.current = { x: clientX - rect.left, y: clientY - rect.top };
    draw();
  };

  const onChildPointerDown = (e: React.PointerEvent<SVGCircleElement>) => {
    finishNow();
    dragRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveChildTo(e.clientX, e.clientY);
  };
  const onChildPointerMove = (e: React.PointerEvent<SVGCircleElement>) => {
    if (dragRef.current !== e.pointerId) return;
    moveChildTo(e.clientX, e.clientY);
  };
  const onChildPointerUp = (e: React.PointerEvent<SVGCircleElement>) => {
    if (dragRef.current !== e.pointerId) return;
    dragRef.current = null;
    if (dist(layoutRef.current.parent, childPosRef.current) > maxDistNow()) startHome();
  };

  // 参数面板 → demo:任一参数改动即时生效(膜的公式参数逐帧读取最新值)
  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
        if (!runRef.current) draw();
      }),
    // readParams/draw 依赖 store 与 ref,以本 effect 为准
    [store],
  );

  // prefers-reduced-motion:reduce → 时长视作 0,点击瞬时完成
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedRef.current = mq.matches;
      setReduced(mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 挂载/卸载:量测落位 + 停靠;resize 中断进行中的过渡(S8:resize 等价直切)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    layoutStage();
    childPosRef.current = { ...layoutRef.current.dock };
    draw();
    const ro = new ResizeObserver(() => {
      layoutStage();
      finishNow();
      if (dragRef.current === null) childPosRef.current = { ...layoutRef.current.dock };
      draw();
    });
    ro.observe(stage);
    return () => {
      ro.disconnect();
      if (runRef.current) cancelAnimationFrame(runRef.current.raf);
    };
    // layoutStage/finishNow/draw 依赖 ref,以本 effect 为准
  }, []);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        ref={stageRef}
        className="mb-stage"
        data-fx-stage=""
        data-fx-theme={theme}
        data-fx-duration={reduced ? "0" : String(Math.max(0, Math.round(params.duration)))}
      >
        <svg ref={svgRef} className="mb-svg" aria-hidden="true" focusable="false">
          <path ref={membraneRef} className="mb-membrane" />
          <circle ref={parentRef} className="mb-drop" r={R1} />
          <circle
            ref={childRef}
            className="mb-drop mb-drop-child"
            r={R2}
            onPointerDown={onChildPointerDown}
            onPointerMove={onChildPointerMove}
            onPointerUp={onChildPointerUp}
            onPointerCancel={onChildPointerUp}
          />
        </svg>
        <div className="mb-page">
          <p className="mb-title">{t("液滴连接桥 Metaball Bridge", "Metaball Bridge")}</p>
          <div className="mb-chips" aria-hidden="true">
            <span className="mb-chip">r1 {R1}px</span>
            <span className="mb-chip">r2 {R2}px</span>
            <span className="mb-chip">handleLenRate {params.handleLenRate}</span>
            <span className="mb-chip">v {params.v}</span>
            <span className="mb-chip">maxDist {Math.round(maxDistNow())}px</span>
            <span className="mb-chip">
              d <span ref={dChipRef}>—</span>px
            </span>
            <span className="mb-chip" ref={linkChipRef}>
              —
            </span>
          </div>
          <p className="mb-note">
            {t(
              "小液滴可直接拖拽:靠近主液滴时膜颈融合,拉远超过 maxDist 即断裂 / Drag the small droplet: the membrane neck fuses on approach and snaps past maxDist. Click again mid-flight — the old run finishes instantly, the new one plays in full.",
              "Drag the small droplet: the membrane neck fuses on approach and snaps past maxDist. Click again mid-flight — the old run finishes instantly, the new one plays in full.",
            )}
          </p>
        </div>
        <button type="button" className="mb-toggle" data-fx-toggle onClick={onToggle}>
          {t("切换主题 Toggle", "Toggle")}
        </button>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
