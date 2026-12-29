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

interface WaterParams {
  amplitude: number;
  wavelength: number;
  duration: number;
  deepLevel: number;
  shallowLevel: number;
}

type ThemeName = "dark" | "light";
interface Geom {
  cx: number;
  cy: number;
  R: number;
}

const TWO_PI = Math.PI * 2;
/** 沿液面的采样点数(§6.1「沿 x 采样 η(x,t) 连折线」) */
const SAMPLES = 64;
/** path 出血(px):防液缘贴裁剪圈露缝 */
const BLEED = 6;

/**
 * 缓动曲线 cubic-bezier(0.3, 0, 0.2, 1) —— 调研 20§6.3 记录的液块曲线。
 * 液位由 JS 逐帧驱动,进度 y(t) 本地二分反解。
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

/**
 * 液面波形(调研 20§6.1/§2.6):η(u,t) = A1·sin(k1·u − ω1·t) + A2·sin(k2·u − ω2·t + φ)。
 * 固定比例取调研记录值:A2 = A1×3/8(A1=8/A2=3)、λ2 = λ1×2/3(λ≈宽度/2 与 /3)、
 * 角速比 ω2/ω1 = 1.618(不可通约 → 拍效应防机械循环,§2.6)。
 * ω1 = 2π(主波周期 1s)是 demo 调参值——调研只核验比值,不核验绝对角速度。
 */
function waveSurface(u: number, time: number, a1: number, l1: number): number {
  const A = Math.max(a1, 0.001);
  const a2 = A * 0.375;
  const l = Math.max(l1, 1);
  const l2 = l * (2 / 3);
  const k1 = TWO_PI / l;
  const k2 = TWO_PI / l2;
  const w1 = TWO_PI;
  const w2 = w1 * 1.618;
  const phi = Math.PI / 2;
  return A * Math.sin(k1 * u - w1 * time) + a2 * Math.sin(k2 * u - w2 * time + phi);
}

/** 液面 path:均值液位 = 液位档,相位 −ωt 即水平循环平移;底边延伸出血后闭合 */
function buildWavePath(g: Geom, level: number, time: number, p: WaterParams): string {
  const amp = Math.max(p.amplitude, 0.001);
  const lvl = Math.min(100, Math.max(0, level));
  const surfaceY = g.cy + g.R - (lvl / 100) * 2 * g.R;
  const x0 = g.cx - g.R - BLEED;
  const x1 = g.cx + g.R + BLEED;
  const bottomY = g.cy + g.R + BLEED;
  let d = "";
  for (let i = 0; i <= SAMPLES; i += 1) {
    const x = x0 + ((x1 - x0) * i) / SAMPLES;
    const y = surfaceY + waveSurface(x, time, amp, p.wavelength);
    d += `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return `${d}L ${x1.toFixed(2)} ${bottomY.toFixed(2)} L ${x0.toFixed(2)} ${bottomY.toFixed(2)} Z`;
}

const css = `
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.wfill-stage {
  position: absolute; inset: 0; overflow: hidden;
  --wfill-bg-dark: #12161f;
  --wfill-bg-light: #eef1f6;
  --wfill-fg-dark: #e8ecf4;
  --wfill-fg-light: #1b2230;
  --wfill-panel-dark: rgba(255, 255, 255, 0.06);
  --wfill-panel-light: rgba(15, 23, 42, 0.05);
  --wfill-line-dark: rgba(255, 255, 255, 0.2);
  --wfill-line-light: rgba(15, 23, 42, 0.22);
  /* 液体色 = demo 设计值:深色主题 = 更深的蓝(深水),浅色主题 = 更浅的蓝(浅水) */
  --wfill-liquid-dark: #2e6bb8;
  --wfill-liquid-light: #7fb6e6;
  background: var(--wfill-bg-dark);
  color: var(--wfill-fg-dark);
}
.wfill-stage[data-fx-theme="light"] { background: var(--wfill-bg-light); color: var(--wfill-fg-light); }
.wfill-stage[data-fx-theme="dark"] { --wfill-liquid: var(--wfill-liquid-dark); --wfill-line: var(--wfill-line-dark); --wfill-panel: var(--wfill-panel-dark); }
.wfill-stage[data-fx-theme="light"] { --wfill-liquid: var(--wfill-liquid-light); --wfill-line: var(--wfill-line-light); --wfill-panel: var(--wfill-panel-light); }
.wfill-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.wfill-water { fill: var(--wfill-liquid); }
.wfill-ring { fill: none; stroke: var(--wfill-line); stroke-width: 2; }
.wfill-tick { stroke: var(--wfill-line); stroke-width: 1; stroke-dasharray: 4 7; opacity: 0.7; }
.wfill-page {
  position: absolute; left: 16px; right: 64px; top: calc(var(--plate-h, 40px) + 8px); z-index: 1;
  display: flex; flex-direction: column; gap: 7px; align-items: flex-start;
  pointer-events: none;
}
.wfill-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.wfill-chips { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; font-variant-numeric: tabular-nums; }
.wfill-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--wfill-line); background: var(--wfill-panel); }
.wfill-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.5; opacity: 0.75; text-align: left; }
.wfill-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--wfill-line); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--wfill-panel); color: inherit;
}
.wfill-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;

/**
 * 注水指示演示:圆环容器内,双正弦叠加液面逐帧重算 SVG path(相位 −ωt 即水平循环
 * 平移,角速比 1:1.618 拍效应),clipPath 圆环裁剪;液面高度表达主题深浅
 * (深色 = deepLevel 深水、浅色 = shallowLevel 浅水)。
 * amplitude / wavelength / duration / deepLevel / shallowLevel 为 JS 型参数——订阅 store 后驱动:
 * - 切换钮:液位按缓动向目标档过渡(时长 = duration,data-fx-duration 与之一致),
 *   主题在液位到位瞬间原子提交;波形相位是持续环境动画,不计入该时长;
 * - 动画进行中再次点击:旧过渡原子收尾(液位直落上一目标、主题提交),新过渡完整播放;
 * - prefers-reduced-motion:相位冻结 → 静态液面高度(规格原文降级),液位瞬时落档
 *   (时长视作 0,data-fx-duration 同步为 0);
 * - 液位数值由 chip 文字同步承载,信息不依赖动画。
 * 数值出处:A1=8/A2=3、λ 档、1:1.618 均取调研 20§2.6/§6.1;500ms 对齐 M3 大容器档(§5);
 * deepLevel/shallowLevel 是 demo 设计值(§8 候扩 5 的设计推断,非调研核验值)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): WaterParams => ({
    amplitude: store.get("amplitude") as number,
    wavelength: store.get("wavelength") as number,
    duration: store.get("duration") as number,
    deepLevel: store.get("deepLevel") as number,
    shallowLevel: store.get("shallowLevel") as number,
  });
  const [params, setParams] = useState<WaterParams>(readParams);
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [reduced, setReduced] = useState(false);

  const paramsRef = useRef(params);
  paramsRef.current = params;
  const themeRef = useRef<ThemeName>("dark");
  const reducedRef = useRef(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const clipCircleRef = useRef<SVGCircleElement>(null);
  const vesselRef = useRef<SVGCircleElement>(null);
  const wavePathRef = useRef<SVGPathElement>(null);
  const deepTickRef = useRef<SVGLineElement>(null);
  const shallowTickRef = useRef<SVGLineElement>(null);
  const levelChipRef = useRef<HTMLSpanElement>(null);

  const geomRef = useRef<Geom>({ cx: 320, cy: 240, R: 110 });
  const levelRef = useRef(readParams().deepLevel);
  const animRef = useRef<{ from: number; to: number; started: number; dur: number; target: ThemeName } | null>(null);

  /** 当前主题对应的液位档 */
  const levelOf = (t: ThemeName, p: WaterParams) => (t === "dark" ? p.deepLevel : p.shallowLevel);

  /** 单帧绘制:t 为波形相位秒数(reduced 下传 0 = 冻结) */
  const drawFrame = (t: number) => {
    const path = wavePathRef.current;
    const g = geomRef.current;
    if (!path || !g) return;
    path.setAttribute("d", buildWavePath(g, levelRef.current, t, paramsRef.current));
    if (levelChipRef.current) levelChipRef.current.textContent = `${Math.round(levelRef.current)}%`;
  };

  /** 量测舞台:容器圆心/半径按顶部信息区以下的空间自适应 */
  const layoutStage = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const topZone = 40 + 8 + 96; // 铭牌带 + 页面信息区估算高度
    const availW = w - 24;
    const availH = Math.max(120, h - topZone - 24);
    const R = Math.max(56, Math.min(120, (Math.min(availW, availH) / 2) * 0.92));
    const cx = Math.round(w / 2);
    const cy = Math.round(Math.min(topZone + R + 20 + Math.max(0, (availH - 2 * R) / 2), h - R - 10));
    geomRef.current = { cx, cy, R: Math.round(R) };
    const g = geomRef.current;
    if (clipCircleRef.current) {
      clipCircleRef.current.setAttribute("cx", String(g.cx));
      clipCircleRef.current.setAttribute("cy", String(g.cy));
      clipCircleRef.current.setAttribute("r", String(g.R));
    }
    if (vesselRef.current) {
      vesselRef.current.setAttribute("cx", String(g.cx));
      vesselRef.current.setAttribute("cy", String(g.cy));
      vesselRef.current.setAttribute("r", String(g.R));
    }
    updateTicks();
  };

  /** 深浅两档的虚线刻度线 */
  const updateTicks = () => {
    const g = geomRef.current;
    const p = paramsRef.current;
    if (!g) return;
    const yFor = (lvl: number) => g.cy + g.R - (Math.min(100, Math.max(0, lvl)) / 100) * 2 * g.R;
    const setLine = (el: SVGLineElement | null, lvl: number) => {
      if (!el) return;
      el.setAttribute("x1", String(g.cx - g.R + 8));
      el.setAttribute("x2", String(g.cx + g.R - 8));
      el.setAttribute("y1", String(yFor(lvl)));
      el.setAttribute("y2", String(yFor(lvl)));
    };
    setLine(deepTickRef.current, p.deepLevel);
    setLine(shallowTickRef.current, p.shallowLevel);
  };

  /** 主题落定(一次性原子提交) */
  const commitTheme = (t: ThemeName) => {
    themeRef.current = t;
    setTheme(t);
  };

  const onToggle = () => {
    const target: ThemeName = themeRef.current === "dark" ? "light" : "dark";
    const to = levelOf(target, paramsRef.current);
    if (reducedRef.current || paramsRef.current.duration <= 0) {
      // 时长视作 0:液位瞬时落档 + 主题提交,静态一帧
      animRef.current = null;
      levelRef.current = to;
      commitTheme(target);
      drawFrame(0);
      return;
    }
    // 中断即收尾:液位直落上一目标、主题原子提交,再向新目标过渡(绝不停在半途)
    const prev = animRef.current;
    if (prev) {
      animRef.current = null;
      levelRef.current = prev.to;
      commitTheme(prev.target);
    }
    animRef.current = {
      from: levelRef.current,
      to,
      started: performance.now(),
      dur: Math.max(1, paramsRef.current.duration),
      target,
    };
  };

  // 参数面板 → demo:任一参数改动即时生效(静默时液位跟随当前主题档)
  useEffect(
    () =>
      store.subscribe(() => {
        const next = readParams();
        setParams(next);
        if (!animRef.current) {
          levelRef.current = levelOf(themeRef.current, next);
          if (reducedRef.current) {
            drawFrame(0);
          }
        }
        updateTicks();
      }),
    // 依赖 store 与 ref,以本 effect 为准
    [store],
  );

  // prefers-reduced-motion:reduce → 相位冻结,静态液面高度;进行中的过渡瞬时收尾
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedRef.current = mq.matches;
      setReduced(mq.matches);
      if (mq.matches && animRef.current) {
        const a = animRef.current;
        animRef.current = null;
        levelRef.current = a.to;
        commitTheme(a.target);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
    // commitTheme/drawFrame 依赖 ref,以本 effect 为准
  }, []);

  // 常驻环境循环(reduced 时不跑):液位过渡与环境波形在同一循环里推进
  useEffect(() => {
    if (reduced) {
      drawFrame(0);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      const a = animRef.current;
      if (a) {
        const p = Math.min(1, (now - a.started) / a.dur);
        levelRef.current = a.from + (a.to - a.from) * ease(p);
        if (p >= 1) {
          levelRef.current = a.to;
          animRef.current = null;
          commitTheme(a.target);
        }
      }
      drawFrame((now - t0) / 1000);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // drawFrame/commitTheme 依赖 ref,以本 effect 为准
  }, [reduced]);

  // 挂载/卸载:量测落位 + 静态一帧;resize 重排
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    layoutStage();
    drawFrame(reducedRef.current ? 0 : performance.now() / 1000);
    const ro = new ResizeObserver(() => {
      layoutStage();
      if (reducedRef.current) drawFrame(0);
    });
    ro.observe(stage);
    return () => ro.disconnect();
    // layoutStage/drawFrame 依赖 ref,以本 effect 为准
  }, []);

  const clipId = `wfill-clip-${entryId.replace(/[^a-z0-9]+/gi, "-")}`;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        ref={stageRef}
        className="wfill-stage"
        data-fx-stage=""
        data-fx-theme={theme}
        data-fx-duration={reduced ? "0" : String(Math.max(0, Math.round(params.duration)))}
      >
        <div className="wfill-page">
          <p className="wfill-title">{t("注水指示 Water Fill", "Water Fill")}</p>
          <div className="wfill-chips" aria-hidden="true">
            <span className="wfill-chip">A {params.amplitude}px</span>
            <span className="wfill-chip">λ {params.wavelength}px</span>
            <span className="wfill-chip">{reduced ? "duration 0 (reduce)" : `${params.duration}ms`}</span>
            <span className="wfill-chip">{t(`深档 ${params.deepLevel}%`, `Deep ${params.deepLevel}%`)}</span>
            <span className="wfill-chip">{t(`浅档 ${params.shallowLevel}%`, `Shallow ${params.shallowLevel}%`)}</span>
            <span className="wfill-chip">
              {t("液位", "Level")} <span ref={levelChipRef}>—</span>
            </span>
          </div>
          <p className="wfill-note">
            {t(
              "液面高度表达主题深浅:深色 = 深水、浅色 = 浅水;波形相位持续平移(1:1.618 拍效应)/ The level tells theme depth — dark pours deep, light drains shallow; the wave phase keeps drifting at a 1:1.618 beat ratio.",
              "The level tells theme depth — dark pours deep, light drains shallow; the wave phase keeps drifting at a 1:1.618 beat ratio.",
            )}
          </p>
        </div>
        <svg className="wfill-svg" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id={clipId}>
              <circle ref={clipCircleRef} />
            </clipPath>
          </defs>
          <path ref={wavePathRef} className="wfill-water" clipPath={`url(#${clipId})`} />
          <line ref={shallowTickRef} className="wfill-tick" />
          <line ref={deepTickRef} className="wfill-tick" />
          <circle ref={vesselRef} className="wfill-ring" />
        </svg>
        <button type="button" className="wfill-toggle" data-fx-toggle onClick={onToggle}>
          {t("切换主题 Toggle", "Toggle")}
        </button>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
