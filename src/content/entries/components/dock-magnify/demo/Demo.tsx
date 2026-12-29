import { useCallback, useEffect, useRef, useState } from "react";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type Profile = "gaussian" | "cosine" | "triangular";
type Spread = "push" | "overlap";
type Axis = "bottom" | "side";

interface Params {
  profile: Profile;
  sigma: number;
  maxScale: number;
  spread: Spread;
  axis: Axis;
}

/** 单枚图标在场里的采样:中心到指针的距离 d 与对应的缩放 */
interface Sample {
  d: number;
  scale: number;
}

/** Dock 导航项;当前页只由 aria-current="page" 标记;标签文案经工厂按语言生成 */
const makeItems = (t: DemoT) => [
  { key: "home", label: t("首页", "Home"), current: true },
  { key: "search", label: t("搜索", "Search"), current: false },
  { key: "saved", label: t("收藏", "Saved"), current: false },
  { key: "docs", label: t("文档", "Docs"), current: false },
  { key: "chart", label: t("图表", "Chart"), current: false },
  { key: "settings", label: t("设置", "Settings"), current: false },
] as const;

/** 原创几何图标(内联 SVG,stroke=currentColor;不引第三方图标集) */
function Glyph({ name }: { name: string }) {
  switch (name) {
    case "search":
      return (
        <>
          <circle cx="10.6" cy="10.6" r="5.6" />
          <path d="M14.8 14.8 20 20" />
        </>
      );
    case "saved":
      return (
        <path d="M12 4.6 14.1 9.7 19.6 10.1 15.4 13.7 16.7 19.1 12 16.2 7.3 19.1 8.6 13.7 4.4 10.1 9.9 9.7Z" />
      );
    case "docs":
      return <path d="M7 3.6h6.8L18 7.8v12.6H7zM13.6 3.6v4.4H18M9.6 12h5.2M9.6 15.4h5.2" />;
    case "chart":
      return <path d="M3.6 20.2h16.8M6.4 20.2v-6.4M12 20.2V9.4M17.6 20.2V5.8" />;
    case "settings":
      return (
        <>
          <circle cx="12" cy="12" r="3.1" />
          <path d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M5.8 18.2l1.7-1.7M16.5 7.5l1.7-1.7" />
        </>
      );
    default:
      return <path d="M4 11.2 12 4.4l8 6.8M6.4 10v9.6h11.2V10M10.2 19.6v-4.8h3.6v4.8" />;
  }
}

/**
 * 衰减曲线:gaussian 为 exp(−d²/2σ²);cosine / triangular 以 sigma 作截止半径 R。
 * 全部为社区通行写法(23b 候选 10),Apple 从未公布 Dock 放大曲线——未证实。
 */
function falloff(d: number, profile: Profile, sigma: number): number {
  if (profile === "gaussian") return Math.exp(-(d * d) / (2 * sigma * sigma));
  if (d >= sigma) return 0;
  if (profile === "cosine") return 0.5 * (1 + Math.cos((Math.PI * d) / sigma));
  return 1 - d / sigma;
}

/* 衰减曲线示意图的坐标系:横轴 = 距离 0–240px,纵轴 = 放大增量 0–1.5 */
const CHART = { w: 220, h: 72, l: 8, r: 8, t: 8, b: 16, dMax: 240, sMax: 1.5 };
const xOf = (d: number) =>
  CHART.l + (Math.min(d, CHART.dMax) / CHART.dMax) * (CHART.w - CHART.l - CHART.r);
const yOf = (boost: number) =>
  CHART.h - CHART.b - (Math.min(boost, CHART.sMax) / CHART.sMax) * (CHART.h - CHART.t - CHART.b);

interface CurveProps {
  profile: Profile;
  sigma: number;
  maxScale: number;
  samples: Sample[] | null;
  locale?: DemoLocale;
}

/** 衰减曲线示意(纯装饰,aria-hidden;文字信息由读数 chip 承载) */
function ProfileCurve({ profile, sigma, maxScale, samples, locale }: CurveProps) {
  const t = demoT(locale);
  const pts: string[] = [];
  for (let d = 0; d <= CHART.dMax; d += 4) {
    pts.push(`${xOf(d).toFixed(1)},${yOf(maxScale * falloff(d, profile, sigma)).toFixed(1)}`);
  }
  return (
    <div className="dk-curve" aria-hidden="true">
      <svg
        className="dk-curve-svg"
        width={CHART.w}
        height={CHART.h}
        viewBox={`0 0 ${CHART.w} ${CHART.h}`}
        focusable="false"
      >
        <line
          x1={CHART.l}
          y1={CHART.h - CHART.b}
          x2={CHART.w - CHART.r}
          y2={CHART.h - CHART.b}
          stroke="rgba(233, 237, 243, 0.22)"
          strokeWidth={1}
        />
        <polyline
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={pts.join(" ")}
        />
        {samples?.map((s, i) => (
          <circle key={i} cx={xOf(s.d)} cy={yOf(s.scale - 1)} r={3} fill="var(--text)" />
        ))}
        <text x={CHART.l} y={CHART.h - 4}>
          0
        </text>
        <text x={CHART.w - CHART.r} y={CHART.h - 4} textAnchor="end">
          {CHART.dMax}px
        </text>
      </svg>
      <div className="dk-curve-info">
        <span>
          <strong>{profile}</strong> · σ {sigma}px{t(" · 峰值 ", " · peak ")}{(1 + maxScale).toFixed(2)}×
        </span>
        <span className="dk-curve-sub">{t("横轴 = 图标中心到指针的距离 · 纵轴 = 放大增量", "x: distance from icon center to pointer · y: magnification boost")}</span>
      </div>
    </div>
  );
}

const css = `
.dk-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 8px; }
@media (max-width: 900px) {
  .dk-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
.dk-caption { height: 20px; margin: 0; font-size: 13px; font-weight: 650; color: var(--text); }
.dk-nav { padding: 6px 10px; border-radius: 22px; }

/* Dock 列表:position: relative 让槽位的 offsetLeft/Top 以它为参照;底板是独立的装饰层 */
.dk-dock {
  position: relative; display: flex; align-items: flex-end; gap: 8px;
  margin: 0; padding: 8px 10px; list-style: none;
}
/* 底板:推开时按增量宽度做 scale(只写 transform),与图标的居中扩张同步 */
.dk-bar {
  position: absolute; inset: 0; border-radius: 18px;
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--surface) 86%, transparent);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.24);
  transform-origin: 50% 50%; pointer-events: none;
}
.dk-stage[data-axis="side"] .dk-dock { flex-direction: column; align-items: flex-start; }

/* 槽位 = 静止几何;放大态下 48×48 的固定盒(48 为演示值),链接绝对填充 */
.dk-slot { position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.dk-stage[data-live="true"] .dk-slot { display: block; width: 48px; height: 48px; }
.dk-stage[data-axis="side"]:not([data-live="true"]) .dk-slot { flex-direction: row; gap: 6px; }
.dk-item {
  position: relative; display: grid; place-items: center;
  width: 48px; height: 48px; border-radius: 12px;
  color: var(--text-dim); text-decoration: none;
  transform-origin: 50% 100%;
}
.dk-stage[data-axis="side"] .dk-item { transform-origin: 0% 50%; }
.dk-stage[data-live="true"] .dk-item { position: absolute; left: 0; top: 0; will-change: transform; }
.dk-item:hover { background: var(--fill-1); color: var(--text); }
.dk-item:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.dk-glyph { width: 28px; height: 28px; display: block; }

/* 可访问名称载体:视觉隐藏的链接文字 */
.dk-sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%);
  white-space: nowrap; border: 0;
}
/* 当前页小圆点:装饰,语义只由 aria-current 承载 */
.dk-dot {
  position: absolute; left: 50%; bottom: 3px; width: 4px; height: 4px;
  margin-left: -2px; border-radius: 50%; background: var(--accent);
}
/* 标签:静态形态常显;放大形态下改由顶部说明行承载 */
.dk-label { font-size: 11px; line-height: 1.3; color: var(--text-dim); white-space: nowrap; }
.dk-stage[data-live="true"] .dk-label { display: none; }

.dk-curve {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px;
  width: min(520px, 100%); padding: 8px 10px; box-sizing: border-box;
  border-radius: 10px; background: var(--surface-2); border: 1px solid var(--border);
}
.dk-curve-svg { flex: 0 0 auto; display: block; }
.dk-curve-svg text { fill: var(--text-faint); font-size: 9px; font-family: var(--font-mono); }
.dk-curve-info {
  flex: 1 1 160px; display: flex; flex-direction: column; gap: 2px;
  font-size: 11.5px; line-height: 1.35; color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}
.dk-curve-info strong { color: var(--text); font-weight: 600; }
.dk-curve-sub { color: var(--text-faint); }
.dk-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.dk-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); white-space: nowrap; }
.dk-hint {
  max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6;
  color: var(--text-faint); text-align: left;
}
/* 窄屏(≤480px):槽位缩小并按 3 列换行,静止与放大形态都不出舞台 */
@media (max-width: 480px) {
  .dk-dock { flex-wrap: wrap; justify-content: center; gap: 6px; max-width: 150px; }
  .dk-stage[data-axis="side"] .dk-dock { flex-direction: column; flex-wrap: nowrap; align-items: flex-start; }
  .dk-stage[data-live="true"] .dk-slot { width: 40px; height: 40px; }
  .dk-item { width: 40px; height: 40px; }
  .dk-glyph { width: 24px; height: 24px; }
}
`;

/**
 * Dock 放大导航演示:profile / sigma / maxScale / spread / axis 为 JS 型(订阅 store),
 * settleMs 为 CSS 型(--dk-settle,回落过渡)。
 * 放大只在 (hover: hover) and (pointer: fine) 且非 reduced-motion 时启动;每帧只在
 * rAF 回调里逐枚写 transform(translate + scale),不改布局、不经 CSS 变量。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const navItems = makeItems(t);
  const storeRef = useRef(store);
  storeRef.current = store;
  const read = useCallback(
    (): Params => ({
      profile: storeRef.current.get("profile") as Profile,
      sigma: Number(storeRef.current.get("sigma")),
      maxScale: Number(storeRef.current.get("maxScale")),
      spread: storeRef.current.get("spread") as Spread,
      axis: storeRef.current.get("axis") as Axis,
    }),
    [],
  );
  const [params, setParams] = useState<Params>(read);
  const [hoverFine, setHoverFine] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [samples, setSamples] = useState<Sample[] | null>(null);
  const [caption, setCaption] = useState("");

  const listRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const slotRefs = useRef<(HTMLLIElement | null)[]>([]);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef(0);
  const baseRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const live = hoverFine && !reduced;

  useEffect(() => store.subscribe(() => setParams(read())), [store, read]);

  // 轴向切换后布局变了:清掉底板的 scale,下次进入时重量
  useEffect(() => {
    const bar = barRef.current;
    if (bar) {
      bar.style.transition = "none";
      bar.style.transform = "";
    }
  }, [params.axis]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setHoverFine(hover.matches);
      setReduced(motion.matches);
    };
    sync();
    hover.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    return () => {
      hover.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  /** 停止跟踪并瞬时清空(触屏 / reduced-motion / 卸载) */
  const reset = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    pointerRef.current = null;
    for (const el of itemRefs.current) {
      if (!el) continue;
      el.style.transition = "none";
      el.style.transform = "";
    }
    const bar = barRef.current;
    if (bar) {
      bar.style.transition = "none";
      bar.style.transform = "";
    }
    setSamples(null);
    setCaption("");
  }, []);

  /** 指针离开:回落过渡由 --dk-settle 驱动 */
  const settle = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    pointerRef.current = null;
    const easing = "transform var(--dk-settle, 200ms) cubic-bezier(0.2, 0, 0, 1)";
    for (const el of itemRefs.current) {
      if (!el) continue;
      el.style.transition = easing;
      el.style.transform = "";
    }
    const bar = barRef.current;
    if (bar) {
      bar.style.transition = easing;
      bar.style.transform = "";
    }
    setSamples(null);
    setCaption("");
  }, []);

  /** 跟踪开始:去掉回落过渡,逐帧直写;同时量一次静止几何(列表不受 transform 影响) */
  const arm = () => {
    for (const el of itemRefs.current) if (el) el.style.transition = "none";
    const bar = barRef.current;
    if (bar) bar.style.transition = "none";
    const list = listRef.current;
    if (list) baseRef.current = { w: list.offsetWidth, h: list.offsetHeight };
  };

  const frame = useCallback(() => {
    rafRef.current = 0;
    const list = listRef.current;
    const p = pointerRef.current;
    if (!list || !p) return;
    const { profile, sigma, maxScale, spread, axis } = paramsRef.current;
    const vertical = axis === "side";
    const slots = slotRefs.current;
    const items = itemRefs.current;
    const extras: number[] = [];
    const scales: number[] = [];
    const next: Sample[] = [];
    let total = 0;
    let nearest = -1;
    let nearestD = Infinity;
    let hit = false;
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i];
      if (!slot) {
        extras.push(0);
        scales.push(1);
        continue;
      }
      const center = vertical
        ? slot.offsetTop + slot.offsetHeight / 2
        : slot.offsetLeft + slot.offsetWidth / 2;
      const base = vertical ? slot.offsetHeight : slot.offsetWidth;
      const d = Math.abs((vertical ? p.y : p.x) - center);
      const scale = 1 + maxScale * falloff(d, profile, sigma);
      const extra = base * (scale - 1);
      extras.push(extra);
      scales.push(scale);
      next.push({ d, scale });
      total += extra;
      if (d < nearestD) {
        nearestD = d;
        nearest = i;
        hit = d <= base / 2;
      }
    }
    // 推开:按左侧累计增量平移,再整体居中——只写 transform,布局不变
    let pushed = 0;
    for (let i = 0; i < items.length; i += 1) {
      const el = items[i];
      if (el) {
        const shift = spread === "push" ? pushed + extras[i] / 2 - total / 2 : 0;
        el.style.transform = vertical
          ? `translateY(${shift}px) scale(${scales[i]})`
          : `translateX(${shift}px) scale(${scales[i]})`;
      }
      pushed += extras[i];
    }
    // 底板随推开同步变宽:图标的居中扩张 = 两侧各 total/2,底板按同一比例 scale
    const bar = barRef.current;
    const base = baseRef.current;
    if (bar && base.w > 0 && base.h > 0) {
      const grow = spread === "push" ? total : 0;
      const sx = vertical ? 1 : (base.w + grow) / base.w;
      const sy = vertical ? (base.h + grow) / base.h : 1;
      bar.style.transform = sx === 1 && sy === 1 ? "" : `scale(${sx}, ${sy})`;
    }
    setSamples(next);
    const label = nearest >= 0 && hit ? navItems[nearest]?.label ?? "" : "";
    setCaption((prev) => (prev === label ? prev : label));
  }, []);

  // 降级形态(触屏 / reduced-motion):放大整体关闭
  useEffect(() => {
    if (live) return;
    reset();
  }, [live, reset]);

  useEffect(
    () => () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  // 指针坐标以 Dock 列表(未变形)的边框盒左上角为原点
  const track = (clientX: number, clientY: number) => {
    const list = listRef.current;
    if (!list) return;
    const r = list.getBoundingClientRect();
    pointerRef.current = { x: clientX - r.left, y: clientY - r.top };
    if (!rafRef.current) rafRef.current = window.requestAnimationFrame(frame);
  };

  /** 键盘等价:焦点(仅 focus-visible)落进链接时,以该链接中心作为「指针位置」 */
  const focusSlot = (target: HTMLElement) => {
    if (!target.matches(":focus-visible")) return;
    const idx = itemRefs.current.indexOf(target as HTMLAnchorElement);
    const slot = slotRefs.current[idx];
    if (!slot) return;
    arm();
    pointerRef.current =
      paramsRef.current.axis === "side"
        ? { x: 0, y: slot.offsetTop + slot.offsetHeight / 2 }
        : { x: slot.offsetLeft + slot.offsetWidth / 2, y: 0 };
    frame();
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="dk-stage" data-live={live} data-axis={params.axis}>
        <p className="dk-caption" aria-hidden="true">
          {caption}
        </p>
        <nav
          className="dk-nav"
          aria-label={t("Dock 快捷导航 dock navigation", "Dock navigation")}
          onPointerEnter={() => {
            if (live) arm();
          }}
          onPointerMove={(e) => {
            if (live) track(e.clientX, e.clientY);
          }}
          onPointerLeave={() => {
            if (live) settle();
          }}
          onFocus={(e) => {
            if (live) focusSlot(e.target as HTMLElement);
          }}
          onBlur={() => {
            if (live) settle();
          }}
        >
          <ul className="dk-dock" ref={listRef}>
            <span className="dk-bar" aria-hidden="true" ref={barRef} />
            {navItems.map((item, i) => (
              <li
                key={item.key}
                className="dk-slot"
                ref={(el) => {
                  slotRefs.current[i] = el;
                }}
              >
                <a
                  className="dk-item"
                  href={`#dk-${item.key}`}
                  aria-current={item.current ? "page" : undefined}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  onClick={(e) => e.preventDefault()}
                >
                  <svg
                    className="dk-glyph"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    focusable="false"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <Glyph name={item.key} />
                  </svg>
                  <span className="dk-sr">{item.label}</span>
                  {item.current && <span className="dk-dot" aria-hidden="true" />}
                </a>
                <span className="dk-label" aria-hidden="true">
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </nav>
        <ProfileCurve
          profile={params.profile}
          sigma={params.sigma}
          maxScale={params.maxScale}
          samples={samples}
          locale={locale}
        />
        <div className="dk-readout">
          <span className="dk-tag">{params.profile}</span>
          <span className="dk-tag">σ {params.sigma}px</span>
          <span className="dk-tag">{t("峰值 ", "Peak ")}{(1 + params.maxScale).toFixed(2)}×</span>
          <span className="dk-tag">{params.spread === "push" ? t("推开邻位", "Push neighbors") : t("原地放大", "Scale in place")}</span>
          <span className="dk-tag">{live ? t("指针场已启用", "Pointer field active") : reduced ? t("RM · 放大关闭", "RM · magnify off") : t("触屏 / 无悬停 · 静态", "Touch / no hover · static")}</span>
        </div>
        <p className="dk-hint">
          {t(
            "指针在 Dock 上横移:图标按到指针的距离放大,邻位被推开让位;Tab 逐项聚焦时放大跟随焦点。触屏与 prefers-reduced-motion 下为静态图标条,标签常显。",
            "Sweep the pointer across the dock: icons grow by distance, neighbors push aside; Tab focus drives it too. Touch and prefers-reduced-motion get a static strip with labels.",
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
