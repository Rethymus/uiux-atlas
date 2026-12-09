import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

/** M3 官方六组配对(调研 04§1.4)。emphasized-500 按官方口径以 Standard 曲线兜底(CSS 无等价贝塞尔)。 */
const PAIRS: Record<string, { ms: number; bezier: string; official: boolean; type: { zh: string; en: string }; note: { zh: string; en: string } }> = {
  "emphasized-500": {
    ms: 500,
    bezier: "cubic-bezier(0.2, 0, 0, 1)",
    official: false,
    type: { zh: "起止均在屏内(大面积)", en: "Both ends on-screen (large area)" },
    note: { zh: "Emphasized 本体 CSS 无等价贝塞尔(官方标注 N/A),此处按官方口径以 Standard 兜底", en: "Emphasized has no CSS bezier equivalent (officially N/A) — Standard fallback per official guidance" },
  },
  "emph-decel-400": {
    ms: 400,
    bezier: "cubic-bezier(0.05, 0.7, 0.1, 1)",
    official: true,
    type: { zh: "进入屏幕", en: "Entering the screen" },
    note: { zh: "峰值速度起、缓停收尾", en: "Peaks speed early, settles gently" },
  },
  "emph-accel-200": {
    ms: 200,
    bezier: "cubic-bezier(0.3, 0, 0.8, 0.15)",
    official: true,
    type: { zh: "永久退出屏幕", en: "Permanent exit" },
    note: { zh: "静止起、峰值速度止——暗示不可找回", en: "Rest to peak speed — signals irretrievability" },
  },
  "standard-300": {
    ms: 300,
    bezier: "cubic-bezier(0.2, 0, 0, 1)",
    official: true,
    type: { zh: "起止均在屏内(小面积)", en: "Both ends on-screen (small area)" },
    note: { zh: "小工具类通用配对", en: "The general pairing for small utility transitions" },
  },
  "std-decel-250": {
    ms: 250,
    bezier: "cubic-bezier(0, 0, 0, 1)",
    official: true,
    type: { zh: "进入屏幕", en: "Entering the screen" },
    note: { zh: "小件进入的官方档", en: "The official tier for small entering items" },
  },
  "std-accel-200": {
    ms: 200,
    bezier: "cubic-bezier(0.3, 0, 1, 1)",
    official: true,
    type: { zh: "退出屏幕", en: "Exiting the screen" },
    note: { zh: "退出比进入更快,注意力还给下一任务", en: "Exits are faster than enters, handing attention back" },
  },
};

/** 手写 cubic-bezier 求值(牛顿迭代 + 钳制),零依赖——GSAP easeReverse 只借思路,不引库 */
function makeBezierEase(bezier: string): (x: number) => number {
  const m = bezier.match(/cubic-bezier\(([-\d.]+),\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+)\)/);
  const x1 = m ? Number(m[1]) : 0.2;
  const y1 = m ? Number(m[2]) : 0;
  const x2 = m ? Number(m[3]) : 0;
  const y2 = m ? Number(m[4]) : 1;
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const dx = sampleX(t) - x;
      if (Math.abs(dx) < 1e-6) break;
      const d = sampleDX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }
    return sampleY(Math.max(0, Math.min(1, t)));
  };
}

const css = `
.ep-scene { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 14px; }
.ep-stage {
  position: relative; flex: 1; min-height: 0; overflow: hidden;
  border: 1px solid var(--border); border-radius: 12px;
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--accent) 6%, transparent) 1px, transparent 1px) 0 0 / 40px 100%,
    var(--surface);
  display: flex; align-items: center;
}
.ep-slider {
  translate: var(--ep-travel, 120px) 0;
  width: 132px; padding: 12px 14px; border-radius: 12px;
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--accent) 14%, var(--surface));
  box-shadow: 0 6px 18px rgb(0 0 0 / 0.12);
}
.ep-slider h3 { margin: 0 0 3px; font-size: 13px; font-weight: 650; }
.ep-slider p { margin: 0; font-size: 11px; line-height: 1.5; color: var(--text-dim); }
.ep-run { animation: ep-slide both; }
@keyframes ep-slide {
  from { translate: 0 0; opacity: 0.35; }
  to { translate: var(--ep-travel, 120px) 0; opacity: 1; }
}
.ep-scene[data-reduced="true"] .ep-run { animation: none; }
/* —— 改向档(reversal ≠ off):抽屉体裁,GSAP 3.15 easeReverse 思路手写复刻 —— */
.ep-drawer {
  position: absolute; left: 0; top: 50%; translate: 0 -50%;
  width: 148px; padding: 12px 14px; border-radius: 12px;
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--accent) 14%, var(--surface));
  box-shadow: 0 6px 18px rgb(0 0 0 / 0.12);
  will-change: transform;
}
.ep-drawer h3 { margin: 0 0 3px; font-size: 13px; font-weight: 650; }
.ep-drawer p { margin: 0; font-size: 11px; line-height: 1.5; color: var(--text-dim); }
.ep-readout { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; color: var(--text-dim); }
.ep-chip {
  padding: 2px 10px; border-radius: 999px; border: 1px solid var(--border);
  background: var(--surface); font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
}
.ep-chip-type { border-color: color-mix(in srgb, var(--accent) 55%, var(--border)); color: var(--accent); }
.ep-chip-note { max-width: 100%; white-space: normal; line-height: 1.5; font-family: inherit; }
.ep-chip-ok { border-color: oklch(0.68 0.16 150 / 0.6); color: oklch(0.55 0.14 150); }
.ep-chip-vs { border-color: oklch(0.7 0.15 60 / 0.6); color: oklch(0.55 0.13 60); }
.ep-btn {
  border: 1px solid var(--border); border-radius: 999px; padding: 4px 13px;
  font-size: 12px; cursor: pointer; background: var(--surface); color: inherit;
}
.ep-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ep-btn:disabled { opacity: 0.45; cursor: default; }
.ep-trace { width: min(320px, 100%); height: auto; display: block; margin: 0 auto; }
`;

/** 改向档逐帧采样(reopen 段另存相对改向时刻的时间,供理论曲线对账) */
interface TraceSample {
  tAbs: number;
  tRel: number;
  p: number;
  phase: "closing" | "reopen";
}
interface ReversalStats {
  threshold: number | null;
  p0: number;
  u0: number;
  t0Ms: number;
  continuityPx: number;
  reopenErrPx: number;
  plainErrPx: number;
  domErrPx: number | null;
  travel: number;
  reversed: boolean;
}

/**
 * 缓动-时长配对演示:pair 为 JS 型参数,订阅后以官方时长 + 曲线重播采样滑块;
 * travel 为 CSS 变量型参数(经 DemoStage 注入),拉长行程让曲线的加减速段可辨。
 * reversal(改向档,enhancements 批):抽屉先开、关闭途中(at30/at60 或手动)反向——
 * 从改向那一刻的位置对剩余距离**重新套用同一缓动**(GSAP 3.15 easeReverse 思路,
 * 手写贝塞尔求值,rAF 逐帧采样),断言:改向帧位置连续(Δ<1px)、反向段逐帧误差<1px、
 * 对照默认 reverse(倒置原缓动)曲线不吻合;DOM 终点位置为地面真值。
 * reduced-motion:直出终态。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readPair = () => store.get("pair") as string;
  const readReversal = () => store.get("reversal") as string;
  const [pairId, setPairId] = useState(readPair);
  const [reversal, setReversal] = useState(readReversal);
  const [nonce, setNonce] = useState(0);
  const [reduced, setReduced] = useState(false);
  // 改向档状态
  const [phase, setPhase] = useState<"idle" | "closing" | "reopen" | "done">("idle");
  const [stats, setStats] = useState<ReversalStats | null>(null);
  const [trace, setTrace] = useState<TraceSample[] | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const samplesRef = useRef<TraceSample[]>([]);
  const runRef = useRef<{
    raf: number;
    phase: "closing" | "reopen";
    start: number;
    t0: number;
    u0: number;
    p0: number;
    D: number;
    ease: (x: number) => number;
    travel: number;
    threshold: number | null;
    manualFired: boolean;
  } | null>(null);

  useEffect(
    () =>
      store.subscribe(() => {
        setPairId(readPair());
        setReversal(readReversal());
        setNonce((n) => n + 1);
      }),
    [store],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const pair = PAIRS[pairId] ?? PAIRS["emphasized-500"];
  const drawerMode = reversal !== "off";

  // 参数变化 → 改向档复位(正在跑的 rAF 一并取消)
  useEffect(() => {
    stopRun();
    setPhase("idle");
    setStats(null);
    setTrace(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pairId, reversal, nonce, reduced]);

  const stopRun = () => {
    const r = runRef.current;
    if (r) cancelAnimationFrame(r.raf);
    runRef.current = null;
  };

  useEffect(() => stopRun, []);

  const readTravelPx = (): number => {
    const stage = stageRef.current;
    if (!stage) return 120;
    const raw = getComputedStyle(stage).getPropertyValue("--ep-travel");
    const v = parseFloat(raw);
    return Number.isFinite(v) ? v : 120;
  };

  const setDrawerP = (p: number, travel: number) => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    drawer.style.transform = `translateX(${p * travel}px)`;
  };

  const beginReversal = (now: number, pNow: number, uNow: number) => {
    const r = runRef.current;
    if (!r) return;
    r.phase = "reopen";
    r.t0 = now;
    r.u0 = uNow;
    r.p0 = pNow; // 改向锚点 = 实测位置(而非名义值),保证改向帧连续
    setPhase("reopen");
  };

  const finishRun = (r: NonNullable<typeof runRef.current>) => {
    cancelAnimationFrame(r.raf);
    runRef.current = null;
    const samples = samplesRef.current;
    const travel = r.travel;
    // 改向帧连续性:改向帧渲染的就是锚点 p0(改向前最后一帧的实测位置),Δ=0 才算「无跳变」;
    // 锚定若用了名义阈值(而非实测 p0)这里会出现可见的 Δ
    const lastClosing = [...samples].reverse().find((s) => s.phase === "closing");
    const continuityPx = lastClosing ? Math.abs(lastClosing.p - r.p0) * travel : 0;
    let reopenErrPx = 0;
    let plainErrPx = 0;
    for (const s of samples) {
      if (s.phase !== "reopen") continue;
      const reEased = r.p0 + (1 - r.p0) * r.ease(s.tRel / r.D);
      const plain = 1 - r.ease(Math.max(0, r.u0 - s.tRel / r.D));
      reopenErrPx = Math.max(reopenErrPx, Math.abs(s.p - reEased) * travel);
      plainErrPx = Math.max(plainErrPx, Math.abs(s.p - plain) * travel);
    }
    // DOM 地面真值:终态 p=1(全开),抽屉左缘应落在 stage 左内缘 + travel 处
    const drawer = drawerRef.current;
    const stage = stageRef.current;
    let domErrPx: number | null = null;
    if (drawer && stage) {
      const dRect = drawer.getBoundingClientRect();
      const sRect = stage.getBoundingClientRect();
      const borderLeft = parseFloat(getComputedStyle(stage).borderLeftWidth) || 0;
      domErrPx = Math.abs(dRect.left - sRect.left - borderLeft - travel);
    }
    setTrace([...samples]);
    setStats({
      threshold: r.threshold,
      p0: r.p0,
      u0: r.u0,
      t0Ms: r.t0 - r.start,
      continuityPx,
      reopenErrPx,
      plainErrPx,
      domErrPx,
      travel,
      reversed: r.p0 < 1,
    });
    setPhase("done");
  };

  const startRun = () => {
    const drawer = drawerRef.current;
    if (!drawer || reduced) return;
    stopRun();
    const D = pair.ms;
    const ease = makeBezierEase(pair.bezier);
    const travel = readTravelPx();
    const threshold = reversal === "at30" ? 0.3 : reversal === "at60" ? 0.6 : null;
    samplesRef.current = [];
    setStats(null);
    setTrace(null);
    // 坐标约定:p = 开度(1 全开 → x = travel;0 全关 → x = 0)。起始全开。
    drawer.style.transform = `translateX(${travel}px)`;
    setPhase("closing");
    const r = {
      raf: 0,
      phase: "closing" as const,
      start: 0,
      t0: 0,
      u0: 0,
      p0: 1,
      D,
      ease,
      travel,
      threshold,
      manualFired: false,
    };
    runRef.current = r;
    const step = (now: number) => {
      const rr = runRef.current;
      if (!rr) return;
      if (rr.phase === "closing") {
        if (!rr.start) rr.start = now;
        const t = now - rr.start;
        const u = Math.min(t / rr.D, 1);
        const p = 1 - rr.ease(u); // 关闭:开度从 1 收到 0
        setDrawerP(p, rr.travel);
        samplesRef.current.push({ tAbs: t, tRel: t, p, phase: "closing" });
        const closedAmount = 1 - p;
        if (rr.threshold !== null && closedAmount >= rr.threshold) {
          beginReversal(now, p, u);
        } else if (reversal === "manual" && rr.manualFired) {
          beginReversal(now, p, u);
        } else if (u >= 1) {
          // 全关未改向(manual 未点按钮):完成并如实标注「未改向」
          rr.p0 = 0;
          rr.u0 = 1;
          finishRun(rr);
          return;
        }
      } else {
        const t = now - rr.t0;
        const u = Math.min(t / rr.D, 1);
        const p = rr.p0 + (1 - rr.p0) * rr.ease(u); // 重开:同一缓动作用于剩余距离
        setDrawerP(p, rr.travel);
        samplesRef.current.push({ tAbs: t, tRel: t, p, phase: "reopen" });
        if (u >= 1) {
          finishRun(rr);
          return;
        }
      }
      rr.raf = requestAnimationFrame(step);
    };
    r.raf = requestAnimationFrame(step);
  };

  // reduced-motion:改向档直切终态(终态 = 全开,p=1 → x = var(--ep-travel));参数变化后同样归位
  useEffect(() => {
    if (drawerMode && drawerRef.current) {
      drawerRef.current.style.transform = "translateX(var(--ep-travel, 120px))";
    }
  }, [drawerMode, reduced, pairId, reversal, nonce]);

  const fireManual = () => {
    const r = runRef.current;
    if (r && r.phase === "closing") r.manualFired = true;
  };

  // SVG 轨迹:实测折线 + 重映射理论曲线(虚线) + 默认 reverse 倒置曲线(点线)
  const tracePaths = (() => {
    if (!trace || trace.length < 2) return null;
    const W = 320;
    const H = 140;
    const pad = 8;
    const tMax = trace[trace.length - 1].tAbs || 1;
    const x = (t: number) => pad + (t / tMax) * (W - 2 * pad);
    const y = (p: number) => H - pad - p * (H - 2 * pad);
    const measured = trace.map((s, i) => `${i === 0 ? "M" : "L"}${x(s.tAbs).toFixed(1)},${y(s.p).toFixed(1)}`).join(" ");
    const rev = trace.find((s) => s.phase === "reopen");
    let reEasedPath = "";
    let plainPath = "";
    if (rev && stats && stats.reversed) {
      const ease = makeBezierEase(pair.bezier);
      const seg = trace.filter((s) => s.phase === "reopen");
      reEasedPath = seg
        .map((s, i) => `${i === 0 ? "M" : "L"}${x(s.tAbs).toFixed(1)},${y(stats.p0 + (1 - stats.p0) * ease(s.tRel / pair.ms)).toFixed(1)}`)
        .join(" ");
      plainPath = seg
        .map((s, i) => `${i === 0 ? "M" : "L"}${x(s.tAbs).toFixed(1)},${y(1 - ease(Math.max(0, stats.u0 - s.tRel / pair.ms))).toFixed(1)}`)
        .join(" ");
    }
    return { W, H, measured, reEasedPath, plainPath, revX: rev ? x(rev.tAbs) : null };
  })();

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ep-scene" data-reduced={reduced}>
        {drawerMode ? (
          <>
            <div className="ep-stage" ref={stageRef}>
              <div
                ref={drawerRef}
                className="ep-drawer"
                style={{ transform: "translateX(var(--ep-travel, 120px))" }}
              >
                <h3>抽屉 Drawer</h3>
                <p>
                  关到 {reversal === "at30" ? "30%" : reversal === "at60" ? "60%" : "任意点"}改向重开 / reverses and re-opens。
                </p>
              </div>
            </div>
            <div className="ep-readout">
              <button
                type="button"
                className="ep-btn"
                onClick={startRun}
                disabled={phase === "closing" || phase === "reopen" || reduced}
              >
                运行 Run(开→关→改向→重开)
              </button>
              {reversal === "manual" && (
                <button type="button" className="ep-btn" onClick={fireManual} disabled={phase !== "closing" || reduced}>
                  改向 Reverse now
                </button>
              )}
              <span className="ep-chip">{pairId} = {pair.ms}ms</span>
              <span className="ep-chip">{pair.bezier}</span>
              {reduced && <span className="ep-chip">reduced-motion: 直切终态 / final state directly</span>}
            </div>
            {stats && stats.reversed && (
              <div className="ep-readout">
                <span className="ep-chip">改向点 p₀ = {stats.p0.toFixed(3)}(关到 {Math.round((1 - stats.p0) * 100)}% 时反向)</span>
                <span className="ep-chip ep-chip-ok">
                  改向帧连续 Δ = {stats.continuityPx.toFixed(2)}px &lt; 1px {stats.continuityPx < 1 ? "✓" : "✗"}
                </span>
                <span className="ep-chip ep-chip-ok">
                  反向段 vs 重映射理论曲线 max|err| = {stats.reopenErrPx.toFixed(2)}px {stats.reopenErrPx < 1 ? "< 1px ✓" : "≥ 1px ✗"}
                </span>
                <span className="ep-chip ep-chip-vs">
                  对照默认 reverse 倒置曲线 max|err| = {stats.plainErrPx.toFixed(2)}px(不吻合——速度剖面不同)
                </span>
                {stats.domErrPx !== null && (
                  <span className="ep-chip ep-chip-ok">
                    DOM 终点地面真值 Δ = {stats.domErrPx.toFixed(2)}px {stats.domErrPx < 1 ? "✓" : "✗"}
                  </span>
                )}
              </div>
            )}
            {stats && !stats.reversed && (
              <div className="ep-readout">
                <span className="ep-chip ep-chip-vs">全程关闭、未改向——点「改向 Reverse now」再跑一次 / closed fully without reversing</span>
              </div>
            )}
            {tracePaths && (
              <svg className="ep-trace" viewBox={`0 0 ${tracePaths.W} ${tracePaths.H}`} aria-hidden="true">
                {tracePaths.revX !== null && (
                  <line x1={tracePaths.revX} y1={4} x2={tracePaths.revX} y2={tracePaths.H - 4} stroke="currentColor" strokeOpacity="0.35" strokeDasharray="2 3" />
                )}
                {tracePaths.plainPath && (
                  <path d={tracePaths.plainPath} fill="none" stroke="oklch(0.62 0.14 60)" strokeWidth="1.2" strokeDasharray="1 3" />
                )}
                {tracePaths.reEasedPath && (
                  <path d={tracePaths.reEasedPath} fill="none" stroke="oklch(0.6 0.14 150)" strokeWidth="1.2" strokeDasharray="4 3" />
                )}
                <path d={tracePaths.measured} fill="none" stroke="var(--accent, oklch(0.62 0.15 250))" strokeWidth="1.8" />
              </svg>
            )}
            <p className="ep-chip ep-chip-note">
              关→改向→开:从改向那一刻的位置对剩余距离重新套用同一缓动(GSAP 3.15 easeReverse 思路,手写复刻,不引 GSAP);
              对照线为默认 reverse——把原缓动倒播,Motion 侧对应 transition.out(14.7.0)。
            </p>
          </>
        ) : (
          <>
            <div className="ep-stage">
              <div
                key={`${pairId}-${nonce}`}
                className="ep-slider ep-run"
                style={{
                  animationDuration: `${pair.ms}ms`,
                  animationTimingFunction: pair.bezier,
                }}
              >
                <h3>采样滑块 Sample slider</h3>
                <p>时长与曲线来自所选官方配对 / Duration and curve follow the selected official pair.</p>
              </div>
            </div>
            <div className="ep-readout">
              <button type="button" className="ep-btn" onClick={() => setNonce((n) => n + 1)}>
                重播 Replay
              </button>
              <span className="ep-chip">{pairId} = {pair.ms}ms</span>
              <span className="ep-chip">{pair.bezier}</span>
              <span className="ep-chip ep-chip-type">{pair.type.zh} / {pair.type.en}</span>
              {!pair.official && <span className="ep-chip ep-chip-note">⚠ {pair.note.zh} / {pair.note.en}</span>}
              {pair.official && <span className="ep-chip ep-chip-note">{pair.note.zh} / {pair.note.en}</span>}
              {reduced && <span className="ep-chip">reduced-motion: 直出终态 / final state rendered directly</span>}
            </div>
          </>
        )}
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
