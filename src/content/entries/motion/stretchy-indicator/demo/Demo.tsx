import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface TabDef {
  key: string;
  zh: string;
  en: string;
}

interface Rect {
  x: number;
  w: number;
}

interface LegParams {
  stretch: number;
  duration: number;
  easing: [number, number, number, number];
  anchor: string;
  physics: string;
}

/** 一次换位(位移 + 形变)的全部状态;几何单位均为轨道内容系 px */
interface Leg {
  physics: "tween" | "spring";
  x0: number;
  w0: number;
  x1: number;
  w1: number;
  dir: number;
  /** 首帧时间戳(rAF now);<0 表示尚未起跑 */
  start: number;
  duration: number;
  ease: (t: number) => number;
  stretch: number;
  anchor: string;
  /** 弹簧归一化状态:位移进度 p、速度 v(1/s)、已模拟毫秒数 sim */
  p: number;
  v: number;
  sim: number;
  /** 读数:位移段形变峰(width / 刚性插值宽度)、回弹谷(width / w1) */
  peak: number;
  valley: number;
}

/** 四枚标签长短不一:宽度差才让 FLIP 逆缩放有意义(t 为翻译函数,zh 字段随语言取值,en 字段保持英文恒定) */
const makeTabs = (t: DemoT): TabDef[] => [
  { key: "overview", zh: t("概览", "Overview"), en: "Overview" },
  { key: "details", zh: t("明细", "Details"), en: "Details" },
  { key: "settings", zh: t("设置与偏好", "Settings"), en: "Settings" },
  { key: "about", zh: t("关于", "About"), en: "About" },
];

/** 中段基础宽度(px):实际宽度 = scaleX × 该值(实现常量) */
const CORE_BASE = 100;
/** 弹簧参数 = 站内 motion/slot-spring 档位(mass 1):ζ≈0.722、过冲≈3.8% */
const STIFFNESS = 300;
const DAMPING = 25;
/** 半隐式欧拉固定子步(ms)与单帧推进上限(ms) */
const SUB_DT = 4;
const MAX_FRAME = 64;
/** 回弹段幅度比(演示值)与形变下限(23b 候选 2 演示值红线) */
const REBOUND = 0.75;
const MIN_SCALE = 0.6;

const OMEGA = Math.sqrt(STIFFNESS);
const ZETA = DAMPING / (2 * OMEGA);
/** 阶跃响应到达过冲峰值的时刻(ms):π / (ω₀·√(1−ζ²)) */
const T_PEAK = (Math.PI / (OMEGA * Math.sqrt(1 - ZETA * ZETA))) * 1000;

/** cubic-bezier(x1,y1,x2,y2) 求值:输入归一化时间,输出进度(牛顿迭代 + 二分兜底) */
function cubicBezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const ax = 3 * x1 - 3 * x2 + 1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;
  const sampleX = (s: number) => ((ax * s + bx) * s + cx) * s;
  const sampleY = (s: number) => ((ay * s + by) * s + cy) * s;
  const sampleDX = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let s = x;
    for (let i = 0; i < 8; i++) {
      const d = sampleDX(s);
      if (Math.abs(d) < 1e-6) break;
      const err = sampleX(s) - x;
      s -= err / d;
      if (Math.abs(err) < 1e-5) break;
    }
    if (s < 0 || s > 1 || !Number.isFinite(s)) {
      let lo = 0;
      let hi = 1;
      s = 0.5;
      for (let i = 0; i < 40; i++) {
        s = (lo + hi) / 2;
        if (sampleX(s) < x) lo = s;
        else hi = s;
      }
    }
    return sampleY(Math.min(1, Math.max(0, s)));
  };
}

const css = `
.si-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 20px; }
@media (max-width: 900px) {
  .si-stage { position: static; padding: var(--plate-h, 40px) 12px 12px; }
}
/* 英文页 360 档:标签英文更长(Overview / Details / Settings / About),轨道 306px 比场地的 270px 还宽、右端被裁 →
   缩内边距与字号把轨道收进场内(实测收后 261px);中文页标签短,不触发 */
@media (max-width: 480px) {
  html[lang="en"] .si-tab { padding: 0 6px; font-size: 13px; }
  html[lang="en"] .si-rail { gap: 2px; }
}
.si-rail {
  position: relative;
  display: inline-flex; align-items: stretch; gap: 4px;
  padding: 4px; margin: 0;
  border-radius: 12px;
  background: color-mix(in srgb, var(--border) 30%, transparent);
  max-width: 100%;
}
.si-tab {
  position: relative; z-index: 2; flex: 0 0 auto;
  border: 0; background: transparent; cursor: pointer;
  padding: 0 clamp(10px, 2.6vw, 18px); height: 40px;
  font-size: 14px; font-family: inherit; font-weight: 500;
  color: var(--text-dim); white-space: nowrap; border-radius: 9px;
}
.si-tab:hover { color: var(--text); }
.si-tab[aria-selected="true"] { color: var(--accent-strong); font-weight: 650; }
/* 焦点环不在此覆盖:沿用 global.css 的 :focus-visible(2px accent + offset 1px) */
.si-line {
  position: absolute; left: 0; width: 0;
  top: var(--si-inset, 4px); bottom: var(--si-inset, 4px);
  z-index: 1; pointer-events: none;
}
.si-line:not([data-ready="true"]) { visibility: hidden; }
/* 胶囊 = accent 低透明叠在卡面上(明暗两主题下都清楚可辨),顶部 1px 内侧高光 */
.si-core, .si-cap {
  position: absolute; top: 0; left: 0;
  background: color-mix(in srgb, var(--accent) 26%, var(--surface));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
  will-change: transform;
}
.si-core { width: ${CORE_BASE}px; height: 100%; transform-origin: left center; }
.si-cap { width: var(--si-cap, 40px); height: var(--si-cap, 40px); border-radius: 50%; }
.si-panel { width: min(440px, 100%); padding: 12px 16px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); min-height: 64px; }
.si-panel h4 { margin: 0 0 4px; font-size: 15px; font-weight: 650; }
.si-panel p { margin: 0; font-size: 13px; line-height: 1.7; color: var(--text-dim); }
.si-actions { display: flex; align-items: center; gap: 10px; }
.si-replay {
  border: 1px solid var(--border-strong); background: var(--surface); color: var(--text);
  font: inherit; font-size: 13px; padding: 6px 14px; border-radius: 999px; cursor: pointer;
}
.si-replay:disabled { opacity: 0.45; cursor: not-allowed; }
.si-readout { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.si-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.si-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
`;

/**
 * 弹性拉伸指示器:一枚常驻胶囊在分段标签间换位时先拉长再回弹(FLIP 逆缩放 + 形变包络)。
 * - pillInset 为 CSS 变量型(--si-inset);stretch / duration / easing / anchor / physics 为 JS 型;
 * - 三片式渲染:端帽 translateX、中段 scaleX——端帽始终为正圆,全程只动 transform;
 * - 位移段(t ∈ [0,1]):刚性 FLIP 插值 + 正弦拉伸包络 sin(πt),宽度/刚性宽度的峰值恰为 stretch;
 *   anchor 决定哪条边走刚性轨迹(前缘 / 居中 / 后缘);
 * - 回弹段(时长 = 位移段的一半):围绕落点居中收缩再回到 1,谷值夹在 MIN_SCALE 以上;
 * - 位移物理:tween(duration + easing)或 spring(300/25 半隐式欧拉,4ms 子步,速度接力);
 * - 中断续接:新一段从当前视觉几何(与速度)出发;单 rAF,到点停帧;
 * - ARIA:APG Tabs(tablist/tab/tabpanel + aria-selected),roving tabindex + 方向键/Home/End;
 *   面板内容预载 → 选中随焦点;胶囊 aria-hidden 且 pointer-events:none;reduced-motion 直落。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const TABS = makeTabs(t);
  const store = getEntryStore(entryId, schema);
  const readParams = (): LegParams => ({
    stretch: store.get("stretch") as number,
    duration: store.get("duration") as number,
    easing: store.get("easing") as [number, number, number, number],
    anchor: store.get("anchor") as string,
    physics: store.get("physics") as string,
  });
  const [params, setParams] = useState<LegParams>(readParams);
  const [selected, setSelected] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [readout, setReadout] = useState({ peak: 1, valley: 1, elapsed: 0, note: t("待换位 idle", "idle") });
  const [canReplay, setCanReplay] = useState(false);

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const railRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const coreRef = useRef<HTMLSpanElement>(null);
  const capLRef = useRef<HTMLSpanElement>(null);
  const capRRef = useRef<HTMLSpanElement>(null);
  const capSizeRef = useRef(40);
  const rafRef = useRef<number | null>(null);
  const legRef = useRef<Leg | null>(null);
  /** 当前屏幕上的几何(每帧更新;中断续接的出发点) */
  const visRef = useRef<Rect>({ x: 0, w: 0 });
  const selectedRef = useRef(0);
  const lastRef = useRef<number | null>(null);
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    // readParams 只读 store
    [store],
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  /** 把几何写进三片:端帽 translateX,中段 translateX + scaleX */
  const render = (x: number, w: number) => {
    visRef.current = { x, w };
    const core = coreRef.current;
    const capL = capLRef.current;
    const capR = capRRef.current;
    if (!core || !capL || !capR) return;
    const cap = capSizeRef.current;
    const inner = Math.max(0.001, w - cap);
    capL.style.transform = `translateX(${x}px)`;
    capR.style.transform = `translateX(${x + w - cap}px)`;
    core.style.transform = `translateX(${x + cap / 2}px) scaleX(${inner / CORE_BASE})`;
  };

  const measure = (i: number): Rect => {
    const el = tabRefs.current[i];
    return el ? { x: el.offsetLeft, w: el.offsetWidth } : { x: 0, w: 0 };
  };

  const stopRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const syncCap = () => {
    const line = lineRef.current;
    if (!line) return;
    const cap = Math.max(2, line.offsetHeight || 40);
    capSizeRef.current = cap;
    line.style.setProperty("--si-cap", `${cap}px`);
  };

  /** 弹簧推进:4ms 固定子步半隐式欧拉,单帧推进封顶 MAX_FRAME ms */
  const integrate = (leg: Leg, elapsed: number) => {
    const target = Math.min(leg.sim + MAX_FRAME, elapsed);
    while (leg.sim + SUB_DT <= target + 1e-9) {
      const h = SUB_DT / 1000;
      const acc = -STIFFNESS * (leg.p - 1) - DAMPING * leg.v;
      leg.v += acc * h;
      leg.p += leg.v * h;
      leg.sim += SUB_DT;
    }
  };

  /** 某一时刻的几何与完成判定 */
  const rectAt = (leg: Leg, elapsed: number): { left: number; width: number; done: boolean } => {
    const T = leg.physics === "tween" ? leg.duration : T_PEAK;
    const dx = leg.x1 - leg.x0;
    const a = leg.stretch - 1;
    if (elapsed >= T) {
      // 回弹段:围绕落点居中收缩再回到 1(基准取当前进度下的刚性宽度,与位移段末帧连续)
      const u = Math.min(1, (elapsed - T) / (T / 2));
      const p = leg.physics === "tween" ? 1 : leg.p;
      const wr = leg.w0 + (leg.w1 - leg.w0) * p;
      const width = Math.max(MIN_SCALE * leg.w1, wr * (1 - a * REBOUND * Math.sin(Math.PI * u) * (1 - u)));
      leg.valley = Math.min(leg.valley, width / leg.w1);
      const rested = leg.physics === "tween" || (Math.abs(1 - leg.p) < 0.002 && Math.abs(leg.v * dx) < 1);
      return { left: leg.x0 + dx * p + (wr - width) / 2, width, done: u >= 1 && rested };
    }
    // 位移段:刚性 FLIP 插值 + 正弦拉伸包络
    const t = elapsed / T;
    const p = leg.physics === "tween" ? leg.ease(t) : leg.p;
    const lb = leg.x0 + dx * p;
    const wb = leg.w0 + (leg.w1 - leg.w0) * p;
    const width = wb + a * wb * Math.sin(Math.PI * t);
    leg.peak = Math.max(leg.peak, width / wb);
    let left: number;
    if (leg.anchor === "center") left = lb + wb / 2 - width / 2;
    else if (leg.anchor === "leading") left = leg.dir > 0 ? lb + wb - width : lb;
    else left = leg.dir > 0 ? lb : lb + wb - width;
    return { left, width, done: false };
  };

  const frame = (now: number) => {
    rafRef.current = null;
    const leg = legRef.current;
    if (!leg) return;
    if (leg.start < 0) leg.start = now;
    const elapsed = now - leg.start;
    if (leg.physics === "spring") integrate(leg, elapsed);
    const r = rectAt(leg, elapsed);
    render(r.left, Math.min(r.width, railRef.current?.offsetWidth ?? r.width));
    if (r.done || elapsed > 2400) {
      render(leg.x1, leg.w1);
      legRef.current = null;
      setReadout({
        peak: leg.peak,
        valley: leg.valley,
        elapsed: Math.round(elapsed),
        note: leg.physics === "spring" ? "spring 300/25" : "tween",
      });
      return;
    }
    rafRef.current = requestAnimationFrame(frame);
  };

  /** 发起一次换位:从当前视觉几何(与 spring 档的速度)续接到第 i 项 */
  const startLeg = (i: number) => {
    const target = measure(i);
    const line = lineRef.current;
    if (!line) return;
    syncCap();
    stopRaf();
    const old = legRef.current;
    const from = visRef.current;
    legRef.current = null;
    if (reducedRef.current || (Math.abs(target.x - from.x) < 0.5 && Math.abs(target.w - from.w) < 0.5)) {
      render(target.x, target.w);
      setReadout((r) => ({ ...r, peak: 1, valley: 1, elapsed: 0, note: reducedRef.current ? t("reduced-motion 直落", "reduced-motion: direct landing") : r.note }));
      return;
    }
    const p = paramsRef.current;
    // 速度接力:上一段若是 spring,把像素速度换算到新一段的归一化进度上
    let v0 = 0;
    if (old && old.physics === "spring") {
      const dxNew = target.x - from.x;
      if (Math.abs(dxNew) > 0.5) v0 = (old.v * (old.x1 - old.x0)) / dxNew;
    }
    legRef.current = {
      physics: p.physics === "spring" ? "spring" : "tween",
      x0: from.x,
      w0: from.w,
      x1: target.x,
      w1: target.w,
      dir: target.x >= from.x ? 1 : -1,
      start: -1,
      duration: p.duration,
      ease: cubicBezier(p.easing[0], p.easing[1], p.easing[2], p.easing[3]),
      stretch: p.stretch,
      anchor: p.anchor,
      p: 0,
      v: v0,
      sim: 0,
      peak: 1,
      valley: 1,
    };
    setReadout((r) => ({ ...r, note: t("换位中 moving", "moving") }));
    rafRef.current = requestAnimationFrame(frame);
  };

  const select = (i: number, focus: boolean) => {
    const idx = Math.max(0, Math.min(TABS.length - 1, i));
    if (idx !== selectedRef.current) {
      lastRef.current = selectedRef.current;
      selectedRef.current = idx;
      setSelected(idx);
      setCanReplay(true);
      startLeg(idx);
    }
    if (focus) tabRefs.current[idx]?.focus();
  };

  /** 重播上一次换位:先瞬时回到出发点,再走同一段 */
  const replay = () => {
    const from = lastRef.current;
    if (from === null || from === selectedRef.current) return;
    const r = measure(from);
    render(r.x, r.w);
    startLeg(selectedRef.current);
  };

  /** 尺寸/内缩变化:停帧并按当前选中项重摆(不走动画) */
  const snap = () => {
    stopRaf();
    legRef.current = null;
    syncCap();
    const r = measure(selectedRef.current);
    render(r.x, r.w);
    if (lineRef.current) lineRef.current.dataset.ready = "true";
  };

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => snap());
    for (const el of tabRefs.current) if (el) ro.observe(el);
    if (lineRef.current) ro.observe(lineRef.current);
    return () => ro.disconnect();
    // snap 只用 ref
  }, []);

  useEffect(() => {
    snap();
    // 参数变化即重摆
  }, [params, reduced]);

  useEffect(() => () => stopRaf(), []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let target = -1;
    if (e.key === "ArrowRight") target = (selected + 1) % TABS.length;
    else if (e.key === "ArrowLeft") target = (selected - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = TABS.length - 1;
    if (target >= 0) {
      e.preventDefault();
      select(target, true); // 内容已预载 → 选中随焦点(APG 自动激活)
    }
  };

  const activeDef = TABS[selected];

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="si-stage">
        <div
          ref={railRef}
          className="si-rail"
          role="tablist"
          aria-label={t("视图分段 View segments", "View segments")}
          onKeyDown={onKeyDown}
        >
          {/* 胶囊指示器:装饰层,JS 注入;aria-hidden + pointer-events:none */}
          <span ref={lineRef} className="si-line" aria-hidden="true">
            <span ref={coreRef} className="si-core" />
            <span ref={capLRef} className="si-cap" />
            <span ref={capRRef} className="si-cap" />
          </span>
          {TABS.map((tab, i) => (
            <button
              key={tab.key}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`si-tab-${tab.key}`}
              className="si-tab"
              title={tab.en}
              aria-selected={selected === i}
              aria-controls="si-panel"
              tabIndex={selected === i ? 0 : -1}
              onClick={() => select(i, false)}
            >
              {tab.zh}
            </button>
          ))}
        </div>
        <div
          className="si-panel"
          role="tabpanel"
          id="si-panel"
          aria-labelledby={`si-tab-${activeDef.key}`}
          tabIndex={0}
        >
          <h4>{t(`${activeDef.zh} ${activeDef.en}`, activeDef.en)}</h4>
          <p>
            {reduced
              ? t(
                  "reduced-motion:胶囊直落目标槽位,不位移不形变。 The capsule lands directly: no translation, no deformation.",
                  "reduced-motion: the capsule lands directly in the target slot — no translation, no deformation.",
                )
              : t(
                  "换位 = 位移 + 形变:先拉长再回弹;连点换位时从中断处续接。 A move = translation + deformation: stretch first, then rebound; rapid retargets continue from the interruption.",
                  "A move = translation + deformation: stretch first, then rebound; rapid retargets continue from the interruption.",
                )}
          </p>
        </div>
        <div className="si-actions">
          <button type="button" className="si-replay" onClick={replay} disabled={!canReplay}>
            {t("重播上一次换位 Replay last move", "Replay last move")}
          </button>
        </div>
        <div className="si-readout">
          <span className="si-tag">{t("拉伸峰 peak ×", "Peak ×")}{readout.peak.toFixed(2)}</span>
          <span className="si-tag">{t("回弹谷 valley ×", "Valley ×")}{readout.valley.toFixed(2)}</span>
          <span className="si-tag">{t(`耗时 ${readout.elapsed}ms`, `${readout.elapsed}ms`)}</span>
          <span className="si-tag">{readout.note}</span>
        </div>
        <p className="si-hint">
          {params.anchor === "leading"
            ? t(
                "点击标签或用方向键换位;胶囊前缘先行、中段拉伸(anchor=leading),到位后回弹收拢。端帽始终为正圆,全程只动 transform。 Click a tab or use the arrow keys; the capsule's leading edge goes first while its core stretches (anchor=leading), then it rebounds on arrival. The end caps stay round — transform only.",
                "Click a tab or use the arrow keys; the capsule's leading edge goes first while its core stretches (anchor=leading), then it rebounds on arrival. The end caps stay round — transform only.",
              )
            : params.anchor === "center"
              ? t(
                  "点击标签或用方向键换位;胶囊两端对称拉伸(anchor=center),到位后居中回弹收拢。端帽始终为正圆,全程只动 transform。 Click a tab or use the arrow keys; the capsule stretches symmetrically from the center (anchor=center), then it rebounds on arrival. The end caps stay round — transform only.",
                  "Click a tab or use the arrow keys; the capsule stretches symmetrically from the center (anchor=center), then it rebounds on arrival. The end caps stay round — transform only.",
                )
              : t(
                  "点击标签或用方向键换位;胶囊后缘按曲线走、前缘先冲过头(anchor=trailing),到位后回弹收拢。端帽始终为正圆,全程只动 transform。 Click a tab or use the arrow keys; the capsule's trailing edge follows the curve while the front overshoots (anchor=trailing), then it rebounds on arrival. The end caps stay round — transform only.",
                  "Click a tab or use the arrow keys; the capsule's trailing edge follows the curve while the front overshoots (anchor=trailing), then it rebounds on arrival. The end caps stay round — transform only.",
                )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
