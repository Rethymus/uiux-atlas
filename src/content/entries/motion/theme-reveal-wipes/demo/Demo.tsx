import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type Theme = "light" | "dark";
type Pattern = "blinds" | "checkerboard" | "diagonal" | "polygon";

interface WipeParams {
  pattern: Pattern;
  duration: number;
  stripes: number;
}

interface WipeCell {
  key: string;
  style: CSSProperties;
}

/* 演示配色:两套主题变量只作用于舞台内部(data-fx-theme 开关),不动站点主题;
   亮/暗面底色 #f2efe8 / #14161b 在下方 CSS 内逐面声明,文字对比按两套面分别核对 */
const CASCADE_DEFAULT = 20; // 调研 20§6.3 级联带 15–30ms,取中值
const CELL_MIN = 150; // demo 下限:单块擦除至少可感知(低于此级联压缩/总时长上修)

/* ===== 几何工具:全部输出同构 basic-shape(from/to 同构才可插值,调研 20§1.2)===== */

type Pt = [number, number];

const SQ: Pt[] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];

const fmt = (p: Pt) => `${(p[0] * 100).toFixed(3)}% ${(p[1] * 100).toFixed(3)}%`;
const toPolygon = (poly: Pt[]) => `polygon(${poly.map(fmt).join(", ")})`;

/** Sutherland–Hodgman:把多边形裁进半平面 d(p) ≥ 0(对角斜带用) */
function clipHalf(poly: Pt[], d: (p: Pt) => number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = d(a);
    const db = d(b);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

/** 单位方形周长参数化(s∈0..4,沿 上→右→下→左),多边形扇的底边取样 */
function perimPoint(s: number): Pt {
  const m = ((s % 4) + 4) % 4;
  if (m < 1) return [m, 0];
  if (m < 2) return [1, m - 1];
  if (m < 3) return [3 - m, 1];
  return [0, 4 - m];
}

/**
 * 底边沿周长行走(跨角时把角点纳入顶点)——多边形扇的底边必须贴着方形边界;
 * 若用两端点直连的弦,底边跨角时弦会切进方形、留下未覆盖的角部缝隙。
 */
function perimPath(s0: number, s1: number): Pt[] {
  const pts: Pt[] = [perimPoint(s0)];
  for (let c = Math.ceil(s0); c <= s1; c++) {
    if (c > s0 && c < s1) pts.push(perimPoint(c));
  }
  pts.push(perimPoint(s1));
  return pts;
}

/** 每个模式的最大延迟档数:总时长 = 单块时长 + 级联 × maxIdx */
function maxDelayIndex(pattern: Pattern, stripes: number): number {
  if (pattern === "checkerboard") {
    const cols = stripes;
    const rows = Math.max(2, Math.round(stripes / 2));
    return rows + cols - 2;
  }
  return stripes - 1;
}

/** 生成液块:位置 + 入态/出态 clip-path + 逐块递增 delay(全部块共用同一条 CSS 动画) */
function buildCells(pattern: Pattern, stripes: number, cascade: number): WipeCell[] {
  const cells: WipeCell[] = [];
  if (pattern === "blinds") {
    // 横条(调研 §6.3:百叶窗 8–12 条):相邻条上下交替收条,1px 重叠防发丝缝
    for (let i = 0; i < stripes; i++) {
      cells.push({
        key: `b${i}`,
        style: {
          left: 0,
          width: "100%",
          top: `${((i * 100) / stripes).toFixed(3)}%`,
          height: `calc(${(100 / stripes).toFixed(3)}% + 1px)`,
          "--rw-in": "inset(0 0 0 0)",
          "--rw-out": i % 2 === 0 ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)",
          "--rw-delay": `${(i * cascade).toFixed(2)}ms`,
        } as CSSProperties,
      });
    }
  } else if (pattern === "checkerboard") {
    // 格子向自身中心收点,按 (行+列) 对角波级联(调研 §6.3 先例 6×4)
    const cols = stripes;
    const rows = Math.max(2, Math.round(stripes / 2));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        cells.push({
          key: `c${r}-${c}`,
          style: {
            left: `${((c * 100) / cols).toFixed(3)}%`,
            top: `${((r * 100) / rows).toFixed(3)}%`,
            width: `calc(${(100 / cols).toFixed(3)}% + 1px)`,
            height: `calc(${(100 / rows).toFixed(3)}% + 1px)`,
            "--rw-in": "inset(0 0 0 0)",
            "--rw-out": "inset(50% 50% 50% 50%)",
            "--rw-delay": `${((r + c) * cascade).toFixed(2)}ms`,
          } as CSSProperties,
        });
      }
    }
  } else if (pattern === "diagonal") {
    // 45° 斜带沿对角平移出框:x+y∈[0,2] 等分 + 重叠;整块 polygon 同构平移插值
    const w = 2 / stripes;
    const ov = 0.02;
    for (let k = 0; k < stripes; k++) {
      const t0 = k * w - ov;
      const t1 = (k + 1) * w + ov;
      let poly = clipHalf(SQ, (p) => t1 - p[0] - p[1]);
      poly = clipHalf(poly, (p) => p[0] + p[1] - t0);
      const d = (2 - t0) / 2 + ov; // 平移量:整块移出对角线 x+y≥2
      const out = poly.map(([x, y]) => [x + d, y + d] as Pt);
      cells.push({
        key: `d${k}`,
        style: {
          inset: 0,
          "--rw-in": toPolygon(poly),
          "--rw-out": toPolygon(out),
          "--rw-delay": `${(k * cascade).toFixed(2)}ms`,
        } as CSSProperties,
      });
    }
  } else {
    // 多边形扇(调研 §6.3:大三角 2–4 块咬合生长):自中心向周长等分扇形,收拢回圆心;
    // 底边沿周长行走(跨角纳入角点),块顶点数可变但 from/to 逐块同构
    const L = 4 / stripes;
    const eps = L * 0.04; // 底边微重叠,防相邻扇形发丝缝
    const C: Pt = [0.5, 0.5];
    for (let k = 0; k < stripes; k++) {
      const base = perimPath(k * L - eps, (k + 1) * L + eps);
      cells.push({
        key: `p${k}`,
        style: {
          inset: 0,
          "--rw-in": toPolygon([C, ...base]),
          "--rw-out": toPolygon([C, ...base.map(() => C)]),
          "--rw-delay": `${(k * cascade).toFixed(2)}ms`,
        } as CSSProperties,
      });
    }
  }
  return cells;
}

const css = `
.rw-scene {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  padding: 8px;
  background: var(--fx-bg); color: var(--fx-fg);
}
/* 主题变量只作用于舞台内部(data-fx-theme 开关),不动站点主题 */
.rw-scene[data-fx-theme="light"] {
  --fx-bg: #f2efe8; --fx-card: #ffffff; --fx-fg: #1f2430;
  --fx-muted: #626b7a; --fx-accent: #6d4fe0; --fx-line: #dcd7cd;
}
.rw-scene[data-fx-theme="dark"] {
  --fx-bg: #14161b; --fx-card: #21252d; --fx-fg: #eceff5;
  --fx-muted: #9aa2b1; --fx-accent: #b3a1ff; --fx-line: #3c434e;
}
.rw-scene::before {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(70% 90% at 20% 12%, color-mix(in srgb, var(--fx-accent) 13%, transparent), transparent 70%);
}
.rw-content { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding: 0 16px; }
.rw-kicker { margin: 0; font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--fx-muted); }
.rw-title { margin: 0; font-size: clamp(20px, 4vw, 30px); font-weight: 700; letter-spacing: 0.01em; }
.rw-sub { margin: 0; font-size: 13px; line-height: 1.6; color: var(--fx-muted); max-width: 480px; }
.rw-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 2px; }
.rw-chip {
  display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px;
  border: 1px solid var(--fx-line); border-radius: 999px;
  background: var(--fx-card); color: var(--fx-muted);
  font-family: var(--font-mono); font-size: 11px;
}
.rw-chip i { width: 12px; height: 12px; border-radius: 4px; border: 1px solid var(--fx-line); }
.rw-meta { margin: 0; font-family: var(--font-mono); font-size: 11px; color: var(--fx-muted); text-align: center; padding: 0 12px; }
.rw-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 2;
  padding: 6px 14px; border: 1px solid var(--fx-line); border-radius: 999px;
  background: var(--fx-card); color: var(--fx-fg);
  font-size: 12px; cursor: pointer;
}
.rw-toggle:focus-visible { outline: 2px solid var(--fx-accent); outline-offset: 2px; }
/* 表演层:常驻 overlay + N 块液块;不挡点击、不承载信息 */
.rw-overlay { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
.fx-cell {
  position: absolute;
  clip-path: var(--rw-in);
  /* 调研 20§6.3 原文缓动:无过冲减速曲线(揭示类禁过冲) */
  animation: rw-wipe var(--rw-cell-dur) cubic-bezier(0.3, 0, 0.2, 1) var(--rw-delay) forwards;
  will-change: clip-path;
}
@keyframes rw-wipe { to { clip-path: var(--rw-out); } }
.rw-overlay[data-from="light"] .fx-cell { background: #f2efe8; }
.rw-overlay[data-from="dark"] .fx-cell { background: #14161b; }
@media (max-width: 900px) {
  .rw-scene { position: relative; min-height: 320px; padding: var(--plate-h, 40px) 8px 10px; }
}
/* reduced-motion 双保险:JS 已直切不挂 overlay;万一挂上也绝不动画 */
@media (prefers-reduced-motion: reduce) {
  .rw-overlay { display: none; }
  .fx-cell { animation: none !important; }
}
`;

/**
 * 揭示转场族演示:百叶窗 / 棋盘格 / 对角擦除 / 多边形揭示四种 clip-path 关键帧换肤。
 * pattern / duration / stripes 为 JS 型参数——订阅 store 后驱动:
 * - 换肤与表演解耦:点击即翻转舞台 data-fx-theme,同时挂载「旧主题色液块」overlay
 *   (t=0 整层覆盖、无闪变),随后逐块按级联延迟以同构 basic-shape 关键帧擦除;
 * - 中断重启:动画进行中再次点击 = 清计时器、以新 key 重建 overlay 从头播,不停在半途;
 * - prefers-reduced-motion:时长视作 0——点击直切、不挂 overlay(调研 20§5/C39);
 * - data-fx-duration 写实际总时长 = 单块时长 + 级联 × 最大延迟档数(逐次实算)。
 * 架构出处:调研 20§6.3(overlay 液块 + 级联)、§6.6(纯 overlay 不依赖 VT API)、
 * 20a§S1/S4(同构插值实证)。生产可搬进 document.startViewTransition(S3/S4 路线),
 * 演示取纯 overlay——舞台主题作用域在舞台根元素而非 :root,且无 VT 引擎行为一致。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): WipeParams => ({
    pattern: store.get("pattern") as Pattern,
    duration: store.get("duration") as number,
    stripes: store.get("stripes") as number,
  });
  const [params, setParams] = useState<WipeParams>(readParams);
  const [theme, setTheme] = useState<Theme>("light");
  const [wipe, setWipe] = useState<{ from: Theme; key: number } | null>(null);
  const [reduced, setReduced] = useState(false);
  const timerRef = useRef<number | null>(null);
  const runKeyRef = useRef(0);

  // JS 型参数 → demo:订阅 store
  useEffect(() => store.subscribe(() => setParams(readParams())), [store]);

  // prefers-reduced-motion 动态跟随(调研 §5:matchMedia 变化即时生效)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 时间结构:单块 = duration − 级联 × maxIdx;压穿 150ms 下限时级联先压缩、总时长向上修正
  const { cells, timing } = useMemo(() => {
    const maxIdx = maxDelayIndex(params.pattern, params.stripes);
    let cascade = CASCADE_DEFAULT;
    let cellDur = params.duration - cascade * maxIdx;
    if (cellDur < CELL_MIN) {
      cascade = Math.max(8, (params.duration - CELL_MIN) / Math.max(maxIdx, 1));
      cellDur = params.duration - cascade * maxIdx;
      if (cellDur < CELL_MIN) cellDur = CELL_MIN;
    }
    const total = Math.round(cellDur + cascade * maxIdx);
    return {
      cells: buildCells(params.pattern, params.stripes, cascade),
      timing: {
        cascade: Math.round(cascade * 10) / 10,
        cellDur: Math.round(cellDur),
        total,
      },
    };
  }, [params.pattern, params.stripes, params.duration]);
  const cellCount = cells.length;

  // 参数改动:终止进行中的擦除(清计时器、卸 overlay),不留半途
  useEffect(() => {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setWipe(null);
  }, [params.pattern, params.stripes, params.duration]);

  // 卸载兜底:清计时器
  useEffect(
    () => () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const stopTimer = () => {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const toggle = () => {
    const target: Theme = theme === "light" ? "dark" : "light";
    stopTimer();
    if (reduced) {
      // 时长视作 0:瞬时完成,不挂擦除层
      setWipe(null);
      setTheme(target);
      return;
    }
    // 中断重启:新 key 重建 overlay——液块重新整层覆盖(盖的是当前主题色)后从头擦,不停在半途
    const key = ++runKeyRef.current;
    setWipe({ from: theme, key });
    setTheme(target);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setWipe(null);
    }, timing.total);
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        className="rw-scene"
        data-fx-stage=""
        data-fx-theme={theme}
        data-fx-duration={reduced ? 0 : timing.total}
        style={{ "--rw-cell-dur": `${timing.cellDur}ms` } as CSSProperties}
      >
        <div className="rw-content">
          <p className="rw-kicker">Theme Reveal Wipes</p>
          <p className="rw-title">{t("百叶窗 · 棋盘格 · 对角 · 多边形", "Blinds · Checkerboard · Diagonal · Polygon")}</p>
          <p className="rw-sub">
            {t(
              "点击切换主题:旧主题被几何液块逐块擦除,露出底下已切换的新主题。",
              "Click to switch themes: geometric liquid blocks wipe the old theme away piece by piece, revealing the new one beneath.",
            )}
          </p>
          <div className="rw-chips" aria-hidden="true">
            <span className="rw-chip">
              <i style={{ background: "var(--fx-card)" }} />
              surface
            </span>
            <span className="rw-chip">
              <i style={{ background: "var(--fx-accent)" }} />
              accent
            </span>
            <span className="rw-chip">
              <i style={{ background: "var(--fx-muted)" }} />
              muted
            </span>
          </div>
          <p className="rw-meta">
            {t(
              `${cellCount} 块 · 单块 ${timing.cellDur}ms · 级联 ${timing.cascade}ms · 实际总时长 ${timing.total}ms`,
              `${cellCount} cells · per-cell ${timing.cellDur}ms · cascade ${timing.cascade}ms · total ${timing.total}ms`,
            )}
          </p>
        </div>
        <button
          type="button"
          className="rw-toggle"
          data-fx-toggle
          aria-pressed={theme === "dark"}
          onClick={toggle}
        >
          {t("切换主题 Toggle theme", "Toggle theme")}
        </button>
        {wipe && (
          <div key={wipe.key} className="rw-overlay" data-from={wipe.from} aria-hidden="true">
            {cells.map((c) => (
              <span key={c.key} className="fx-cell" style={c.style} />
            ))}
          </div>
        )}
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
