import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { CSSProperties, KeyboardEvent } from "react";
import { getEntryStore } from "@/lib/store";
import { getViewTransitionDocument } from "@/lib/platform-capabilities";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

interface MorphParams {
  engine: string;
  duration: number;
  shape: string;
  easing: [number, number, number, number];
}

/** 标签轴坐标系里的矩形 */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface TabDef {
  key: string;
  zh: string;
  en: string;
  body: { zh: string; en: string };
  rows: string[];
}

/** M3 corner radius scale 的档位值(m3.material.io/styles/shape/corner-radius-scale;21e §A2 记载) */
const SHAPE_RADIUS: Record<string, number> = { none: 0, small: 8, medium: 12, large: 16, full: 999 };

const PIECES = ["l", "m", "r"] as const;
type PieceId = (typeof PIECES)[number];

const TABS: TabDef[] = [
  {
    key: "overview",
    zh: "概览",
    en: "Overview",
    body: {
      zh: "胶囊是一枚共享元素:左圆、中段矩形、右圆三片各带一个 view-transition-name,切换时由浏览器补间到新标签的位姿。",
      en: "The pill is a shared element: a left cap, a middle rectangle and a right cap each carry a view-transition-name, and the browser tweens them into the new tab's pose on switch.",
    },
    rows: [
      "四枚不等宽标签:胶囊在两个宽度之间 morph / uneven tabs, the pill morphs between widths",
      "圆帽等尺寸只平移,中段矩形只横拉 / caps translate, the middle only stretches",
      "其余内容直切:只让三片动 / everything else hard-cuts",
    ],
  },
  {
    key: "spec",
    zh: "设计规范",
    en: "Design spec",
    body: {
      zh: "名字必须同时唯一:任一时刻同一 view-transition-name 只能有一个持有者,否则整段过渡被跳过;回调要短,DOM 更新同步完成。",
      en: "Names must be unique at all times: only one element may hold a given view-transition-name, or the whole transition is skipped; keep the callback short and update the DOM synchronously.",
    },
    rows: [
      "300ms cubic-bezier(0.4, 0, 0.2, 1):Chrome 官方示例主段 / official example main segment",
      "同一时刻仅一个过渡,新过渡把旧过渡推到结尾 / one transition at a time",
      "圆角档位取 M3 corner radius scale / corner tier from the M3 scale",
    ],
  },
  {
    key: "samples",
    zh: "示例",
    en: "Samples",
    body: {
      zh: "engine 切到 flip:同一条轨迹改由手写 FLIP 完成——量 First/Last、反向 transform、再播放;切到 transition:CSS 过渡兜底,零 WAAPI。",
      en: "Switch engine to flip: the same path is hand-rolled FLIP — measure First/Last, invert with a transform, then play; switch to transition: a CSS-transition fallback needing no WAAPI.",
    },
    rows: [
      "vt:浏览器拍快照并补间 group / the browser snapshots and tweens groups",
      "flip:WAAPI 反向 transform 归位 / WAAPI inverted transform back to rest",
      "transition:CSS 过渡兜底 / CSS transition fallback",
    ],
  },
  {
    key: "api",
    zh: "接口参考",
    en: "API reference",
    body: {
      zh: "APG Tabs:roving tabindex,←/→ 在标签间漫游,Home/End 跳首尾;胶囊三片全部 aria-hidden,选中语义只由 aria-selected 承载。",
      en: "APG Tabs: roving tabindex, Left/Right roam across tabs, Home/End jump to the ends; all three pill pieces are aria-hidden and selection is carried by aria-selected alone.",
    },
    rows: [
      "活动标签 tabindex=0,其余 −1 / active tab tabindex=0, others −1",
      "focus-visible 环画在按钮外沿 / focus ring on the button's outer edge",
      "prefers-reduced-motion:直切 / reduced motion: hard cut",
    ],
  },
];

/** 胶囊相对标签盒的内缩 / 标签高度(px)——本 demo 的排布值,非官方数值 */
const INSET = 4;
const TAB_H = 44;
/** 胶囊高度(= 标签高 − 2 × 内缩);full 档的圆角 = 高度的一半 */
const PILL_H = TAB_H - INSET * 2;

const css = `
.pm-stage {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 8px; padding: 6px 8px; /* V26:间距收紧,说明段落进舞台下沿 */
}
@media (max-width: 900px) {
  /* V27:单栏档铭牌已隐藏,顶边不再让位 */
  .pm-stage { position: static; width: 100%; padding: 8px; }
}
/* 自带配色:文字对底色与对胶囊都 ≥4.5:1,文字颜色全程不变 */
.pm-frame {
  --pm-bg: #12161f;
  --pm-fg: #f4f7fb;
  --pm-line: rgba(255, 255, 255, 0.14);
  --pm-panel: rgba(255, 255, 255, 0.05);
  --pm-pill: #3562e0;
  width: min(600px, 100%);
  padding: 28px 28px 20px;
  border: 1px solid var(--pm-line);
  border-radius: 14px;
  background: var(--pm-bg);
  color: var(--pm-fg);
}
.pm-bar { position: relative; }
/* 胶囊三片:左圆帽 / 中段矩形 / 右圆帽;命名只在 engine=vt 时生效(变量为空即 none) */
.pm-piece {
  position: absolute; top: 0; left: 0; display: block;
  background: var(--pm-pill); pointer-events: none;
}
.pm-piece[data-vt="true"] { view-transition-name: var(--pm-name, none); }
.pm-mid { transform-origin: left center; }
.pm-list { position: relative; z-index: 1; display: flex; gap: 4px; }
.pm-tab {
  height: ${TAB_H}px; padding: 0 16px; border: 0; background: none; cursor: pointer;
  color: var(--pm-fg); font: 500 14px/1 var(--font-sans); border-radius: 10px; white-space: nowrap;
}
.pm-tab[aria-selected="true"] { font-weight: 700; }
.pm-tab:focus-visible { outline: 2px solid var(--pm-fg); outline-offset: 2px; }
.pm-panel {
  margin-top: 16px; min-height: 158px; padding: 14px 16px;
  border-radius: 10px; background: var(--pm-panel);
}
.pm-panel[hidden] { display: none; }
.pm-panel h4 { margin: 0 0 8px; font-size: 15px; font-weight: 650; }
.pm-panel > p { margin: 0 0 10px; font-size: 13px; line-height: 1.7; opacity: 0.86; }
.pm-row {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; padding: 6px 10px; border-radius: 6px;
  background: rgba(255, 255, 255, 0.06); margin-bottom: 6px;
}
.pm-row::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: var(--pm-pill); flex-shrink: 0; }
.pm-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.pm-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.pm-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
/* V27 画布下限(机制不限档位;V30 起双栏档舞台恒 842 ≥ 下限,可拖只在窄屏档出现):四个标签(不换行)约 308px 宽,360 档框架内容区只有 170px,
   第四个标签「接口参考」整块落在舞台外;胶囊是标签列表的兄弟节点、不能靠列表自身滚动(滚了胶囊不跟着走)→ 舞台横向可拖 */
.demo-stage { --stage-min-width: 440px; }
`;

/**
 * 共享元素胶囊指示器演示:胶囊拆成「左圆帽 + 中段矩形 + 右圆帽」三片,三片同补间 →
 * 圆帽的 group 尺寸全程不变、只平移,圆帽全程正圆。单枚整体命名做不到:View Transitions
 * 默认快照「宽随 group、高 auto」保长宽比,胶囊高度在补间中不守恒;给快照设 height:100%
 * 则圆帽被非等比拉成椭圆(Edge 158 实测,见 zh.mdx「为什么拆三片」)。
 * engine / duration / easing / shape 为 JS 型参数——订阅 store 后驱动:
 * - vt:三片各带 view-transition-name,document.startViewTransition 回调内 flushSync 更新 DOM,
 *   ::view-transition-group 自动补间位置与尺寸;快照 height:100% 填满 group;root 直切
 *   (Chrome 官方文档同款写法:animation: none + mix-blend-mode: normal);
 * - flip:量 First(视觉位姿,gBCR)→ flushSync → Last → 反向 transform → WAAPI 归位;
 * - transition:同样的反向位姿改用 CSS 过渡归位(无 WAAPI 也能跑);
 * - 无 startViewTransition 时 vt 自动落到 flip(无 WAAPI 再落到 transition);
 * - prefers-reduced-motion: reduce → 直切(Chrome 官方文档的 reduce 写法是不播任何过渡)。
 * 三片全部 aria-hidden、不含可聚焦元素;选中语义只由 aria-selected 承载。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = (): MorphParams => ({
    engine: store.get("engine") as string,
    duration: store.get("duration") as number,
    shape: store.get("shape") as string,
    easing: store.get("easing") as [number, number, number, number],
  });
  const [params, setParams] = useState<MorphParams>(readParams);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  activeRef.current = active;
  const [reduced, setReduced] = useState(false);
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const [mounted, setMounted] = useState(false);
  const [vtOk, setVtOk] = useState<boolean | null>(null);
  const vtOkRef = useRef<boolean | null>(null);
  vtOkRef.current = vtOk;
  const [, setTick] = useState(0);
  // V32:三片的目标位姿放进 state,提交之后在 useLayoutEffect 里量(见 tabBox 下方)——
  // 渲染函数保持纯:不在渲染体里读布局,选中态加粗改了标签宽度时也不会拿到提交前的旧盒子
  const [box, setBox] = useState<Box | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const pieceRefs = useRef<Record<PieceId, HTMLSpanElement | null>>({ l: null, m: null, r: null });
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const animsRef = useRef<Animation[]>([]);
  const timerRef = useRef<number | null>(null);

  const uid = `pm-${entryId.replace(/[^a-z0-9]+/gi, "-")}`;

  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    // readParams 依赖 store,以本 effect 为准
    [store],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const ok =
      typeof document !== "undefined" &&
      typeof getViewTransitionDocument().startViewTransition === "function";
    setVtOk(ok);
    setMounted(true);
    const list = listRef.current;
    const ro =
      typeof ResizeObserver !== "undefined" && list
        ? new ResizeObserver(() => setTick((n) => n + 1))
        : null;
    if (ro && list) {
      ro.observe(list);
      // V31:各标签自己也盯上——字体换入只改各标签的宽与位置,不改列表盒(块级 flex,宽 = 父宽),
      // 只盯列表时三片胶囊会停在旧标签位,直到下一次点击
      for (const el of Object.values(tabRefs.current)) if (el) ro.observe(el);
    }
    return () => {
      mq.removeEventListener("change", sync);
      ro?.disconnect();
      cancelMotion();
    };
    // 仅挂载时执行
  }, []);

  /** 实际生效的引擎:无 startViewTransition 时 vt 自动降级 */
  const engine = (): string => {
    if (paramsRef.current.engine !== "vt") return paramsRef.current.engine;
    if (vtOkRef.current === true) return "vt";
    return typeof Element !== "undefined" && typeof Element.prototype.animate === "function"
      ? "flip"
      : "transition";
  };

  const tabBox = (key: string): Box | null => {
    const el = tabRefs.current[key];
    if (!el) return null;
    return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
  };
  useLayoutEffect(() => {
    if (!mounted) return;
    const next = tabBox(TABS[active].key);
    setBox((prev) =>
      prev && next && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h ? prev : next,
    );
  });

  /** 元素当前视觉盒子(含进行中的 transform) */
  const visualBox = (el: Element, base: DOMRect): Box => ({
    x: el.getBoundingClientRect().left - base.left,
    y: el.getBoundingClientRect().top - base.top,
    w: el.getBoundingClientRect().width,
    h: el.getBoundingClientRect().height,
  });

  /** First:三片此刻的视觉位姿 */
  const capture = (base: DOMRect): Partial<Record<PieceId, Box>> => {
    const out: Partial<Record<PieceId, Box>> = {};
    for (const id of PIECES) {
      const el = pieceRefs.current[id];
      if (el) out[id] = visualBox(el, base);
    }
    return out;
  };

  /** Invert:反向 transform——中段连宽度一起补间(transform-origin 在左缘),圆帽只平移 */
  const invert = (first: Box, last: Box, stretch: boolean): string => {
    const dx = first.x - last.x;
    return stretch && last.w > 0
      ? `translateX(${dx}px) scaleX(${first.w / last.w})`
      : `translateX(${dx}px)`;
  };

  const clearInline = () => {
    for (const id of PIECES) {
      const el = pieceRefs.current[id];
      if (!el) continue;
      el.style.transition = "";
      el.style.transform = "";
    }
  };

  const cancelMotion = () => {
    for (const a of animsRef.current) a.cancel();
    animsRef.current = [];
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    clearInline();
  };

  /** FLIP 的 Play 段:WAAPI 把反向 transform 带回归位 */
  const runFlip = (first: Partial<Record<PieceId, Box>>, base: DOMRect) => {
    const { duration: D, easing } = paramsRef.current;
    const E = `cubic-bezier(${easing.join(", ")})`;
    for (const id of PIECES) {
      const el = pieceRefs.current[id];
      const f = first[id];
      if (!el || !f) continue;
      const from = invert(f, visualBox(el, base), id === "m");
      animsRef.current.push(
        el.animate([{ transform: from, easing: E }, { transform: "none" }], { duration: D }),
      );
    }
  };

  /** CSS 过渡兜底:先无过渡落到反向位姿,强制回流后再开过渡归位 */
  const runCssTransition = (first: Partial<Record<PieceId, Box>>, base: DOMRect, list: HTMLDivElement) => {
    const { duration: D, easing } = paramsRef.current;
    const E = `cubic-bezier(${easing.join(", ")})`;
    for (const id of PIECES) {
      const el = pieceRefs.current[id];
      const f = first[id];
      if (!el || !f) continue;
      el.style.transition = "none";
      el.style.transform = invert(f, visualBox(el, base), id === "m");
    }
    void list.offsetWidth; // 强制回流:反向位姿先落定,否则两段样式合并成一帧
    for (const id of PIECES) {
      const el = pieceRefs.current[id];
      if (!el || !first[id]) continue;
      el.style.transition = `transform ${D}ms ${E}`;
      el.style.transform = "none";
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      clearInline();
    }, D + 80);
  };

  const select = (next: number) => {
    if (next === activeRef.current) return;
    const list = listRef.current;
    if (!list || reducedRef.current || paramsRef.current.duration <= 0) {
      setActive(next); // 直切:不过渡,功能不损失
      return;
    }
    const eng = engine();
    const base = list.getBoundingClientRect();
    const first = eng === "vt" ? null : capture(base); // FLIP / transition 需要 First;VT 自己拍快照
    cancelMotion();
    if (eng === "vt") {
      const doc = getViewTransitionDocument();
      // 唯一性纪律:任一时刻每枚名字只有一个持有者(单枚胶囊);回调只做同步 DOM 更新
      const vt = doc.startViewTransition!(() => flushSync(() => setActive(next)));
      vt.finished.catch(() => undefined); // 过渡被跳过(重复名 / 被新过渡顶掉)时拒绝,属预期
      return;
    }
    flushSync(() => setActive(next));
    if (!first) return;
    if (eng === "flip") runFlip(first, base);
    else runCssTransition(first, base, list);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = activeRef.current;
    let target = -1;
    if (e.key === "ArrowRight") target = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft") target = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = TABS.length - 1;
    if (target >= 0) {
      e.preventDefault();
      select(target); // 内容已预载 → 选中随焦点(APG 自动激活)
      tabRefs.current[TABS[target].key]?.focus();
    }
  };

  // 三片的布局 = 目标胶囊位姿(活动标签提交后量得,存在 box 里);FLIP 式反向起手都相对它
  const r = Math.min(SHAPE_RADIUS[params.shape] ?? 0, PILL_H / 2);
  const px = box ? box.x + INSET : 0;
  const py = box ? box.y + INSET : 0;
  const pw = box ? box.w - INSET * 2 : 0;
  const named = params.engine === "vt";
  const nameStyle = (n: string): CSSProperties => ({ "--pm-name": n } as CSSProperties);
  // 圆帽比自身宽 0.5px 压在中段之上:三条 group 补间时的亚像素取整不留缝
  const pieceStyle = (left: number, width: number, radius: string): CSSProperties => ({
    left,
    width,
    height: PILL_H,
    top: py,
    borderRadius: radius,
    visibility: box && width > 0 ? "visible" : "hidden",
  });
  // 圆角为 0 时圆帽宽度为 0:不渲染也不命名(隐藏元素不参与 View Transitions)
  const capW = r > 0 ? r + 0.5 : 0;
  const capVt = named && r > 0 ? "true" : "false";

  const eng = engine();
  const D = params.duration;
  const E = `cubic-bezier(${params.easing.join(", ")})`;
  // VT 伪元素树挂在 <html> 下,不继承 .demo-stage 的变量:时长与曲线直接写进规则
  const vtCss = `
::view-transition-group(${uid}-l), ::view-transition-group(${uid}-m), ::view-transition-group(${uid}-r) {
  animation-duration: ${D}ms; animation-timing-function: ${E};
}
::view-transition-old(${uid}-l), ::view-transition-new(${uid}-l),
::view-transition-old(${uid}-m), ::view-transition-new(${uid}-m),
::view-transition-old(${uid}-r), ::view-transition-new(${uid}-r) {
  animation-duration: ${D}ms; animation-timing-function: ${E};
  height: 100%; /* 快照填满 group:圆帽等尺寸不缩放,中段矩形只横拉 */
}
/* 其余内容直切(Chrome 官方文档同款写法:不播淡入淡出,新视图压住旧视图) */
::view-transition-old(root), ::view-transition-new(root) {
  animation: none; mix-blend-mode: normal;
}`;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="pm-stage">
        <style>{vtCss}</style>
        <div className="pm-frame">
          <div className="pm-bar">
            {mounted && box && (
              <div className="pm-liquid" aria-hidden="true">
                <span
                  ref={(el) => {
                    pieceRefs.current.m = el;
                  }}
                  className="pm-piece pm-mid"
                  data-vt={named ? "true" : "false"}
                  style={{
                    ...pieceStyle(px + r, pw - r * 2, "0"),
                    ...nameStyle(`${uid}-m`),
                  }}
                />
                {r > 0 && (
                  <>
                    <span
                      ref={(el) => {
                        pieceRefs.current.l = el;
                      }}
                      className="pm-piece pm-cap"
                      data-vt={capVt}
                      style={{ ...pieceStyle(px, capW, `${r}px 0 0 ${r}px`), ...nameStyle(`${uid}-l`) }}
                    />
                    <span
                      ref={(el) => {
                        pieceRefs.current.r = el;
                      }}
                      className="pm-piece pm-cap"
                      data-vt={capVt}
                      style={{
                        ...pieceStyle(px + pw - capW, capW, `0 ${r}px ${r}px 0`),
                        ...nameStyle(`${uid}-r`),
                      }}
                    />
                  </>
                )}
              </div>
            )}
            <div
              ref={listRef}
              className="pm-list"
              role="tablist"
              aria-label="共享元素胶囊 Shared-element pill"
              onKeyDown={onKeyDown}
            >
              {TABS.map((t, i) => (
                <button
                  key={t.key}
                  ref={(el) => {
                    tabRefs.current[t.key] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`pm-tab-${t.key}`}
                  aria-selected={active === i}
                  aria-controls={`pm-panel-${t.key}`}
                  tabIndex={active === i ? 0 : -1}
                  className="pm-tab"
                  title={t.en}
                  onClick={() => select(i)}
                >
                  {t.zh}
                </button>
              ))}
            </div>
          </div>
          {TABS.map((t, i) => (
            <div
              key={t.key}
              className="pm-panel"
              role="tabpanel"
              id={`pm-panel-${t.key}`}
              aria-labelledby={`pm-tab-${t.key}`}
              tabIndex={0}
              hidden={active !== i}
            >
              <h4>
                {t.zh} {t.en}
              </h4>
              <p>
                {t.body.zh}
                <br />
                {t.body.en}
              </p>
              {t.rows.map((row) => (
                <div key={row} className="pm-row">
                  {row}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="pm-readout">
          <span className="pm-chip">engine: {eng}</span>
          {params.engine === "vt" && vtOk === false && (
            <span className="pm-chip">无 startViewTransition → {eng} 兜底 / fallback</span>
          )}
          <span className="pm-chip">duration {D}ms → {reduced ? "0 (reduce)" : `${D}ms`}</span>
          <span className="pm-chip">cubic-bezier({params.easing.join(", ")})</span>
          <span className="pm-chip">shape: {params.shape} · r {Math.min(SHAPE_RADIUS[params.shape] ?? 0, PILL_H / 2)}</span>
          {reduced && <span className="pm-chip">reduced-motion: 直切 / hard cut</span>}
        </div>
        <p className="pm-hint">
          点击或用 ←/→ 切换:胶囊作为共享元素在两个不等宽标签之间 morph,圆帽全程正圆。engine 切到 flip / transition 可对照三条通路;
          连续快速点击时 View Transitions 把上一段直接推到结尾,FLIP 则从当前位姿续接。
          Click or press ←/→: the pill morphs between two uneven tabs as a shared element, caps staying round.
          Switch engine to flip or transition to compare the three routes; under rapid clicks View Transitions skips the previous one to its end while FLIP continues from the current pose.
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
