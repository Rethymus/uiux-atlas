import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

interface TabDef {
  key: string;
  zh: string;
  en: string;
  body: { zh: string; en: string };
}

interface Rect {
  x: number;
  w: number;
}

interface MotionState extends Rect {
  o: number;
}

interface LineParams {
  duration: number;
  easing: [number, number, number, number];
  morph: string;
  engine: string;
  settle: string;
}

/** Coyier 原文示例导航的变体:标签长短不一,才看得出 left/width 同时变化 */
const TABS: TabDef[] = [
  {
    key: "home",
    zh: "首页",
    en: "Home",
    body: {
      zh: "当前项即「巢」:指针离开导航后,指示线动画回 origLeft/origWidth(原文默认行为)。",
      en: "The current item is the nest: once the pointer leaves the nav the line animates back to origLeft/origWidth (the original default).",
    },
  },
  {
    key: "guides",
    zh: "指南",
    en: "Guides",
    body: {
      zh: "悬停其它项只是「预览」:线以 40% 透明度滑过去,不改变任何选中状态。",
      en: "Hovering another item is only a preview: the line slides over at 40% opacity without changing any selection state.",
    },
  },
  {
    key: "components",
    zh: "组件库",
    en: "Component library",
    body: {
      zh: "指示线由 JS 注入、绝对定位在链接层之下,pointer-events: none——悬到线上也不会振荡。",
      en: "The line is injected by JS, absolutely positioned beneath the link layer with pointer-events: none — hovering it never oscillates.",
    },
  },
  {
    key: "principles",
    zh: "设计原则",
    en: "Design principles",
    body: {
      zh: "点击或方向键换项:新项成为巢;选中语义由 aria-selected 承载,线只是装饰层。",
      en: "Click or use arrow keys to switch: the new item becomes the nest; selection is carried by aria-selected, the line is decoration only.",
    },
  },
  {
    key: "about",
    zh: "关于",
    en: "About",
    body: {
      zh: "三片式渲染:两端帽 translateX、中段 scaleX,只动 transform/opacity,圆角端帽不变形。",
      en: "Three-slice rendering: two end caps on translateX and a core on scaleX — transform/opacity only, rounded caps never distort.",
    },
  },
];

/** 中段基础宽度(px):实际宽度 = scaleX × 该值(实现常量,无官方含义) */
const CORE_BASE = 100;
/** lerp 档的逐帧插值系数 = 站内 motion/magnetic-hover 默认 lerp(补研 12§5 片段值,非官方) */
const LERP = 0.15;
/** pill 型上下内缩(px,演示值) */
const PILL_INSET = 8;

const css = `
.ml-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 20px; }
@media (max-width: 900px) {
  .ml-stage { position: static; padding: var(--plate-h, 40px) 12px 12px; }
}
.ml-bar {
  width: min(640px, 100%);
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}
.ml-nav {
  position: relative;
  display: flex; align-items: stretch; gap: 4px;
  padding: 0 8px; margin: 0;
  overflow-x: auto; scrollbar-width: none;
}
.ml-nav::-webkit-scrollbar { display: none; }
.ml-nav[data-morph="underline"] { border-bottom: 1px solid var(--border-strong); padding-bottom: 2px; }
.ml-tab {
  position: relative; z-index: 2; flex: 0 0 auto;
  border: 0; background: none; cursor: pointer;
  padding: 10px 12px; font-size: 14px; font-family: inherit; font-weight: 500;
  color: var(--text-dim); white-space: nowrap; border-radius: 8px;
}
.ml-tab:hover { color: var(--text); }
.ml-tab[aria-selected="true"] { color: var(--text); font-weight: 650; }
/* 焦点环不在此覆盖:沿用 global.css 的 :focus-visible(2px accent + offset 1px),
   画在标签元素上、叠在指示线之上,与线的动画互不相干 */
.ml-line {
  position: absolute; left: 0; top: 0; width: 0; height: 0;
  z-index: 1; pointer-events: none;
}
.ml-nav[data-morph="underline"] .ml-line { top: auto; bottom: 0; height: var(--ml-thickness, 2px); }
.ml-nav[data-morph="pill"] .ml-line { top: ${PILL_INSET}px; bottom: ${PILL_INSET}px; height: auto; }
/* 首次测量落位前不可见,避免 0 宽残影 */
.ml-line:not([data-ready="true"]) { visibility: hidden; }
.ml-line[data-preview="true"] { opacity: var(--ml-hover-opacity, 0.4); }
.ml-line[data-preview="false"] { opacity: 1; }
.ml-core, .ml-cap { position: absolute; top: 0; left: 0; background: var(--ml-color, #fe4902); will-change: transform; }
.ml-core { width: ${CORE_BASE}px; height: 100%; transform-origin: left center; }
.ml-cap { width: var(--ml-cap, 2px); height: var(--ml-cap, 2px); }
/* pill 型端帽为正圆;underline 型端帽为方块(线端平齐) */
.ml-nav[data-morph="pill"] .ml-cap { border-radius: 50%; }
.ml-panel { padding: 14px 20px 16px; min-height: 92px; }
.ml-panel h4 { margin: 0 0 6px; font-size: 15px; font-weight: 650; }
.ml-panel p { margin: 0; font-size: 13px; line-height: 1.7; color: var(--text-dim); }
.ml-readout { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.ml-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.ml-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
@media (prefers-reduced-motion: reduce) {
  .ml-line, .ml-core, .ml-cap { transition: none !important; }
}
`;

/**
 * 指针跟随滑移指示器(magic line):一枚常驻指示线在导航项间滑移——悬停预览、离开回巢。
 * - thickness / color / hoverOpacity 为 CSS 变量型(--ml-thickness / --ml-color / --ml-hover-opacity);
 *   duration / easing / morph / engine / settle 为 JS 型(订阅 store 消费);
 * - 位置与宽度用 offsetLeft/offsetWidth 测量;ResizeObserver 盯标签与线本身,
 *   字体加载或容器变化后重算(原文只处理了导航条自身居中偏移的 resize,按项宽重算列为配方补丁);
 * - 只动 transform/opacity:两端帽 translateX、中段 scaleX(圆角端帽不随宽度变形);
 * - engine=transition:目标交给 CSS 过渡(中断从当前值续接);engine=lerp:单 rAF 逐帧插值,到点停帧;
 * - ARIA:APG Tabs(tablist/tab/tabpanel + aria-selected),roving tabindex + 方向键/Home/End;
 *   面板内容预载 → 选中随焦点(自动激活);指示线 aria-hidden 且 pointer-events:none。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = (): LineParams => ({
    duration: store.get("duration") as number,
    easing: store.get("easing") as [number, number, number, number],
    morph: store.get("morph") as string,
    engine: store.get("engine") as string,
    settle: store.get("settle") as string,
  });
  const [params, setParams] = useState<LineParams>(readParams);
  const [selected, setSelected] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [canHover, setCanHover] = useState(true);
  const [readout, setReadout] = useState({ idx: 0, left: 0, width: 0, preview: false });

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lineRef = useRef<HTMLSpanElement>(null);
  const coreRef = useRef<HTMLSpanElement>(null);
  const capLRef = useRef<HTMLSpanElement>(null);
  const capRRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  /** 端帽边长(px):underline = 线高,pill = 行高 − 2×内缩 */
  const capRef = useRef(2);

  /** 动效状态(ref,不触发重渲染):cur = 当前几何,tgt = 目标几何 */
  const curRef = useRef<MotionState>({ x: 0, w: 0, o: 1 });
  const tgtRef = useRef<MotionState & { idx: number; preview: boolean }>({ x: 0, w: 0, o: 1, idx: 0, preview: false });
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- readParams 只读 store
    [store],
  );

  // 媒体查询:reduced-motion 直落;(hover: hover) and (pointer: fine) 双门控悬停预览
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hv = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => {
      setReduced(rm.matches);
      setCanHover(hv.matches);
    };
    sync();
    rm.addEventListener?.("change", sync);
    hv.addEventListener?.("change", sync);
    return () => {
      rm.removeEventListener?.("change", sync);
      hv.removeEventListener?.("change", sync);
    };
  }, []);

  /** 把几何写进三片:端帽 translateX,中段 translateX + scaleX(只写 transform) */
  const render = (x: number, w: number) => {
    const core = coreRef.current;
    const capL = capLRef.current;
    const capR = capRRef.current;
    if (!core || !capL || !capR) return;
    const cap = capRef.current;
    const inner = Math.max(0.001, w - cap);
    capL.style.transform = `translateX(${x}px)`;
    capR.style.transform = `translateX(${x + w - cap}px)`;
    core.style.transform = `translateX(${x + cap / 2}px) scaleX(${inner / CORE_BASE})`;
  };

  /** 端帽尺寸跟随形态与线高(ResizeObserver 回调里同步) */
  const syncCap = () => {
    const line = lineRef.current;
    if (!line) return;
    const cap = line.offsetHeight || 2;
    capRef.current = cap;
    line.style.setProperty("--ml-cap", `${cap}px`);
  };

  /** 写过渡:transition 引擎 = transform + opacity;lerp / reduced 档一律 none */
  const applyEngine = () => {
    const { duration, easing, engine } = paramsRef.current;
    const on = engine === "transition" && !reducedRef.current;
    const curve = `cubic-bezier(${easing.join(", ")})`;
    const tf = on ? `transform ${duration}ms ${curve}` : "none";
    const op = on ? `opacity ${duration}ms ${curve}` : "none";
    const line = lineRef.current;
    if (line) line.style.transition = op;
    for (const el of [coreRef.current, capLRef.current, capRRef.current]) {
      if (el) el.style.transition = tf;
    }
  };

  const stopRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const publish = () => {
    const t = tgtRef.current;
    setReadout({ idx: t.idx, left: Math.round(t.x), width: Math.round(t.w), preview: t.preview });
  };

  const measure = (i: number): Rect => {
    const el = tabRefs.current[i];
    return el ? { x: el.offsetLeft, w: el.offsetWidth } : { x: 0, w: 0 };
  };

  /** 读当前屏幕上的几何与不透明度(lerp 起步时续接,避免跳变) */
  const readVisual = (): MotionState | null => {
    const capL = capLRef.current;
    const capR = capRRef.current;
    const line = lineRef.current;
    if (!capL || !capR || !line || typeof DOMMatrixReadOnly === "undefined") return null;
    const a = new DOMMatrixReadOnly(getComputedStyle(capL).transform);
    const b = new DOMMatrixReadOnly(getComputedStyle(capR).transform);
    if (!Number.isFinite(a.m41) || !Number.isFinite(b.m41)) return null;
    return {
      x: a.m41,
      w: b.m41 - a.m41 + capRef.current,
      o: Number.parseFloat(getComputedStyle(line).opacity) || 1,
    };
  };

  /** lerp 引擎:单 rAF 逐帧插值,到位即停帧 */
  const startLerp = () => {
    if (rafRef.current !== null) return;
    const tick = () => {
      rafRef.current = null;
      const c = curRef.current;
      const t = tgtRef.current;
      const dx = t.x - c.x;
      const dw = t.w - c.w;
      const dO = t.o - c.o;
      const line = lineRef.current;
      if (Math.abs(dx) < 0.1 && Math.abs(dw) < 0.1 && Math.abs(dO) < 0.005) {
        curRef.current = { x: t.x, w: t.w, o: t.o };
        render(t.x, t.w);
        if (line) line.style.opacity = String(t.o);
        return;
      }
      const n = { x: c.x + dx * LERP, w: c.w + dw * LERP, o: c.o + dO * LERP };
      curRef.current = n;
      render(n.x, n.w);
      if (line) line.style.opacity = String(n.o);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  /**
   * 把线瞄准第 i 项。preview=true 为悬停预览(透明度降到 hoverOpacity),false 为落定当前项。
   * transition 引擎直接写目标(浏览器从当前值续接);lerp 引擎交给 rAF;reduced 直落。
   */
  const aim = (i: number, preview: boolean) => {
    const { x, w } = measure(i);
    const o = preview ? Number(store.get("hoverOpacity")) : 1;
    tgtRef.current = { x, w, o, idx: i, preview };
    const line = lineRef.current;
    if (!line) return;
    line.dataset.preview = preview ? "true" : "false";
    setReadout({ idx: i, left: Math.round(x), width: Math.round(w), preview });
    if (paramsRef.current.engine === "lerp" && !reducedRef.current) {
      // 上一次 lerp 已停时,从屏幕上的实际几何与不透明度续接(transition 档切来也不跳变)
      if (rafRef.current === null) {
        const v = readVisual();
        curRef.current = v ?? { ...curRef.current };
        line.style.opacity = String(curRef.current.o);
      }
      startLerp();
    } else {
      stopRaf();
      line.style.opacity = "";
      curRef.current = { x, w, o };
      render(x, w);
    }
  };

  /** 参数 / 形态 / reduced / 尺寸变化:重算目标并重摆(这一步不走动画) */
  const snapToTarget = () => {
    const line = lineRef.current;
    if (!line) return;
    stopRaf();
    syncCap();
    line.style.transition = "none";
    for (const el of [coreRef.current, capLRef.current, capRRef.current]) {
      if (el) el.style.transition = "none";
    }
    const t = tgtRef.current;
    const { x, w } = measure(t.idx);
    const o = t.preview ? Number(store.get("hoverOpacity")) : 1;
    tgtRef.current = { ...t, x, w, o };
    curRef.current = { x, w, o };
    line.style.opacity = "";
    render(x, w);
    line.dataset.ready = "true";
    // 强制回流后再恢复过渡,确保这次重摆不被动画
    void line.offsetHeight;
    applyEngine();
  };

  // 标签/线本体尺寸变化(字体加载、视口、morph、thickness)→ 重算目标并重摆
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => snapToTarget());
    for (const el of tabRefs.current) if (el) ro.observe(el);
    if (lineRef.current) ro.observe(lineRef.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- snapToTarget 只用 ref
  }, []);

  useEffect(() => {
    snapToTarget();
    publish();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 参数变化即重摆
  }, [params, reduced]);

  useEffect(() => () => stopRaf(), []);

  const select = (i: number, focus: boolean) => {
    const idx = Math.max(0, Math.min(TABS.length - 1, i));
    setSelected(idx);
    if (focus) tabRefs.current[idx]?.focus();
    aim(idx, false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let target = -1;
    if (e.key === "ArrowRight") target = (selected + 1) % TABS.length;
    else if (e.key === "ArrowLeft") target = (selected - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = TABS.length - 1;
    if (target >= 0) {
      e.preventDefault();
      select(target, true); // 面板内容已预载 → 选中随焦点(APG 自动激活)
    }
  };

  const activeDef = TABS[selected];

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ml-stage">
        <div className="ml-bar">
          <div
            className="ml-nav"
            role="tablist"
            aria-label="站点分区 Site sections"
            data-morph={params.morph}
            onKeyDown={onKeyDown}
            onPointerLeave={() => {
              // 回巢(原文默认):指针离开导航 → 回到当前项;粘滞变体:停在最后悬停项
              if (params.settle === "nest") aim(selected, false);
            }}
          >
            {TABS.map((t, i) => (
              <button
                key={t.key}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`ml-tab-${t.key}`}
                className="ml-tab"
                title={t.en}
                aria-selected={selected === i}
                aria-controls={`ml-panel-${t.key}`}
                tabIndex={selected === i ? 0 : -1}
                onClick={() => select(i, false)}
                onPointerEnter={(e) => {
                  if (!canHover || e.pointerType === "touch") return;
                  aim(i, i !== selected);
                }}
              >
                {t.zh}
              </button>
            ))}
            {/* 指示线:装饰层,JS 注入;aria-hidden + pointer-events:none,不含可聚焦元素 */}
            <span ref={lineRef} className="ml-line" aria-hidden="true" data-preview="false">
              <span ref={coreRef} className="ml-core" />
              <span ref={capLRef} className="ml-cap" />
              <span ref={capRRef} className="ml-cap" />
            </span>
          </div>
          <div
            className="ml-panel"
            role="tabpanel"
            id={`ml-panel-${activeDef.key}`}
            aria-labelledby={`ml-tab-${activeDef.key}`}
            tabIndex={0}
          >
            <h4>
              {activeDef.zh} {activeDef.en}
            </h4>
            <p>
              {activeDef.body.zh} {activeDef.body.en}
            </p>
          </div>
        </div>
        <div className="ml-readout">
          <span className="ml-tag">目标 target #{readout.idx + 1}</span>
          <span className="ml-tag">left {readout.left}px</span>
          <span className="ml-tag">width {readout.width}px</span>
          <span className="ml-tag">{readout.preview ? "预览 preview" : "当前项 current"}</span>
          <span className="ml-tag">
            {reduced ? "reduced-motion 直落" : canHover ? "悬停预览开" : "触屏:无悬停预览"}
          </span>
        </div>
        <p className="ml-hint">
          {params.settle === "nest"
            ? "悬停其它项 = 预览,离开 = 回巢;点击或方向键换当前项。线压在链接层之下且 pointer-events: none,只动 transform/opacity。 Hover previews, leaving returns to the nest; click or arrow keys to switch. The line sits beneath the links (pointer-events: none) and animates transform/opacity only."
            : "悬停其它项 = 预览,离开 = 粘滞在最后悬停项(settle=sticky);点击或方向键换当前项。线压在链接层之下且 pointer-events: none,只动 transform/opacity。 Hover previews, leaving stays on the last hovered item (settle=sticky); click or arrow keys to switch. The line sits beneath the links (pointer-events: none) and animates transform/opacity only."}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
