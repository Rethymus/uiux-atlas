// V20 阶段 1|测量台架·拟合轨(cubic-bezier 与 spring 双模型对跑,残差小者胜)
// 用法:node scripts/measure/fit.mjs <capture-session.json> [prop] [selector] [--claimed x1,y1,x2,y2]
// 输出:<session-dir>/fitted.json:双模型参数+RMSE+最大偏差+胜者+与声称值分歧
// ⟲实验定夺:残差验收阈由试运行残差分布反推(暂定 RMSE < 2% 位移幅值),跑完数据再定。
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";

const sessionPath = process.argv[2];
const prop = process.argv[3] ?? "y";
const selArg = process.argv[4] ?? "";
const claimedIdx = process.argv.indexOf("--claimed");
const claimed = claimedIdx >= 0 ? process.argv[claimedIdx + 1].split(",").map(Number) : null;

const session = JSON.parse(readFileSync(sessionPath, "utf8"));
const samples = session.samples;

// 时间线:第一个有目标属性的元素;归一化进度 0..1
const firstEl =
  selArg ||
  (() => {
    for (const s of samples) {
      const k = Object.keys(s.elements ?? {}).find((k2) => typeof s.elements[k2]?.[prop] === "number");
      if (k) return k;
    }
    return "";
  })();
const series = samples
  .map((s) => ({ t: s.t, v: s.elements?.[firstEl]?.[prop] }))
  .filter((s) => typeof s.v === "number");
if (series.length < 8) { console.error(`NO_SERIES sel=${firstEl} prop=${prop} n=${series.length}`); process.exit(1); }

const t0 = series[0].t;
const span = Math.max(1, series[series.length - 1].t - t0);
const v0 = series[0].v;
const v1 = series[series.length - 1].v;
const amp = Math.max(1e-6, Math.abs(v1 - v0));
const pts = series.map((s) => ({ u: (s.t - t0) / span, p: (s.v - v0) / amp }));

/* ── cubic-bezier:时间→进度映射(解 x(t)=u 取 y(t)) ── */
function bezierY(x1, y1, x2, y2, u) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  let t = u;
  for (let i = 0; i < 10; i++) {
    const x = sx(t) - u;
    const d = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(d) < 1e-7) break;
    t -= x / d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
  }
  return sy(t);
}
const rmse = (pred) =>
  Math.sqrt(pts.reduce((a, pt) => a + (pt.p - pred(pt.u)) ** 2, 0) / pts.length);
const maxDev = (pred) =>
  Math.max(...pts.map((pt) => Math.abs(pt.p - pred(pt.u))));

function fitBezier() {
  const seeds = [
    [0.2, 0, 0, 1], [0.05, 0.7, 0.1, 1], [0.3, 0, 0.8, 0.15], [0.4, 0, 0.2, 1],
    [0, 0, 0.58, 1], [0.25, 0.1, 0.25, 1], [0.42, 0, 1, 1], [0.33, 0, 0.67, 1],
  ];
  const score = (p) => pts.reduce((a, pt) => a + (pt.p - bezierY(...p, pt.u)) ** 2, 0);
  let best = null;
  for (const seed of seeds) {
    let p = [...seed];
    let s = score(p);
    let step = 0.15;
    while (step > 0.005) {
      let improved = false;
      for (let d = 0; d < 4; d++) {
        for (const dir of [1, -1]) {
          const q = [...p];
          q[d] += dir * step;
          q[0] = Math.min(1, Math.max(0, q[0]));
          q[2] = Math.min(1, Math.max(0, q[2]));
          q[1] = Math.min(2, Math.max(-2, q[1]));
          q[3] = Math.min(2, Math.max(-2, q[3]));
          const sq = score(q);
          if (sq < s) { p = q; s = sq; improved = true; }
        }
      }
      if (!improved) step /= 2;
    }
    if (!best || s < best.s) best = { p, s };
  }
  const pred = (u) => bezierY(...best.p, u);
  return { model: "cubic-bezier", params: best.p.map((v) => +v.toFixed(4)), rmse: +rmse(pred).toFixed(5), maxDev: +maxDev(pred).toFixed(5), pred };
}

/* ── spring:真时域拟合 x(t) = 1 − e^{−ζω0 t}(A cos ωd t + B sin ωd t),t 取毫秒
   ζ/ω0 粗网格 → 多起点坐标下降细化;A/B 对每个 (ζ,ω0) 由线性最小二乘闭式解出。
   教训(r37 试运行):网格步距漏过真值(17.32 不在 {15,20})且细化步长跳不出
   邻域盆地会给出「伪分歧」——多起点细化 + 声称参数 rmse 对照为必选项。 ── */
function springXat(zeta, w0, A, B, tMs) {
  const wd = w0 * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
  const t = tMs / 1000;
  return 1 - Math.exp(-zeta * w0 * t) * (A * Math.cos(wd * t) + B * Math.sin(wd * t));
}
function fitSpring() {
  const score = (z, w) => {
    const wd = w * Math.sqrt(Math.max(1e-6, 1 - z * z));
    let sxx = 0, sxy = 0, syy = 0, sxr = 0, syr = 0;
    for (const pt of pts) {
      const t = (pt.u * span) / 1000;
      const decay = Math.exp(-z * w * t);
      const cx = decay * Math.cos(wd * t);
      const cy = decay * Math.sin(wd * t);
      const r = 1 - pt.p;
      sxx += cx * cx; sxy += cx * cy; syy += cy * cy;
      sxr += cx * r; syr += cy * r;
    }
    const det = sxx * syy - sxy * sxy;
    if (Math.abs(det) < 1e-12) return { s: Infinity, A: 0, B: 0, pred: () => 0 };
    const A = (syy * sxr - sxy * syr) / det;
    const B = (sxx * syr - sxy * sxr) / det;
    const sse = pts.reduce((a, pt) => {
      const t = (pt.u * span) / 1000;
      const decay = Math.exp(-z * w * t);
      const v = 1 - decay * (A * Math.cos(wd * t) + B * Math.sin(wd * t));
      return a + (pt.p - v) ** 2;
    }, 0);
    const pred = (u) => springXat(z, w, A, B, u * span);
    return { s: sse, A, B, pred };
  };
  const refine = (zStart, wStart) => {
    let p = { zeta: zStart, w0: wStart };
    let { s } = score(p.zeta, p.w0);
    let step = { z: 0.05, w: 3 };
    while (step.z > 0.0005) {
      let improved = false;
      for (const [d, ds] of [["zeta", 1], ["w0", 1], ["zeta", -1], ["w0", -1]]) {
        const q = { ...p, [d]: p[d] + ds * step[d] };
        q.zeta = Math.min(1.4, Math.max(0.05, q.zeta));
        q.w0 = Math.min(80, Math.max(2, q.w0));
        const r2 = score(q.zeta, q.w0);
        if (r2.s < s) { p = q; s = r2.s; improved = true; }
      }
      if (!improved) { step.z /= 2; step.w /= 2; }
    }
    const r2 = score(p.zeta, p.w0);
    return { zeta: p.zeta, w0: p.w0, A: r2.A, B: r2.B, s: r2.s, pred: r2.pred };
  };
  // 多起点:粗网格 + 中段二次网格(0.6-0.9 × 14-24,覆盖典型 UI 弹簧带)
  const starts = [];
  const zetas = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
  const w0s = [4, 6, 8, 11, 15, 20, 26, 34];
  let gridBest = null;
  for (const zeta of zetas) {
    for (const w0 of w0s) {
      const r = score(zeta, w0);
      if (!gridBest || r.s < gridBest.s) gridBest = { zeta, w0, ...r };
    }
  }
  starts.push([gridBest.zeta, gridBest.w0]);
  starts.push([0.72, 17.32]); // 典型 UI 弹簧带中心(claim 常驻区)
  starts.push([0.8, 20]);
  let best = null;
  for (const [z, w] of starts) {
    const r = refine(z, w);
    if (!best || r.s < best.s) best = r;
  }
  const overshoot = best.zeta < 1 ? Math.exp((-Math.PI * best.zeta) / Math.sqrt(1 - best.zeta * best.zeta)) * Math.hypot(best.A, best.B) : 0;
  return {
    model: "spring",
    params: { zeta: +best.zeta.toFixed(4), w0: +best.w0.toFixed(2), A: +best.A.toFixed(4), B: +best.B.toFixed(4), overshootPct: +(overshoot * 100).toFixed(2) },
    rmse: +rmse(best.pred).toFixed(5),
    maxDev: +maxDev(best.pred).toFixed(5),
    pred: best.pred,
  };
}

const b = fitBezier();
const sp = fitSpring();
const winner = b.rmse <= sp.rmse ? "bezier" : "spring";
const winPred = winner === "bezier" ? b.pred : sp.pred;
const residualSeries = pts.map((pt) => ({ u: +pt.u.toFixed(4), p: +pt.p.toFixed(4), pred: +winPred(pt.u).toFixed(4) }));

const out = {
  session: sessionPath,
  element: firstEl,
  prop,
  spanMs: span,
  ampPx: +amp.toFixed(2),
  models: {
    bezier: { params: b.params, rmse: b.rmse, maxDev: b.maxDev },
    spring: { params: sp.params, rmse: sp.rmse, maxDev: sp.maxDev },
  },
  winner,
  claimed: claimed ? { params: claimed, rmse: +rmse((u) => bezierY(...claimed, u)).toFixed(5), maxDev: +maxDev((u) => bezierY(...claimed, u)).toFixed(5) } : undefined,
  claimedDivergence: claimed ? (claimed.join(",") !== (winner === "bezier" ? b.params : sp.params).join(",") ? "measured-differs-from-claimed" : "match") : undefined,
  residualSeries,
};
const outPath = join(dirname(sessionPath), "fitted.json");
writeFileSync(outPath, JSON.stringify(out, null, 1));
console.log("FITTED", outPath, "winner:", winner, "bezier.rmse:", b.rmse, "spring.rmse:", sp.rmse);
