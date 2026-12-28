import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { CSSProperties, KeyboardEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

interface GooParams {
  stdDeviation: number;
  duration: number;
  stretch: number;
  goo: string;
  easing: [number, number, number, number];
}

/** 液态层坐标系(= 标签轴盒子)里的矩形 */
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

const TABS: TabDef[] = [
  {
    key: "overview",
    zh: "概览",
    en: "Overview",
    body: {
      zh: "Gooey 标签栏 = 普通标签轴 + 一层套 goo 滤镜的液态指示层;文字层始终在滤镜之外,颜色全程不变。",
      en: "Gooey tabs = a plain tab axis plus one liquid indicator layer running the goo filter; the text layer stays outside the filter and keeps one color throughout.",
    },
    rows: [
      "4 枚等宽标签,胶囊相对标签盒内缩 4px / equal-width tabs, pill inset 4px",
      "液态层四周出血 28px,滤镜不触边 / 28px bleed so the filter never clips",
      "选中态 = 胶囊位置 + 字重,文字颜色不变 / selection = pill position + weight",
    ],
  },
  {
    key: "flow",
    zh: "机制",
    en: "Mechanism",
    body: {
      zh: "切换时胶囊以行进前缘为锚向后拉伸,原位残滴滞留后收缩,目标处先凝出一颗液滴,胶囊到达后把它吞并。",
      en: "On switch the pill stretches backward from its leading edge, a residue lingers then shrinks at the origin, and a droplet condenses at the target to be swallowed on arrival.",
    },
    rows: [
      "feGaussianBlur σ 10 → alpha 行 18 −7 → feComposite atop / Bebber base recipe",
      "滑移 300ms cubic-bezier(0.4, 0, 0.2, 1) / slide curve",
      "融合临界间隙 ≈ 1σ~1.3σ / critical fusion gap",
    ],
  },
  {
    key: "fallback",
    zh: "降级",
    en: "Fallback",
    body: {
      zh: "无 SVG 滤镜支持时胶囊退化为普通滑移条;prefers-reduced-motion 下整链关闭,胶囊直落目标位。",
      en: "Without SVG filter support the pill degrades to a plain sliding bar; under prefers-reduced-motion the whole chain is off and the pill lands directly.",
    },
    rows: [
      "goo=off:只位移与宽度补间,无残滴与凝滴 / plain slide only",
      "reduce:不挂滤镜、不播编排 / no filter, no choreography",
      "两种降级都零功能损失 / zero functional loss either way",
    ],
  },
  {
    key: "keys",
    zh: "键盘",
    en: "Keyboard",
    body: {
      zh: "APG Tabs:roving tabindex,←/→ 在标签间漫游,Home/End 跳首尾;内容已预载,故选中随焦点。",
      en: "APG Tabs: roving tabindex, Left/Right roam across tabs, Home/End jump to the ends; content is preloaded so selection follows focus.",
    },
    rows: [
      "活动标签 tabindex=0,其余 −1 / active tab tabindex=0, others −1",
      "focus-visible 环画在按钮外沿,独立于液滴 / ring independent of the liquid",
      "液态层 aria-hidden,不含可聚焦元素 / liquid layer aria-hidden",
    ],
  },
];

/** 胶囊相对标签盒的内缩 / 液态层出血 / 目标凝出的液滴直径(px)——本 demo 的排布值,非官方数值 */
const INSET = 4;
const BLEED = 28;
const SEED = 28;

const css = `
/* 舞台布局:≥901 档绝对填充并垂直居中;≤900 单栏档改 static,台面随内容生长,
   顶部预留铭牌带 --plate-h(对齐站内 slot-spring 演示的做法) */
.gt-stage {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 12px; padding: 8px;
}
@media (max-width: 900px) {
  .gt-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
/* 自带配色(不随站点主题变):胶囊对底色 ≥3:1(非文本对比),文字对底色与对胶囊都 ≥4.5:1,
   所以文字颜色可以全程不变——液滴流到哪枚标签下都不出现瞬时低对比 */
.gt-frame {
  --gt-bg: #12161f;
  --gt-fg: #f4f7fb;
  --gt-line: rgba(255, 255, 255, 0.14);
  --gt-panel: rgba(255, 255, 255, 0.05);
  --gt-liquid: #3562e0;
  width: min(560px, 100%);
  padding: ${BLEED}px ${BLEED}px 20px;
  border: 1px solid var(--gt-line);
  border-radius: 14px;
  background: var(--gt-bg);
  color: var(--gt-fg);
}
.gt-bar { position: relative; }
/* 液态层:唯一套 goo 滤镜的容器,四周留出血区(原文三诫:滤镜加容器、留出血) */
.gt-liquid {
  position: absolute; inset: -${BLEED}px; z-index: 0; pointer-events: none;
}
.gt-liquid-inner { position: absolute; inset: ${BLEED}px; }
.gt-pill, .gt-residue, .gt-seed {
  position: absolute; left: 0; top: 0; display: block;
  border-radius: 999px; background: var(--gt-liquid);
}
.gt-residue, .gt-seed { visibility: hidden; }
.gt-seed { width: ${SEED}px; height: ${SEED}px; }
/* 文字层:不进滤镜,压在液态层之上 */
.gt-list { position: relative; z-index: 1; display: flex; }
.gt-tab {
  flex: 1 1 0; height: 44px; padding: 0 8px;
  border: 0; background: none; cursor: pointer;
  color: var(--gt-fg); font: 500 14px/1 var(--font-sans);
  border-radius: 10px; white-space: nowrap;
}
.gt-tab[aria-selected="true"] { font-weight: 700; }
.gt-tab:focus-visible { outline: 2px solid var(--gt-fg); outline-offset: 2px; }
.gt-panel {
  margin-top: 16px; min-height: 158px; padding: 14px 16px;
  border-radius: 10px; background: var(--gt-panel);
}
.gt-panel[hidden] { display: none; }
.gt-panel h4 { margin: 0 0 8px; font-size: 15px; font-weight: 650; }
.gt-panel > p { margin: 0 0 10px; font-size: 13px; line-height: 1.7; opacity: 0.86; }
.gt-row {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; padding: 6px 10px; border-radius: 6px;
  background: rgba(255, 255, 255, 0.06); margin-bottom: 6px;
}
.gt-row::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: var(--gt-liquid); flex-shrink: 0; }
/* 读数条:reduced-motion 下整链关闭时,参数改动仍可在这里读到 */
.gt-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.gt-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.gt-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
`;

/**
 * Gooey 标签栏演示:标签轴(tablist)+ 套 goo 滤镜的液态指示层(胶囊 / 残滴 / 凝滴)。
 * stdDeviation / duration / easing / stretch / goo 为 JS 型参数——订阅 store 后驱动:
 * - 滤镜链逐字 = Bebber 基础 goo 原方(stdDeviation 10、alpha 行 0 0 0 18 -7、RGB 行恒等),
 *   最后一级取 fancy-goo 的 feComposite atop(23b 候选 3:带文字标签必须 atop);
 * - 编排(演示值,非官方):胶囊以行进前缘为锚向后拉伸 scaleX(stretch),原位残滴滞留后收缩,
 *   目标处凝出一颗液滴;全部走 WAAPI 的 transform,进行中再点即从当前视觉位姿续接;
 * - 降级:goo=off 或 CSS.supports 探测失败 → 不挂滤镜、只做位移与宽度补间(普通滑移条);
 *   prefers-reduced-motion: reduce → 整链关闭(路线图 §五-2),胶囊直落;
 * - 液态层由脚本挂载且 aria-hidden、不含可聚焦元素;选中语义只由 aria-selected 承载。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = (): GooParams => ({
    stdDeviation: store.get("stdDeviation") as number,
    duration: store.get("duration") as number,
    stretch: store.get("stretch") as number,
    goo: store.get("goo") as string,
    easing: store.get("easing") as [number, number, number, number],
  });
  const [params, setParams] = useState<GooParams>(readParams);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  activeRef.current = active;
  const [reduced, setReduced] = useState(false);
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const [mounted, setMounted] = useState(false);
  const [filterOk, setFilterOk] = useState<boolean | null>(null);
  const filterOkRef = useRef<boolean | null>(null);
  filterOkRef.current = filterOk;
  const [, setTick] = useState(0);
  // V32:滑移条的目标盒放进 state,提交之后在 useLayoutEffect 里量(见 tabBox 下方)——
  // 渲染函数保持纯:不在渲染体里读布局;提交前后的盒子不一致时也不会把旧盒子写进样式
  const [pillBox, setPillBox] = useState<Box | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const residueRef = useRef<HTMLSpanElement>(null);
  const seedRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const animsRef = useRef<Animation[]>([]);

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
    // SVG 滤镜引用能力探测:失败时液态层不挂滤镜(降级为普通滑移条)
    setFilterOk(
      typeof CSS !== "undefined" && typeof CSS.supports === "function"
        ? CSS.supports("filter", "url(#gt-goo)")
        : false,
    );
    setMounted(true);
    const list = listRef.current;
    const ro =
      typeof ResizeObserver !== "undefined" && list
        ? new ResizeObserver(() => setTick((n) => n + 1))
        : null;
    if (ro && list) {
      ro.observe(list);
      // V32:各标签自己也盯上——标签是等分 + 不换行,字体换入只改各标签的宽,不改列表盒(块级 flex,宽 = 父宽)
      for (const el of Object.values(tabRefs.current)) if (el) ro.observe(el);
    }
    return () => {
      mq.removeEventListener("change", sync);
      ro?.disconnect();
      for (const a of animsRef.current) a.cancel();
      animsRef.current = [];
    };
    // 仅挂载时执行
  }, []);

  /** 标签盒(相对标签轴;offsetParent 即 .gt-list) */
  const tabBox = (key: string): Box | null => {
    const el = tabRefs.current[key];
    if (!el) return null;
    return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
  };
  useLayoutEffect(() => {
    if (!mounted) return;
    const next = tabBox(TABS[active].key);
    setPillBox((prev) =>
      prev && next && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h ? prev : next,
    );
  });

  /** 元素当前视觉盒子(含进行中的 transform → 中断续接的起点),换算到标签轴坐标系 */
  const visualBox = (el: Element, base: Element): Box => {
    const r = el.getBoundingClientRect();
    const b = base.getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
  };

  const insetBox = (b: Box, d: number): Box => ({
    x: b.x + d,
    y: b.y + d,
    w: Math.max(0, b.w - d * 2),
    h: Math.max(0, b.h - d * 2),
  });

  /** 液态编排是否生效:参数 goo=on、浏览器支持滤镜引用、且未要求减少动效 */
  const liquidOn = () =>
    paramsRef.current.goo === "on" && filterOkRef.current !== false && !reducedRef.current;

  const hideExtras = () => {
    if (residueRef.current) residueRef.current.style.visibility = "hidden";
    if (seedRef.current) seedRef.current.style.visibility = "hidden";
  };
  const hideResidue = () => {
    if (residueRef.current) residueRef.current.style.visibility = "hidden";
  };
  const hideSeed = () => {
    if (seedRef.current) seedRef.current.style.visibility = "hidden";
  };

  const stopFlight = () => {
    for (const a of animsRef.current) a.cancel();
    animsRef.current = [];
    hideExtras();
  };

  const play = (el: Element, kfs: Keyframe[], opts: KeyframeAnimationOptions): Animation | null => {
    const a = el.animate(kfs, opts);
    animsRef.current.push(a);
    return a;
  };

  /** 一段滑移:从旧视觉位姿 first 到目标位姿 target(胶囊的布局此刻已是 target) */
  const runFlight = (first: Box, target: Box) => {
    const pill = pillRef.current;
    const residue = residueRef.current;
    const seed = seedRef.current;
    if (!pill || !residue || !seed) return;
    const { duration: D, stretch, easing } = paramsRef.current;
    const E = `cubic-bezier(${easing.join(", ")})`;
    const liquid = liquidOn();
    // 行进方向的前缘作锚:拉伸只向后(朝旧位)延展,尾缘滞后 = 液丝
    const dirRight = target.x + target.w / 2 >= first.x + first.w / 2;
    const lead0 = dirRight ? first.x + first.w : first.x;
    const lead1 = dirRight ? target.x + target.w : target.x;
    const dx = lead0 - lead1;
    const sx0 = target.w > 0 ? first.w / target.w : 1;
    const P = 0.45;
    const at = (k: number) => `translate(${target.x + dx * k}px, ${target.y}px)`;
    pill.style.transformOrigin = dirRight ? "right center" : "left center";

    if (liquid) {
      // 残滴:旧位姿滞留(前段保持原大),随后朝行进方向收缩至消失;比胶囊晚收尾
      Object.assign(residue.style, {
        left: `${first.x}px`,
        top: `${first.y}px`,
        width: `${first.w}px`,
        height: `${first.h}px`,
        transformOrigin: dirRight ? "right center" : "left center",
        visibility: "visible",
      });
      const ra = play(
        residue,
        [
          { transform: "scale(1)", easing: "linear" },
          { transform: "scale(1)", easing: E, offset: P / 1.25 },
          { transform: "scale(0)" },
        ],
        { duration: D * 1.25, fill: "forwards" },
      );
      if (ra) ra.onfinish = () => hideResidue();
      // 凝滴:目标中心先凝出一颗液滴,胶囊到达后与之融合
      const cx = target.x + target.w / 2 - SEED / 2;
      const cy = target.y + target.h / 2 - SEED / 2;
      seed.style.transformOrigin = "center";
      seed.style.visibility = "visible";
      play(
        seed,
        [
          { transform: `translate(${cx}px, ${cy}px) scale(0)`, easing: E },
          { transform: `translate(${cx}px, ${cy}px) scale(1)` },
        ],
        { duration: D * 0.35, fill: "forwards" },
      );
    }

    const stretchMid = (sx0 + (1 - sx0) * P) * stretch;
    const pa = play(
      pill,
      liquid
        ? [
            { transform: `${at(1)} scaleX(${sx0})`, easing: E },
            { transform: `${at(1 - P)} scaleX(${stretchMid})`, easing: E, offset: P },
            { transform: `${at(0)} scaleX(1)` },
          ]
        : [
            { transform: `${at(1)} scaleX(${sx0})`, easing: E },
            { transform: `${at(0)} scaleX(1)` },
          ],
      { duration: D },
    );
    // 胶囊到位即已盖住凝滴;无 WAAPI 时两枚附属液滴从未显示,无需清理
    if (pa) pa.onfinish = () => hideSeed();
    else hideExtras();
  };

  const select = (next: number) => {
    if (next === activeRef.current) return;
    const list = listRef.current;
    const pill = pillRef.current;
    const canFly =
      !!list &&
      !!pill &&
      !reducedRef.current &&
      paramsRef.current.duration > 0 &&
      typeof pill.animate === "function";
    const first = canFly && list && pill ? visualBox(pill, list) : null;
    stopFlight();
    flushSync(() => setActive(next));
    const tb = tabBox(TABS[next].key);
    if (!first || !tb) return;
    runFlight(first, insetBox(tb, INSET));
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

  // 滤镜 id 带条目名,避免同页多实例冲突
  const filterId = `gt-goo-${entryId.replace(/[^a-z0-9]+/gi, "-")}`;
  const liquid = params.goo === "on" && filterOk !== false && !reduced;

  const pillStyle: CSSProperties | undefined = pillBox
    ? (() => {
        const p = insetBox(pillBox, INSET);
        return { width: p.w, height: p.h, transform: `translate(${p.x}px, ${p.y}px)` };
      })()
    : undefined;

  const modeLabel = reduced
    ? "reduce · 直落"
    : liquid
      ? "goo · SVG 滤镜"
      : filterOk === false
        ? "plain · 浏览器不支持 SVG 滤镜引用"
        : "plain · 降级";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="gt-stage">
        {/* goo 滤镜定义:stdDeviation 可调;alpha 行 0 0 0 18 -7(Bebber 基础方逐字),
            RGB 三行恒等保色;最后一级 feComposite atop(fancy-goo 写法)。
            filter region 外扩 + .gt-liquid 的 28px 出血层,双保险防 blur 在容器边被裁;
            与液态层同受 mounted 门控(无 JS 时不注入) */}
        {mounted && (
          <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
            <filter id={filterId} x="-15%" y="-80%" width="130%" height="260%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={params.stdDeviation} result="blur" />
              <feColorMatrix
                in="blur"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </svg>
        )}
        <div className="gt-frame">
          <div className="gt-bar">
            {/* 液态层:脚本挂载(无 JS 即不存在),纯装饰 */}
            {mounted && (
              <div
                className="gt-liquid"
                aria-hidden="true"
                style={liquid ? { filter: `url(#${filterId})` } : undefined}
              >
                <div className="gt-liquid-inner">
                  <span ref={residueRef} className="gt-residue" />
                  <span ref={seedRef} className="gt-seed" />
                  <span ref={pillRef} className="gt-pill" style={pillStyle} />
                </div>
              </div>
            )}
            <div
              ref={listRef}
              className="gt-list"
              role="tablist"
              aria-label="Gooey 标签栏 Gooey tabs"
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
                  id={`gt-tab-${t.key}`}
                  aria-selected={active === i}
                  aria-controls={`gt-panel-${t.key}`}
                  tabIndex={active === i ? 0 : -1}
                  className="gt-tab"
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
              className="gt-panel"
              role="tabpanel"
              id={`gt-panel-${t.key}`}
              aria-labelledby={`gt-tab-${t.key}`}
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
              {t.rows.map((r) => (
                <div key={r} className="gt-row">
                  {r}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="gt-readout">
          <span className="gt-chip">σ {params.stdDeviation}</span>
          <span className="gt-chip">alpha 18/−7 · atop</span>
          <span className="gt-chip">{reduced ? "duration 0 (reduce)" : `${params.duration}ms`}</span>
          <span className="gt-chip">cubic-bezier({params.easing.join(", ")})</span>
          <span className="gt-chip">stretch ×{params.stretch.toFixed(2)}</span>
          <span className="gt-chip">{modeLabel}</span>
        </div>
        <p className="gt-hint">
          点击或用 ←/→ 切换:胶囊滑向新标签,原位残滴收缩、目标处先凝出液滴,拉丝—丝断—滴合;飞行途中再点即从当前位姿续接。
          Click or press ←/→: the pill slides to the new tab while the origin residue shrinks and a droplet condenses at the target;
          click again mid-flight to retarget from the current pose.
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
