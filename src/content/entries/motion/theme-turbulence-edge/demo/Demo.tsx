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

interface TurbParams {
  baseFrequency: number;
  scale: number;
  boil: number;
}

type ThemeName = "dark" | "light";

/** 主题液层涌入时长:500ms = M3「按过渡面积定时长」整屏/大容器档(调研 20§5) */
const SWEEP_MS = 500;
/** data-fx-theme 在覆盖完成瞬间翻转——液面恰已盖满、换肤无可见缝;
    翻转时刻与 data-fx-duration 严格对齐(站点四阶段配方的过中点翻转见调研 20§6.6) */
/** spike 20a S5 静态帧的起始 seed(seed 7↔42 帧间 diff ≈2.1 万像素) */
const SEED_START = 7;

/**
 * 缓动曲线 cubic-bezier(0.3, 0, 0.2, 1) —— 调研 20§6.3 记录的液块曲线。
 * 涌入由 JS 逐帧驱动,进度 y(t) 需在本地求解:x(t) 三次多项式先二分反解 t,再取 y(t)。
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

/** CSS 按 filterId 模板化:滤镜 id 随 entryId 派生,CSS 内的 url(#) 引用必须同步 */
const css = (fid: string) => `
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.te-stage {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; padding: var(--plate-h, 40px) 8px 8px;
  --te-bg-dark: #12161f;
  --te-bg-light: #eef1f6;
  --te-fg-dark: #e8ecf4;
  --te-fg-light: #1b2230;
  --te-liquid-dark: #1c2637;
  --te-liquid-light: #d8e1ee;
  --te-panel-dark: rgba(255, 255, 255, 0.06);
  --te-panel-light: rgba(15, 23, 42, 0.05);
  --te-line-dark: rgba(255, 255, 255, 0.16);
  --te-line-light: rgba(15, 23, 42, 0.16);
  background: var(--te-bg-dark);
  color: var(--te-fg-dark);
}
.te-stage[data-fx-theme="light"] {
  background: var(--te-bg-light);
  color: var(--te-fg-light);
}
/* 涌入层填充 = 目标主题底色,由 data-fx-target 决定 */
.te-stage[data-fx-target="dark"] { --te-flood-fill: var(--te-bg-dark); }
.te-stage[data-fx-target="light"] { --te-flood-fill: var(--te-bg-light); }
/* 常驻液面带:纯色遮罩的硬边被滤镜扭成沸腾液缘(双层渲染的普通元素层,spike S5) */
.te-band-body {
  position: absolute; left: -14%; right: -14%; top: 66%; bottom: -14%;
  background: var(--te-liquid-dark);
  filter: url("#${fid}");
  pointer-events: none;
}
.te-stage[data-fx-theme="light"] .te-band-body { background: var(--te-liquid-light); }
.te-band-label {
  position: absolute; left: 14px; bottom: 12px; z-index: 2;
  margin: 0; font-size: 11px; letter-spacing: 0.04em; opacity: 0.72; pointer-events: none;
}
/* 涌入液层:体高 130%、top 100% 起步(整块藏在舞台下沿外),JS 逐帧 translateY 上涌 */
.te-flood { position: absolute; inset: 0; pointer-events: none; }
.te-flood-body {
  position: absolute; left: -14%; width: 128%; top: 100%; height: 130%;
  background: var(--te-flood-fill);
  filter: url("#${fid}");
  will-change: transform;
}
.te-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.te-tags {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; font-variant-numeric: tabular-nums;
}
.te-tag {
  padding: 1px 10px; border-radius: 999px;
  border: 1px solid var(--te-line-dark); background: var(--te-panel-dark);
}
.te-stage[data-fx-theme="light"] .te-tag {
  border-color: var(--te-line-light); background: var(--te-panel-light);
}
.te-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.75; text-align: center; }
.te-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--te-line-dark); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--te-panel-dark); color: inherit;
}
.te-stage[data-fx-theme="light"] .te-toggle {
  border-color: var(--te-line-light); background: var(--te-panel-light);
}
.te-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.te-defs { position: absolute; }
`;

/**
 * 湍流液缘演示:feTurbulence + feDisplacementMap 把纯色遮罩的硬边扭成有机液缘,
 * 逐帧步进 seed 得到持续沸腾。baseFrequency / scale / boil 为 JS 型参数——订阅 store 后注入:
 * - 常驻液面带(舞台下 1/3):硬边持续沸腾(boil 步/秒,0 = 冻结);
 * - 点击切换钮:新主题色遮罩自底部涌入(500ms,M3 整屏档),前缘即湍流液缘,
 *   覆盖完成瞬间翻转 data-fx-theme(液面恰已盖满,换肤无可见缝),液层随即归位;
 * - 位移公式(MDN 逐字):P′(x,y) ← P(x + scale·(XC−0.5), y + scale·(YC−0.5))。
 * 架构 = spike 20a S5 的双层渲染:滤镜只挂普通元素层(过渡伪元素上滤镜被忽略);
 * prefers-reduced-motion:沸腾停止、切换瞬时(时长视作 0,data-fx-duration 同步为 "0")。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): TurbParams => ({
    baseFrequency: store.get("baseFrequency") as number,
    scale: store.get("scale") as number,
    boil: store.get("boil") as number,
  });
  const [params, setParams] = useState<TurbParams>(readParams);
  const [theme, setTheme] = useState<ThemeName>("dark");
  /** 涌入进行中:液层填充的目标主题(null = 待命) */
  const [flood, setFlood] = useState<ThemeName | null>(null);
  const [seed, setSeed] = useState(SEED_START);
  const [reduced, setReduced] = useState(false);

  const themeRef = useRef<ThemeName>("dark");
  const runRef = useRef<{ target: ThemeName; raf: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const floodBodyRef = useRef<HTMLDivElement>(null);

  // 滤镜 id 随 entryId 派生,避免同页多 demo 的 <filter id> 冲突
  const filterId = `te-turb-${entryId.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

  // 参数面板 → demo:任一参数改动即时生效(进行中的过渡沿用启动时参数)
  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    [store],
  );

  // prefers-reduced-motion:reduce → 停止沸腾、点击瞬时完成
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 沸腾:rAF 累计器按 boil 步/秒步进 seed(feTurbulence 重渲染 → 边缘换噪声场)
  useEffect(() => {
    if (reduced || params.boil <= 0) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const stepMs = 1000 / params.boil;
    const tick = (now: number) => {
      acc += now - last;
      last = now;
      if (acc >= stepMs) {
        acc %= stepMs;
        setSeed((s) => (s + 1) % 997);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, params.boil]);

  // 卸载兜底:取消进行中的涌入 rAF
  useEffect(
    () => () => {
      if (runRef.current) cancelAnimationFrame(runRef.current.raf);
    },
    [],
  );

  /** 主题落定 + 液层归位(一次性原子提交,界面永不停在半途) */
  const commit = (t: ThemeName) => {
    themeRef.current = t;
    setTheme(t);
    setFlood(null);
    if (floodBodyRef.current) floodBodyRef.current.style.transform = "";
  };

  const startSweep = (target: ThemeName) => {
    const stage = stageRef.current;
    const body = floodBodyRef.current;
    if (!stage || !body) {
      commit(target);
      return;
    }
    const bodyH = Math.max(1, body.getBoundingClientRect().height);
    setFlood(target);
    const started = performance.now();
    const run: { target: ThemeName; raf: number } = { target, raf: 0 };
    runRef.current = run;
    const frame = (now: number) => {
      const p = Math.min(1, (now - started) / SWEEP_MS);
      const e = ease(p);
      // 液层自舞台下沿外(top:100%)上涌 bodyH 后顶过舞台上沿(体高含 30% 出血)
      body.style.transform = `translateY(${(-e * bodyH).toFixed(2)}px)`;
      if (p >= 1) {
        // 覆盖完成瞬间一次性提交:主题落定 + 液层归位(液色=新底色,无可见缝)
        runRef.current = null;
        commit(target);
        return;
      }
      run.raf = requestAnimationFrame(frame);
    };
    run.raf = requestAnimationFrame(frame);
  };

  /** 进行中的涌入立即收尾:取消 rAF、主题落定、液层归位——绝不停在半途 */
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
    if (reduced) {
      commit(target);
      return;
    }
    startSweep(target);
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        ref={stageRef}
        className="te-stage"
        data-fx-stage=""
        data-fx-theme={theme}
        data-fx-duration={reduced ? "0" : String(SWEEP_MS)}
        data-fx-target={flood ?? undefined}
      >
        <p className="te-title">{t("湍流液缘 Turbulence Edge", "Turbulence Edge")}</p>
        <div className="te-tags">
          <span className="te-tag">baseFrequency {params.baseFrequency}</span>
          <span className="te-tag">scale {params.scale}px</span>
          <span className="te-tag">boil {reduced ? "0 (reduce)" : params.boil}/s</span>
          <span className="te-tag">seed {seed}</span>
          <span className="te-tag">{reduced ? "duration 0 (reduce)" : `${SWEEP_MS}ms`}</span>
        </div>
        <p className="te-note">
          {t(
            "纯色遮罩硬边经 feTurbulence+feDisplacementMap 扭成液缘,seed 步进即沸腾 / The mask’s hard edge is warped by feTurbulence+feDisplacementMap; stepping the seed boils it. 位移 = scale × (噪声 − 0.5)。",
            "The mask’s hard edge is warped into a liquid edge by feTurbulence+feDisplacementMap; stepping the seed boils it. Displacement = scale × (noise − 0.5).",
          )}
        </p>
        <div className="te-band-body" aria-hidden="true" />
        <p className="te-band-label">liquid edge · boiling seed</p>
        <div className="te-flood" aria-hidden="true">
          <div ref={floodBodyRef} className="te-flood-body" />
        </div>
        <svg className="te-defs" width="0" height="0" aria-hidden="true" focusable="false">
          <defs>
            {/* 滤镜区留出血,防止被推出的边缘像素被裁;numOctaves 固定 2(MDN 示例与 spike 一致) */}
            <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency={params.baseFrequency}
                numOctaves={2}
                seed={seed}
                result="n"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="n"
                scale={params.scale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
        <button type="button" className="te-toggle" data-fx-toggle onClick={onToggle}>
          {t("切换主题 Toggle", "Toggle")}
        </button>
        <style>{css(filterId)}</style>
      </div>
    </DemoStage>
  );
}
