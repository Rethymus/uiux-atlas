import { useEffect, useMemo, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

/** —— 零依赖缓动求解(调研 14§6.1,算法核对自 CSS Easing 2 规范) —— */

/** 参数化三次:B(t) = 3u²t·c1 + 3ut²·c2 + t³(P0=0、P3=1 固定) */
const bez = (t: number, c1: number, c2: number): number => {
  const u = 1 - t;
  return 3 * u * u * t * c1 + 3 * u * t * t * c2 + t * t * t;
};

/** 导数(牛顿法用) */
const bezD = (t: number, c1: number, c2: number): number =>
  3 * (1 - t) ** 2 * c1 + 6 * (1 - t) * t * (c2 - c1) + 3 * t * t * (1 - c2);

/** 牛顿迭代反解 t;失败二分兜底 */
function solveT(p: number, x1: number, x2: number): { t: number; iters: number } {
  let t = p;
  for (let i = 0; i < 8; i++) {
    const err = bez(t, x1, x2) - p;
    if (Math.abs(err) < 1e-6) return { t, iters: i };
    const d = bezD(t, x1, x2);
    if (Math.abs(d) < 1e-6) break;
    t = Math.min(1, Math.max(0, t - err / d));
  }
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (bez(mid, x1, x2) < p) lo = mid;
    else hi = mid;
  }
  return { t: (lo + hi) / 2, iters: 8 };
}

/** linear() 采样:(x(tᵢ), y(tᵢ)) 二元组 */
const sampleLinear = (
  n: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [bez(t, x1, x2), bez(t, y1, y2)];
  });

/** linear() 求值:先钳制,再两点一线(CSS Easing 2 §2.1.4) */
function evalLinear(pts: [number, number][], p: number): number {
  const pc = Math.min(1, Math.max(0, p));
  let i = 0;
  while (i < pts.length - 2 && pts[i + 1][0] <= pc) i++;
  const [ax, ay] = pts[i];
  const [bx, by] = pts[i + 1];
  return bx === ax ? by : ay + ((pc - ax) / (bx - ax)) * (by - ay);
}

interface EaseParams {
  curve: [number, number, number, number];
  segments: number;
  mode: string;
}

const css = `
.em-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 5px; padding: 30px 14px 10px; overflow: hidden; }
.em-plot { flex: 1; min-height: 0; border: 1px solid var(--border); border-radius: 10px; background: var(--surface); position: relative; }
.em-plot svg { width: 100%; height: 100%; display: block; }
.em-slider { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.em-slider input[type="range"] { flex: 1; accent-color: var(--accent); }
.em-read { display: flex; flex-wrap: wrap; gap: 4px; font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.em-tag { padding: 1px 8px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); white-space: nowrap; }
.em-tag b { color: var(--text); font-weight: 600; }
.em-replay { border: 1px solid transparent; border-radius: 999px; padding: 2px 12px; font-size: 11px; cursor: pointer; background: var(--accent); color: var(--bg); }
.em-replay:disabled { opacity: 0.5; cursor: default; }
.em-foot { font-size: 11px; color: var(--text-faint); }
/* vd-02(视觉评审·桌面深浅):y 轴角标「1」「0」——状态栏给出 t/y 精确数值,
   图上须有可对照的坐标参考;HTML 角标不受 viewBox 非等比拉伸影响(preserveAspectRatio
   ="none" 会把 SVG 内 text 拉变形),字号 10px + --text-faint(meta 档) */
.em-axis { position: absolute; font-family: var(--font-mono); font-size: 10px; line-height: 1; color: var(--text-faint); pointer-events: none; }
.em-stage { animation: em-in 0.4s ease-out both; }
@keyframes em-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .em-stage { animation: none; } }
/* 英文页 360 档:读数标签的英文更长,单个标签比读数行还宽、会伸出场地 → 允许标签内换行;中文页标签短,不触发 */
@media (max-width: 480px) {
  html[lang="en"] .em-tag { white-space: normal; overflow-wrap: anywhere; }
}
`;

/* vd-10(视觉评审·桌面深浅):viewBox 比例对齐容器——原 300×220 被非等比拉伸至
   ~750×330 容器(preserveAspectRatio="none"),x:y ≈1.67:1,采样点(r=2.4)与
   当前 t 点(r=5)目视均为横椭圆,削弱「点=精确时刻」的几何语义。
   W/H 调成与容器实测比例一致(680×300 = 2.27:1),拉伸比收敛到 ≈1.1 以内,
   圆点肉眼即圆;PAD 同步 12→16 保持绘图域四周留白比例。
   半径 2.4→3 / 5→6 补偿单位像素尺寸缩小(680/300 ≈ 2.27× 放大基准) */
const W = 680;
const H = 300;
const PAD = 16;
// 绘图域 y ∈ [-0.25, 1.25],x ∈ [0,1]
const gx = (v: number): number => PAD + v * (W - 2 * PAD);
const gy = (v: number): number => H - PAD - ((v + 0.25) / 1.5) * (H - 2 * PAD);
/* vd-02:角标锚点(绘图域上/下/左缘相对 .em-plot 容器的百分比,随 W/H/PAD 推导) */
const AXIS_TOP = ((gy(1) / H) * 100).toFixed(2);
const AXIS_ZERO = ((gy(0) / H) * 100).toFixed(2);
const AXIS_LEFT = ((gx(0) / W) * 100).toFixed(2);

/**
 * 缓动函数数学演示:curve/segments/mode(均为 JS/store 参数)驱动;
 * 细线 = 参数化 bezier 精确曲线,虚线 = linear() 采样折线;
 * 时间滑杆(demo 本地)+ 回放小点(reduced-motion 禁用);无自主动画。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const read = (): EaseParams => ({
    curve: store.get("curve") as [number, number, number, number],
    segments: store.get("segments") as number,
    mode: store.get("mode") as string,
  });
  const [p, setP] = useState<EaseParams>(read);
  const [time, setTime] = useState(0.5);
  const [replaying, setReplaying] = useState(false);
  const rafRef = useRef(0);
  const reduced = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = mq.matches;
    const on = (): void => {
      reduced.current = mq.matches;
    };
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(
    () =>
      store.subscribe(() => {
        setP(read());
      }),
    [store],
  );

  const [x1, y1, x2, y2] = p.curve;
  const pts = useMemo(() => sampleLinear(p.segments, x1, y1, x2, y2), [p.segments, x1, y1, x2, y2]);

  const { t: tSolved, iters } = useMemo(() => solveT(time, x1, x2), [time, x1, x2]);
  const yNewton = bez(tSolved, y1, y2);
  const yLin = evalLinear(pts, time);

  // 采样最大偏差(60 个时间点,牛顿反解后对比)
  const maxErr = useMemo(() => {
    let m = 0;
    for (let i = 1; i < 60; i++) {
      const px2 = i / 60;
      const st = solveT(px2, x1, x2);
      const exact = bez(st.t, y1, y2);
      const lin = evalLinear(pts, px2);
      m = Math.max(m, Math.abs(exact - lin));
    }
    return m;
  }, [pts, x1, y1, x2, y2]);

  // 精确曲线 path
  const exactPath = useMemo(() => {
    const seg: string[] = [];
    const N = 90;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      seg.push(`${i === 0 ? "M" : "L"}${gx(bez(t, x1, x2)).toFixed(1)},${gy(bez(t, y1, y2)).toFixed(1)}`);
    }
    return seg.join(" ");
  }, [x1, y1, x2, y2]);

  const linPath = useMemo(
    () => pts.map(([px2, py2], i) => `${i === 0 ? "M" : "L"}${gx(px2).toFixed(1)},${gy(py2).toFixed(1)}`).join(" "),
    [pts],
  );

  const replay = (): void => {
    cancelAnimationFrame(rafRef.current);
    if (reduced.current) return;
    setReplaying(true);
    const t0 = performance.now();
    const tick = (now: number): void => {
      const e = Math.min(1, (now - t0) / 1000);
      setTime(e);
      if (e < 1) rafRef.current = requestAnimationFrame(tick);
      else setReplaying(false);
    };
    rafRef.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const fmt = (v: number, d = 3): string => String(+v.toFixed(d));
  const isBezierMode = p.mode === "bezier";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="em-stage">
        <div className="em-plot" aria-hidden="true">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
            <rect x={gx(0)} y={gy(1)} width={gx(1) - gx(0)} height={gy(0) - gy(1)} fill="none" stroke="var(--border)" strokeWidth="1" />
            {/* vd-02:y=0.5 中线虚线(--border 色)——曲线与 linear 虚线重叠段
                (右上)尤其需要 y 值参照才能读出差异;y=0/1 两缘由 rect 边框承担 */}
            <line x1={gx(0)} y1={gy(0.5)} x2={gx(1)} y2={gy(0.5)} stroke="var(--border)" strokeWidth="1" strokeDasharray="4 3" />
            <path d={linPath} fill="none" stroke="oklch(0.62 0.16 250)" strokeWidth="1.6" strokeDasharray="5 4" />
            <path d={exactPath} fill="none" stroke="oklch(0.62 0.2 40)" strokeWidth="2" />
            {pts.map(([px2, py2], i) => (
              <circle key={i} cx={gx(px2)} cy={gy(py2)} r="3" fill="oklch(0.62 0.16 250)" />
            ))}
            <circle cx={gx(time)} cy={gy(yNewton)} r="6" fill="oklch(0.62 0.2 40)" stroke="var(--surface)" strokeWidth="1.5" />
          </svg>
          {/* vd-02:y 轴角标(HTML 不受非等比拉伸,锚点百分比随绘图域推导) */}
          <span className="em-axis" style={{ left: `calc(${AXIS_LEFT}% + 3px)`, top: `calc(${AXIS_TOP}% + 3px)` }}>1</span>
          <span className="em-axis" style={{ left: `calc(${AXIS_LEFT}% + 3px)`, top: `calc(${AXIS_ZERO}% - 13px)` }}>0</span>
        </div>
        <div className="em-slider">
          <label htmlFor={`${entryId}-t`}>{t(`时间进度 t = ${fmt(time, 2)}`, `Time progress t = ${fmt(time, 2)}`)}</label>
          <input
            id={`${entryId}-t`}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={time}
            onChange={(e) => setTime(Number(e.target.value))}
          />
          <button type="button" className="em-replay" onClick={replay} disabled={reduced.current || replaying}>
            {replaying ? t("回放中…", "Replaying…") : t("回放 Replay", "Replay")}
          </button>
        </div>
        <div className="em-read">
          <span className="em-tag">
            {t("牛顿:", "Newton:")}{isBezierMode ? <b>{t("主路径", "primary")}</b> : t("对照", "reference")} t={fmt(tSolved, 4)},{iters}{t(" 轮收敛,y=", " iterations to converge, y=")}{fmt(yNewton, 4)}
          </span>
          <span className="em-tag">
            linear():{!isBezierMode ? <b>{t("主路径", "primary")}</b> : t("对照", "reference")} y={fmt(yLin, 4)}{t("(段内两点一线)", " (two-point line within a segment)")}
          </span>
          <span className="em-tag">
            {t("采样偏差 max|Δ| = ", "Sampling deviation max|Δ| = ")}<b>{fmt(maxErr, 4)}</b>({p.segments}{t(" 段)", " segments)")}</span>
        </div>
        <p className="em-foot">
          {t(
            "细橙 = 精确参数化曲线(x(t),y(t)) · 蓝虚 = linear() 采样折线 · 求值必经「由 x 反解 t」",
            "Thin orange = the exact parametric curve (x(t),y(t)) · blue dashed = the linear() sampled polyline · evaluation must always solve x back to t",
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
