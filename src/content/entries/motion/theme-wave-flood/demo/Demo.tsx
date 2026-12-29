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

interface WaveParams {
  amplitude: number;
  wavelength: number;
  duration: number;
  direction: string;
}

type ThemeName = "dark" | "light";

const TWO_PI = Math.PI * 2;
/** 沿液缘的采样点数:折线连出液面(调研 20§6.1「沿 x 采样 η(x,t) 连折线」) */
const SAMPLES = 72;
/** path 出血(px):防止液缘贴边露缝 */
const BLEED = 4;
/** data-fx-theme 在覆盖完成瞬间翻转——液面恰已盖满、换肤无可见缝;
    翻转时刻与 data-fx-duration 严格对齐(站点四阶段配方的过中点翻转见调研 20§6.6) */

/**
 * 缓动曲线 cubic-bezier(0.3, 0, 0.2, 1) —— 调研 20§6.3 记录的液块曲线。
 * 液面由 JS 逐帧驱动,进度 y(t) 需在本地求解:x(t) 三次多项式先二分反解 t,再取 y(t)。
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
 * 液面波形(调研 20§6.1):η(u,t) = A1·sin(k1·u − ω1·t) + A2·sin(k2·u − ω2·t + φ)。
 * 波数 k = 2π/λ;次波比例取调研记录值:A2 = A1×3/8(A1=8/A2=3)、λ2 = λ1×2/3
 * (λ≈屏宽/2 与 /3)、角速比 ω2/ω1 = 1.618(拍效应)。
 * ω1 取 2π(主波周期 1s)是 demo 调参值——调研只核验比值,不核验绝对角速度。
 */
function waveSurface(u: number, time: number, amplitude: number, wavelength: number): number {
  const a1 = Math.max(amplitude, 0.001);
  const a2 = a1 * 0.375;
  const l1 = Math.max(wavelength, 1);
  const l2 = l1 * (2 / 3);
  const k1 = TWO_PI / l1;
  const k2 = TWO_PI / l2;
  const w1 = TWO_PI;
  const w2 = w1 * 1.618;
  const phi = Math.PI / 2;
  return a1 * Math.sin(k1 * u - w1 * time) + a2 * Math.sin(k2 * u - w2 * time + phi);
}

/**
 * 液面 path:均值液位沿涌入方向推进(level 0 → travel),波形沿采样轴叠加。
 * up/down 纵向涌入(液缘 = 横波,y = f(x));left/right 横向涌入(液缘 = 纵波,x = f(y))。
 * 起止各预留一个振幅:起涨前边缘藏于底/侧界之外,收尾时边缘沉过顶/对侧界,防露边防露底。
 */
function buildWavePath(w: number, h: number, level: number, time: number, p: WaveParams): string {
  const amp = Math.max(p.amplitude, 0.001);
  const vertical = p.direction === "up" || p.direction === "down";
  const cross = vertical ? w : h;
  // level 已由调用方按 travel = 采样轴长 + 2×振幅 缩放(起止各藏一个振幅防露边防露底)
  const mean =
    p.direction === "up"
      ? h + amp - level
      : p.direction === "down"
        ? -amp + level
        : p.direction === "left"
          ? -amp + level
          : w + amp - level;
  const edge = (u: number) => mean + waveSurface(u, time, amp, p.wavelength);
  const pts: string[] = [];
  for (let i = 0; i <= SAMPLES; i += 1) {
    const u = -BLEED + ((cross + 2 * BLEED) * i) / SAMPLES;
    const e = edge(u);
    pts.push(vertical ? `L ${u.toFixed(2)} ${e.toFixed(2)}` : `L ${e.toFixed(2)} ${u.toFixed(2)}`);
  }
  if (p.direction === "up") return `M ${-BLEED} ${h + BLEED} ${pts.join(" ")} L ${w + BLEED} ${h + BLEED} Z`;
  if (p.direction === "down") return `M ${-BLEED} ${-BLEED} ${pts.join(" ")} L ${w + BLEED} ${-BLEED} Z`;
  if (p.direction === "left") return `M ${-BLEED} ${-BLEED} ${pts.join(" ")} L ${-BLEED} ${h + BLEED} Z`;
  return `M ${w + BLEED} ${-BLEED} ${pts.join(" ")} L ${w + BLEED} ${h + BLEED} Z`;
}

const css = `
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.wf-stage {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; padding: var(--plate-h, 40px) 8px 8px;
  --wf-bg-dark: #12161f;
  --wf-bg-light: #eef1f6;
  --wf-fg-dark: #e8ecf4;
  --wf-fg-light: #1b2230;
  --wf-panel-dark: rgba(255, 255, 255, 0.06);
  --wf-panel-light: rgba(15, 23, 42, 0.05);
  --wf-line-dark: rgba(255, 255, 255, 0.16);
  --wf-line-light: rgba(15, 23, 42, 0.16);
  background: var(--wf-bg-dark);
  color: var(--wf-fg-dark);
  transition: none;
}
.wf-stage[data-fx-theme="light"] {
  background: var(--wf-bg-light);
  color: var(--wf-fg-light);
}
/* 涌入层:fill = 目标主题底色,由 data-fx-target 决定 */
.wf-stage[data-fx-target="dark"] { --wf-flood-fill: var(--wf-bg-dark); }
.wf-stage[data-fx-target="light"] { --wf-flood-fill: var(--wf-bg-light); }
.wf-flood {
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; display: none;
}
.wf-stage[data-fx-target] .wf-flood { display: block; }
.wf-flood-body { fill: var(--wf-flood-fill); }
/* display:contents 让内容元素直接成为舞台 flex 项(液面 svg 与按钮仍是绝对定位兄弟) */
.wf-page { display: contents; }
.wf-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.wf-cards { display: flex; gap: 8px; width: min(420px, 100%); }
.wf-card {
  flex: 1 1 0; height: 56px; border-radius: 10px;
  background: var(--wf-panel-dark); border: 1px solid var(--wf-line-dark);
}
.wf-stage[data-fx-theme="light"] .wf-card {
  background: var(--wf-panel-light); border-color: var(--wf-line-light);
}
.wf-tags {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; font-variant-numeric: tabular-nums;
}
.wf-tag {
  padding: 1px 10px; border-radius: 999px;
  border: 1px solid var(--wf-line-dark); background: var(--wf-panel-dark);
}
.wf-stage[data-fx-theme="light"] .wf-tag {
  border-color: var(--wf-line-light); background: var(--wf-panel-light);
}
.wf-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.75; text-align: center; }
.wf-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--wf-line-dark); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--wf-panel-dark); color: inherit;
}
.wf-stage[data-fx-theme="light"] .wf-toggle {
  border-color: var(--wf-line-light); background: var(--wf-panel-light);
}
.wf-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;

/**
 * 波浪涌入演示:点击切换钮,新主题色以双正弦波浪液面上涨覆盖舞台。
 * amplitude / wavelength / duration / direction 为 JS 型参数——订阅 store 后驱动:
 * - rAF 逐帧重写液面 path d(波数 k=2π/λ,主次波角速比 1:1.618,拍效应,调研 20§6.1);
 * - 缓动取调研 §6.3 液块曲线 cubic-bezier(0.3, 0, 0.2, 1),本地二分求解进度;
 * - 覆盖完成瞬间翻转 data-fx-theme(液面恰已盖满,换肤无可见缝;数据与 data-fx-duration 对齐);
 * - 动画进行中再次点击:旧过渡立即收尾(commit)、新过渡完整播放,不停在半途;
 * - prefers-reduced-motion:瞬时 commit(时长视作 0,data-fx-duration 同步为 "0")。
 * demo 走 spike 20a S4 实证的「普通元素 + 逐帧 path」通路,不依赖 startViewTransition。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): WaveParams => ({
    amplitude: store.get("amplitude") as number,
    wavelength: store.get("wavelength") as number,
    duration: store.get("duration") as number,
    direction: store.get("direction") as string,
  });
  const [params, setParams] = useState<WaveParams>(readParams);
  const [theme, setTheme] = useState<ThemeName>("dark");
  /** 涌入进行中:液层填充的目标主题(null = 液层隐藏) */
  const [flood, setFlood] = useState<ThemeName | null>(null);
  const [reduced, setReduced] = useState(false);

  const themeRef = useRef<ThemeName>("dark");
  const runRef = useRef<{ target: ThemeName; raf: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  // 参数面板 → demo:任一参数改动即时生效(进行中的过渡沿用启动时参数)
  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    [store],
  );

  // prefers-reduced-motion:reduce → 时长视作 0,点击瞬时完成
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 卸载兜底:取消进行中的 rAF
  useEffect(
    () => () => {
      if (runRef.current) cancelAnimationFrame(runRef.current.raf);
    },
    [],
  );

  /** 主题落定 + 液层隐藏(一次性原子提交,界面永不停在半途) */
  const commit = (next: ThemeName) => {
    themeRef.current = next;
    setTheme(next);
    setFlood(null);
  };

  const startFlood = (target: ThemeName) => {
    const stage = stageRef.current;
    const path = pathRef.current;
    if (!stage || !path) {
      commit(target);
      return;
    }
    const rect = stage.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const dur = Math.max(1, params.duration);
    const amp = Math.max(params.amplitude, 0.001);
    const vertical = params.direction === "up" || params.direction === "down";
    const travel = (vertical ? h : w) + 2 * amp;
    setFlood(target);
    const started = performance.now();
    const run: { target: ThemeName; raf: number } = { target, raf: 0 };
    runRef.current = run;
    const frame = (now: number) => {
      const p = Math.min(1, (now - started) / dur);
      const e = ease(p);
      const time = (now - started) / 1000;
      path.setAttribute("d", buildWavePath(w, h, e * travel, time, params));
      if (p >= 1) {
        // 覆盖完成瞬间一次性提交:主题落定 + 液层隐藏(液色=新底色,无可见缝)
        runRef.current = null;
        commit(target);
        return;
      }
      run.raf = requestAnimationFrame(frame);
    };
    run.raf = requestAnimationFrame(frame);
  };

  /** 进行中的过渡立即收尾:取消 rAF、主题落定、液层隐藏——绝不停在半途 */
  const finishNow = () => {
    const run = runRef.current;
    if (!run) return;
    cancelAnimationFrame(run.raf);
    runRef.current = null;
    commit(run.target);
  };

  const onToggle = () => {
    finishNow();
    const target: ThemeName = themeRef.current === "dark" ? "light" : "dark";
    if (reduced || params.duration <= 0) {
      commit(target);
      return;
    }
    startFlood(target);
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        ref={stageRef}
        className="wf-stage"
        data-fx-stage=""
        data-fx-theme={theme}
        data-fx-duration={reduced ? "0" : String(Math.max(0, Math.round(params.duration)))}
        data-fx-target={flood ?? undefined}
      >
        <div className="wf-page">
          <p className="wf-title">{t("波浪涌入 Wave Flood", "Wave Flood")}</p>
          <div className="wf-cards" aria-hidden="true">
            <div className="wf-card" />
            <div className="wf-card" />
            <div className="wf-card" />
          </div>
          <div className="wf-tags">
            <span className="wf-tag">A {params.amplitude}px</span>
            <span className="wf-tag">λ {params.wavelength}px</span>
            <span className="wf-tag">k≈{(TWO_PI / Math.max(params.wavelength, 1)).toFixed(4)} rad/px</span>
            <span className="wf-tag">{reduced ? "duration 0 (reduce)" : `${params.duration}ms`}</span>
            <span className="wf-tag">
              {params.direction === "up"
                ? t("↑ 自下向上", "↑ from bottom")
                : params.direction === "down"
                  ? t("↓ 自上向下", "↓ from top")
                  : params.direction === "left"
                    ? t("→ 自左向右", "→ from left")
                    : t("← 自右向左", "← from right")}
            </span>
          </div>
          <p className="wf-note">
            {t(
              "点击后新主题色以波浪液面上涨覆盖,覆盖完成瞬间翻转主题 / The new theme floods in as a wave surface; the theme flips the instant coverage completes. Click again mid-wave: the old run finishes instantly, the new one plays in full.",
              "The new theme floods in as a wave surface; the theme flips the instant coverage completes. Click again mid-wave: the old run finishes instantly, the new one plays in full.",
            )}
          </p>
        </div>
        <svg className="wf-flood" aria-hidden="true" focusable="false">
          <path ref={pathRef} className="wf-flood-body" />
        </svg>
        <button type="button" className="wf-toggle" data-fx-toggle onClick={onToggle}>
          {t("切换主题 Toggle", "Toggle")}
        </button>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
