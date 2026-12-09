import { useCallback, useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type Mode = "shrink" | "materialize" | "hide";
type Dir = "up" | "down" | "still";

interface ViewState {
  y: number;
  dir: Dir;
  scrolled: boolean;
  hidden: boolean;
  focused: boolean;
}

/** 页头导航:当前页只由 aria-current="page" 标记 */
const LINKS = [
  { key: "home", zh: "首页", current: false },
  { key: "guide", zh: "指南", current: true },
  { key: "components", zh: "组件", current: false },
  { key: "motion", zh: "动效", current: false },
];

/** 文档正文:静态占位段落,只为提供可滚动的高度(内容预载) */
const PARAS = [
  "页头停在这篇文档的顶部。向下滚动越过阈值,它会收缩并材质化;滚回阈值以内,它恢复原样。",
  "收缩只改高度这一个布局属性,属于状态切换而不是循环动画;边界线只在滚动之后出现,静止时页头与正文之间没有任何描边。",
  "材质化把页头背景换成半透明加模糊,正文从它下方穿过时被柔化,页头于是被读作「功能层」而不是内容的一部分。",
  "切到 hide 档可以观察 Headroom 式判定:下行且单次位移超过容差才隐藏,上行或回到顶部立即显形。",
  "容差是防抖的全部来源:相邻两帧的滚动距离没有超过它,方向就不成立,状态保持不变。",
  "按 Tab 让焦点落进页头的任一链接,隐藏的页头会立即显形——键盘用户永远不会把焦点送进看不见的区域。",
  "滚动容器本身可以聚焦,聚焦后用方向键即可滚动;下方另有按钮提供等价的滚动操作。",
  "文末。向上滚动或点「回到顶部」,页头回到展开态。",
];

/** 滚动按钮的单步行程(px,演示值) */
const STEP = 240;

const css = `
/* 舞台布局:≥901px 绝对填充,≤900px 单档随内容生长(让出左上铭牌带) */
.san-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 8px; }
@media (max-width: 900px) {
  .san-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
.san-page {
  position: relative; width: min(520px, 100%); height: 300px; overflow: hidden;
  border-radius: 12px; border: 1px solid rgba(15, 23, 42, 0.18);
  background: #ffffff; color: #1f2937;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.22);
}
@media (min-width: 901px) and (max-height: 680px) {
  .san-page { height: 240px; }
  .san-hint { display: none; }
}
.san-scroller {
  position: relative; height: 100%; overflow-y: auto; overscroll-behavior: contain;
  scrollbar-width: thin; scrollbar-color: rgba(15, 23, 42, 0.28) transparent;
}
.san-scroller:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

/* 页头:先靠 sticky 停住,脚本只改 data-* 状态 */
.san-header {
  position: sticky; top: 0; z-index: 2;
  display: flex; align-items: center; gap: 16px; height: 64px; padding: 0 16px;
  background: #ffffff;
  transition:
    height var(--san-duration, 200ms) cubic-bezier(0.2, 0, 0, 1),
    transform var(--san-duration, 200ms) cubic-bezier(0.2, 0, 0, 1),
    background-color var(--san-duration, 200ms) cubic-bezier(0.2, 0, 0, 1);
}
/* 已滚动态:三档逐级叠加——收缩 / 材质化 / 隐藏显形 */
.san-page[data-scrolled="true"] .san-header { height: var(--san-collapsed, 48px); }
.san-page[data-scrolled="true"][data-mode="materialize"] .san-header,
.san-page[data-scrolled="true"][data-mode="hide"] .san-header {
  background: rgba(255, 255, 255, 0.72); /* 72% 为演示值 */
  -webkit-backdrop-filter: blur(var(--san-blur, 16px));
  backdrop-filter: blur(var(--san-blur, 16px));
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  /* 无模糊支持:材质化退实底,边界线仍在 */
  .san-page[data-scrolled="true"][data-mode="materialize"] .san-header,
  .san-page[data-scrolled="true"][data-mode="hide"] .san-header { background: #ffffff; }
}
/* hide 档:Headroom unpinned → 整体上移隐藏;焦点落入页头强制显形 */
.san-page[data-mode="hide"][data-hidden="true"]:not([data-focus="true"]) .san-header {
  transform: translateY(-102%);
}
.san-page[data-hidden="true"][data-focus="true"] .san-header {
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.16);
}
/* 1px 边界线:纯装饰,只在滚动后存在 */
.san-edge {
  position: absolute; left: 0; right: 0; bottom: 0; height: 1px;
  background: rgba(15, 23, 42, 0.2); opacity: 0; pointer-events: none;
  transition: opacity var(--san-duration, 200ms) cubic-bezier(0.2, 0, 0, 1);
}
.san-page[data-scrolled="true"][data-mode="materialize"] .san-edge,
.san-page[data-scrolled="true"][data-mode="hide"] .san-edge { opacity: 1; }

/* 链接与品牌:浅色卡片上沿用站内浅色主题的文本/强调值(白底对比达标) */
.san-brand {
  font-size: 15px; font-weight: 700; letter-spacing: 0.04em;
  color: #1d242f; text-decoration: none; border-radius: 8px; padding: 2px 4px;
}
.san-list { display: flex; gap: 2px; margin: 0; padding: 0; list-style: none; }
.san-link {
  display: inline-flex; align-items: center; height: 32px; padding: 0 10px;
  border-radius: 8px; font-size: 14px; white-space: nowrap;
  color: #47546b; text-decoration: none;
}
.san-link:hover { color: #1a69d2; background: rgba(26, 105, 210, 0.08); }
.san-link[aria-current="page"] { color: #1a69d2; font-weight: 650; }
.san-brand:focus-visible,
.san-link:focus-visible { outline: 2px solid #1a69d2; outline-offset: -2px; }

/* 正文与阈值标记 */
.san-doc { position: relative; margin: 0; padding: 14px 18px 28px; }
.san-doc > p { margin: 0 0 10px; font-size: 13px; line-height: 1.7; color: #47546b; }
.san-doc > .san-title { font-weight: 700; color: #1d242f; }
.san-threshold {
  position: absolute; left: 0; right: 0;
  border-top: 1px dashed #c2410c; pointer-events: none;
}
.san-threshold > span {
  position: absolute; right: 12px; top: -9px; padding: 0 6px; border-radius: 4px;
  background: #ffffff; color: #9a3412;
  font-family: var(--font-mono); font-size: 11px; line-height: 18px;
  font-variant-numeric: tabular-nums;
}

/* 读数 / 操作 / 底注 */
.san-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.san-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); white-space: nowrap; }
.san-tag[data-on="true"] { border-color: var(--accent); color: var(--text); }
.san-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.san-btn {
  min-height: 32px; padding: 4px 12px; border-radius: 8px; cursor: pointer;
  border: 1px solid var(--border-strong); background: var(--surface); color: var(--text);
  font-size: 12px; font-family: inherit;
}
.san-btn:hover { background: var(--surface-2); }
.san-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.san-hint {
  max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6;
  color: var(--text-faint); text-align: left;
}
@media (prefers-reduced-motion: reduce) {
  /* 收缩/材质化直切;隐藏 → 常驻 */
  .san-header, .san-edge { transition: none; }
  .san-page[data-mode="hide"][data-hidden="true"] .san-header { transform: none; }
}
/* 窄屏(≤480px):页头只留导航,品牌让位 */
@media (max-width: 480px) {
  .san-header { padding: 0 8px; gap: 8px; }
  .san-brand { display: none; }
}
`;

/**
 * 滚动感知页头演示:mode 切三档行为,threshold / tolerance 为 JS 型(订阅 store),
 * collapsedHeight / blur / duration 为 CSS 型(经 --san-* 注入舞台根节点)。
 * 方向判定与 Headroom.js dist 同义:下行、不在顶、位移超容差 → unpinned;
 * 上行且超容差,或在顶 → pinned。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const [mode, setMode] = useState(() => store.get("mode") as Mode);
  const [threshold, setThreshold] = useState(() => Number(store.get("threshold")));
  const [tolerance, setTolerance] = useState(() => Number(store.get("tolerance")));
  const [reduced, setReduced] = useState(false);
  const [view, setView] = useState<ViewState>({
    y: 0,
    dir: "still",
    scrolled: false,
    hidden: false,
    focused: false,
  });

  const scrollerRef = useRef<HTMLDivElement>(null);
  const lastYRef = useRef(0);
  const rafRef = useRef(0);
  const flagsRef = useRef({ scrolled: false, hidden: false });
  const paramsRef = useRef({ mode, threshold, tolerance, reduced });
  paramsRef.current = { mode, threshold, tolerance, reduced };

  // 参数面板 → demo(mode / threshold / tolerance 改动后立即重算状态)
  const storeRef = useRef(store);
  storeRef.current = store;
  useEffect(
    () =>
      store.subscribe(() => {
        setMode(storeRef.current.get("mode") as Mode);
        setThreshold(Number(storeRef.current.get("threshold")));
        setTolerance(Number(storeRef.current.get("tolerance")));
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

  /** 每帧结算一次滚动状态(Headroom trackScroll 的同义写法) */
  const evaluate = useCallback(() => {
    rafRef.current = 0;
    const el = scrollerRef.current;
    if (!el) return;
    const { mode: m, threshold: th, tolerance: tol, reduced: rm } = paramsRef.current;
    const y = Math.round(el.scrollTop);
    const last = lastYRef.current;
    const dir: Dir = y > last ? "down" : y < last ? "up" : "still";
    const top = y <= th;
    const exceeded = Math.abs(y - last) > tol;
    const flags = flagsRef.current;
    if (m === "hide" && !rm) {
      if (dir === "down" && !top && exceeded) flags.hidden = true;
      else if ((dir === "up" && exceeded) || top) flags.hidden = false;
    } else {
      flags.hidden = false;
    }
    flags.scrolled = !top;
    lastYRef.current = y;
    setView((v) =>
      v.y === y && v.dir === dir && v.scrolled === flags.scrolled && v.hidden === flags.hidden
        ? v
        : { ...v, y, dir, scrolled: flags.scrolled, hidden: flags.hidden },
    );
  }, []);

  useEffect(() => {
    evaluate();
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [evaluate, mode, threshold, tolerance, reduced]);

  const onScroll = () => {
    if (!rafRef.current) rafRef.current = window.requestAnimationFrame(evaluate);
  };

  const scrollStep = (delta: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ top: delta, behavior: reduced ? "auto" : "smooth" });
  };
  const toTop = () => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  // 焦点驱动显形:焦点进入页头即保持显形,离开后状态交还给下一次滚动
  // (React 的 onFocus/onBlur 按 focusin/focusout 语义冒泡,容器上即可捕获子链接的焦点变化)
  const onFocus = () => setView((v) => (v.focused ? v : { ...v, focused: true }));
  const onBlur = () => setView((v) => ({ ...v, focused: false }));

  const stateLabel = !view.scrolled
    ? "顶部 top"
    : view.hidden
      ? "隐藏 unpinned"
      : mode === "shrink"
        ? "已收缩 shrunk"
        : mode === "materialize"
          ? "已材质化 materialized"
          : "显形 pinned";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="san-stage">
        <div
          className="san-page"
          data-mode={mode}
          data-scrolled={view.scrolled}
          data-hidden={view.hidden}
          data-focus={view.focused}
          data-rm={reduced}
        >
          <div
            className="san-scroller"
            ref={scrollerRef}
            tabIndex={0}
            role="region"
            aria-label="可滚动文档 scrollable document"
            onScroll={onScroll}
          >
            <header
              className="san-header"
              onFocus={onFocus}
              onBlur={(e) => {
                // 焦点仍在页头内(链接之间移动)时保持显形态
                if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
                onBlur();
              }}
            >
              <a className="san-brand" href="#san-home" onClick={(e) => e.preventDefault()}>
                图集
              </a>
              <nav aria-label="文档导航 document navigation">
                <ul className="san-list">
                  {LINKS.map((l) => (
                    <li key={l.key}>
                      <a
                        className="san-link"
                        href={`#san-${l.key}`}
                        aria-current={l.current ? "page" : undefined}
                        onClick={(e) => e.preventDefault()}
                      >
                        {l.zh}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <span className="san-edge" aria-hidden="true" />
            </header>
            <article className="san-doc">
              <p className="san-title">滚动这篇文档:页头会随方向变形</p>
              {/* 阈值标记:画在「页头底缘下 threshold px」处(正文已从页头下方起排),滚到被页头盖住即越过阈值 */}
              <div className="san-threshold" aria-hidden="true" style={{ top: threshold }}>
                <span>阈值 threshold {threshold}px</span>
              </div>
              {PARAS.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </article>
          </div>
        </div>
        <div className="san-readout">
          <span className="san-tag">scrollY {view.y}px</span>
          <span className="san-tag">方向 {view.dir === "down" ? "↓ 下行" : view.dir === "up" ? "↑ 上行" : "— 静止"}</span>
          <span className="san-tag" data-on={view.scrolled}>{stateLabel}</span>
          <span className="san-tag">阈值 {threshold}px</span>
          <span className="san-tag">容差 {tolerance}px</span>
          {reduced && <span className="san-tag">RM · 隐藏关闭</span>}
        </div>
        <div className="san-actions">
          <button type="button" className="san-btn" onClick={() => scrollStep(STEP)}>
            向下滚 ↓ {STEP}px
          </button>
          <button type="button" className="san-btn" onClick={() => scrollStep(-STEP)}>
            向上滚 ↑ {STEP}px
          </button>
          <button type="button" className="san-btn" onClick={toTop}>
            回到顶部
          </button>
        </div>
        <p className="san-hint">
          在文档里滚动(滚轮 / 触控板 / 聚焦后方向键),或点上方按钮;hide 档下按 Tab
          让焦点落入页头链接,隐藏的页头会立即显形。虚线是阈值标记:它被页头盖住的那一刻,页头进入已滚动态。
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
