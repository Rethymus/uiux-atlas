/**
 * createLiquidReveal —— 液体主题切换核心(框架无关,零依赖)
 *
 * 架构(依据 out/design-study/20a-theme-liquid-spike.md 的实测结论):
 * 1. 主题揭示主体 = 视图过渡真揭示:`document.startViewTransition(applyTheme)`
 *    + 注入样式关掉 old/new(root) 默认动画(S3 配方),`::view-transition-new(root)`
 *    挂 `clip-path: url(#<uid>)` 引用文档内 SVG clipPath;vt.ready 后单一 rAF
 *    循环每帧只改 `<path d>`(S3:computed clipPath 恒 url("#liquid"),逐帧 d
 *    推进即逐帧揭示)。旧快照天然垫底,两层(原主题/新主题)由浏览器快照呈现
 *    ——尺寸、位置、滚动位置与 sticky/fixed 元素自动逐像素对齐(S9:恒等回调
 *    两帧 diff=0;快照内容随滚动重新锚定,液缘固定于视口)。
 * 2. 过渡生命期用 opacity 1→1 的无视觉效果 WAAPI「守护动画」拉长
 *    (::view-transition-group(root)),揭示完成后取消守护 → 过渡拆除。
 * 3. root 快照仅捕获一次(S9:最长条目页 57–94ms);rAF 每帧只改一个 SVG
 *    属性 + 触发回调,不读布局、不重建 DOM、不走 React 渲染。
 * 4. 液柱/液滴/飞溅/涟漪/波浪全部烘进同一份逐帧 d(联合轮廓:子路径同向顺时针
 *    + fill-rule nonzero = 并集;S5 反证滤镜不能挂过渡伪元素,液缘只能进 d)。
 * 5. 直切降级:无 startViewTransition / prefers-reduced-motion / duration≤0 →
 *    直接 applyTheme(站点渐进增强先例:src/styles/global.css 的 @view-transition
 *    MPA 规则);运行中窗口 resize → 浏览器自动跳过(S8),这里再叠加主动 skip。
 * 6. 二次点击:防抖窗口内忽略;窗口外即时收尾(显式 skip),绝不卡在半途
 *    (S8:旧过渡被立即跳过、新过渡存活;拆除窗口边角用防抖规避)。
 *
 * 揭示层是纯合成器覆盖层,不进键盘焦点与无障碍阅读顺序;0×0 aria-hidden SVG
 * 宿主只是 clipPath 载体。本模块只挂自己的 resize / visibilitychange / RM
 * 监听并在清理时移除;临时节点(style + svg)在结束/中断/卸载时移除;uid
 * 单调递增,不产生重复 ID。
 */
import type {
  LiquidDirection,
  LiquidEndReason,
  LiquidOrigin,
  LiquidPhase,
  LiquidPhaseInfo,
  LiquidRegion,
  LiquidReveal,
  LiquidRevealOptions,
  LiquidRevealTuning,
  LiquidRunResult,
  LiquidThemeName,
} from "./types";

/** startViewTransition 的最小结构类型(避免依赖 TS lib 的 ViewTransition 定义) */
interface VtLike {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition(): void;
}
type StartViewTransition = (updateCallback: () => void) => VtLike;

/** 阶段时间轴(占总时长比例):液柱下落 → 撞底飞溅 → 液面上涨 → 平稳收尾 */
const POUR_END = 0.16; // 液柱尖端抵达底部的时刻
const SPLASH_AT = 0.165; // 飞溅触发
const RISE_END = 0.94; // 液面到顶
const SETTLE_END = 1.0; // 波幅归零、收尾完成
const COLUMN_END = 0.9; // 液柱停止补给(宽度收拢为 0)

/** 顶部/底部出血:保证终态完全覆盖填充区域(波谷不露旧主题底边) */
const BLEED = 14;

/** 波形:双正弦叠加(角速比 1:1.618 不可通约 → 拍效应防机械循环,调研 20§2.6) */
const OMEGA1 = Math.PI * 2 * 0.85;
const OMEGA2 = OMEGA1 * 1.618;

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** cubic-bezier(0.3, 0, 0.2, 1) 液块曲线(调研 20§6.3;JS 二分反解) */
function makeEaseLevel(): (x: number) => number {
  const x1 = 0.3;
  const y1 = 0;
  const x2 = 0.2;
  const y2 = 1;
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

/** 单帧液滴(重力抛体;与液面接触即并入) */
interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

/** 每次运行的逐帧上下文 */
interface RunCtx {
  runId: number;
  info: LiquidPhaseInfo;
  clickAt: number;
  durationMs: number;
  /** 带出血的绘制域 */
  draw: LiquidRegion;
  /** 实际填充区域(未出血) */
  inner: LiquidRegion;
  origin: LiquidOrigin;
  /** 振幅/速度按区域高度自适应的比例(手机到桌面不用同一组绝对值) */
  scale: number;
  /** 逐帧几何参数(start 时解析;热配置) */
  tuning: Required<LiquidRevealTuning>;
  droplets: Droplet[];
  splashDrops: Droplet[];
  impactX: number;
  /** 撞击时刻(ms 时间轴;-1 = 未撞) */
  impactAt: number;
  gravity: number;
  spawnEvery: number;
  lastSpawnAt: number;
  lastFrameAt: number;
  phasesFired: Record<LiquidPhase, boolean>;
}

const DEFAULT_TUNING: Required<LiquidRevealTuning> = {
  sway: 10,
  columnWidth: 7,
  waveAmp: 8,
  droplets: 4,
  splash: 7,
};

/** 模块级 uid:临时节点/clipPath id 全站唯一,不产生重复 ID */
let uidSeq = 0;

export function createLiquidReveal(options: LiquidRevealOptions): LiquidReveal {
  const opts = options;
  // 配置全部 start 时解析(getter 型 options 支持热更新,引擎实例保持稳定)
  const resolveDuration = (): number => Math.max(0, Math.round(options.duration ?? 1600));
  const resolveDebounce = (): number => Math.max(0, options.debounceMs ?? 200);
  const resolveTuning = (): Required<LiquidRevealTuning> => ({
    ...DEFAULT_TUNING,
    ...(options.tuning ?? {}),
  });
  const easeLevel = makeEaseLevel();

  let state: "idle" | "running" = "idle";
  let runSeq = 0;
  let runCtx: RunCtx | null = null;
  let vt: VtLike | null = null;
  let keeper: Animation | null = null;
  let rafId = 0;
  let styleEl: HTMLStyleElement | null = null;
  let svgEl: SVGSVGElement | null = null;
  let pathEl: SVGPathElement | null = null;
  let tornDown = false;
  let completedByLoop = false;
  let lastStartAt = -Infinity;
  let snapshotRunId: number | null = null;
  let snapshotInfo: LiquidPhaseInfo | null = null;
  const openSnapshot = (info: LiquidPhaseInfo): void => {
    if (snapshotRunId === info.runId) return;
    snapshotRunId = info.runId;
    snapshotInfo = info;
    try {
      opts.hooks?.onSnapshotStart?.(info);
    } catch {
      /* 观测钩子不得影响动画生命周期 */
    }
  };
  const closeSnapshot = (info: LiquidPhaseInfo): void => {
    if (snapshotRunId !== info.runId) return;
    snapshotRunId = null;
    snapshotInfo = null;
    try {
      opts.hooks?.onSnapshotEnd?.(info);
    } catch {
      /* 观测钩子不得影响动画生命周期 */
    }
  };

  const reduceMq = (): MediaQueryList | null =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  const supportsReveal = (): boolean =>
    typeof document !== "undefined" &&
    typeof (document as Document & { startViewTransition?: StartViewTransition })
      .startViewTransition === "function";

  const defaultDirection = (target: LiquidThemeName): LiquidDirection =>
    options.direction
      ? options.direction(target)
      : target === "dark"
        ? "to-dark"
        : target === "light"
          ? "to-light"
          : "neutral";

  const firePhase = (phase: LiquidPhase, ctx: RunCtx): void => {
    if (ctx.phasesFired[phase]) return; // 同一运行内每阶段只触发一次
    ctx.phasesFired[phase] = true;
    opts.hooks?.onPhase?.(phase, ctx.info);
  };

  // ── 临时 DOM:注入样式(关默认动画 + 揭示层裁剪)与 0×0 SVG 宿主 ──
  const ensureDom = (clipId: string): void => {
    if (styleEl) return;
    styleEl = document.createElement("style");
    styleEl.setAttribute("data-liquid-fx-style", String(runSeq));
    styleEl.textContent =
      "::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}" +
      `::view-transition-new(root){clip-path:url(#${clipId})}` +
      // 覆盖层全程不拦截指针(实测 ::view-transition 容器自身会吃掉点击 → 动画中
      // 的二次点击/交互被锁死):容器、分组、图像对三层全部 pointer-events:none,
      // 交互继续落在真实 DOM(重复点击防抖/即时收尾逻辑因此可达)
      "::view-transition{pointer-events:none}" +
      "::view-transition-group(*),::view-transition-image-pair(*){pointer-events:none}";
    document.head.appendChild(styleEl);
    const ns = "http://www.w3.org/2000/svg";
    svgEl = document.createElementNS(ns, "svg") as SVGSVGElement;
    svgEl.setAttribute("width", "0");
    svgEl.setAttribute("height", "0");
    svgEl.setAttribute("aria-hidden", "true");
    svgEl.setAttribute("focusable", "false");
    svgEl.setAttribute("data-liquid-fx-svg", String(runSeq));
    svgEl.style.position = "absolute";
    svgEl.style.width = "0";
    svgEl.style.height = "0";
    svgEl.style.overflow = "hidden";
    const defs = document.createElementNS(ns, "defs");
    const clip = document.createElementNS(ns, "clipPath");
    clip.setAttribute("id", clipId);
    clip.setAttribute("clipPathUnits", "userSpaceOnUse");
    pathEl = document.createElementNS(ns, "path");
    pathEl.setAttribute("d", "");
    clip.appendChild(pathEl);
    defs.appendChild(clip);
    svgEl.appendChild(defs);
    document.body.appendChild(svgEl);
  };

  /** 样式延迟移除定时器(单例;按元素引用移除,不误删新 run 的样式) */
  let styleRemoveTimer = 0;

  const removeDom = (): void => {
    svgEl?.remove();
    svgEl = null;
    pathEl = null;
    if (styleEl) {
      // ::view-transition 伪树要等一次渲染帧才摘除(finished 解析后);静态页/
      // 空闲合成器上这一帧可显著滞后——此窗口内覆盖层若已无 pointer-events:none
      // 会把点击吃掉(按钮「点了没反应」)。样式按元素引用延迟移除:期间覆盖层
      // 保持防穿透;新 run 的同名规则后挂,级联自然覆盖旧规则。
      const el = styleEl;
      styleEl = null;
      if (styleRemoveTimer) window.clearTimeout(styleRemoveTimer);
      styleRemoveTimer = window.setTimeout(() => {
        styleRemoveTimer = 0;
        el.remove();
      }, 500);
    }
  };

  // ── 逐帧几何(全部产出视口坐标下的联合轮廓 d)──
  const fx = (v: number): string => v.toFixed(2); // 定点数(S7 纪律)

  /** 液柱中心线 x(自然摆动:沿柱 u 的相位滞后正弦) */
  const columnCenterX = (ctx: RunCtx, u: number, tau: number): number =>
    ctx.origin.x +
    ctx.tuning.sway * ctx.scale * u * Math.sin(u * 2.1 + tau * 5.0 + 0.6);

  /** 液柱尖端 y:pour 段重力加速下落;之后贴底(没入液面) */
  const columnTipY = (ctx: RunCtx, p: number): number => {
    const bottomY = ctx.draw.y + ctx.draw.height;
    if (p < POUR_END) {
      const fall = (p / POUR_END) ** 2;
      return ctx.origin.y + (bottomY - ctx.origin.y) * fall;
    }
    return bottomY;
  };

  /** 波面高度:基准液位 + 双正弦波 + 撞击涟漪高斯包 + 液柱落点驻留隆起 */
  const surfaceAt = (ctx: RunCtx, x: number, p: number, tau: number): number => {
    const riseP = clamp01((p - POUR_END) / (RISE_END - POUR_END));
    const bottomY = ctx.draw.y + ctx.draw.height;
    const topY = ctx.draw.y;
    const level = bottomY + (topY - bottomY) * easeLevel(riseP);
    // 波幅包络:撞底起振 → 保持 → 收尾段归零(平稳收尾不晃)
    let env = 1;
    if (riseP <= 0) env = ctx.impactAt >= 0 ? 0.5 : 0;
    else if (riseP < 0.14) env = 0.35 + (riseP / 0.14) * 0.65;
    else if (riseP > 0.86) env = Math.max(0, 1 - (riseP - 0.86) / 0.14);
    const l1 = Math.max(90, ctx.inner.width / 2.2);
    const k1 = (Math.PI * 2) / l1;
    const k2 = (Math.PI * 2) / (l1 * 0.62);
    const amp = ctx.tuning.waveAmp * ctx.scale * env;
    let y =
      level +
      amp * (Math.sin(k1 * x - OMEGA1 * tau) + 0.45 * Math.sin(k2 * x - OMEGA2 * tau + 1.1));
    // 撞击涟漪:高斯包随时间展宽、高度衰减
    if (ctx.impactAt >= 0) {
      const dt = Math.max(0, tau - ctx.impactAt / 1000);
      const sigma = (18 + Math.min(1, dt / 0.55) * 52) * ctx.scale;
      const h = Math.max(0, 1 - dt / 0.9) * 13 * ctx.scale * env;
      const dx = x - ctx.impactX;
      y -= h * Math.exp(-(dx * dx) / (2 * sigma * sigma));
    }
    // 液柱落点驻留隆起(补给水流冲击液面;补给停止后随 p 消退)
    if (p < COLUMN_END && ctx.impactAt >= 0) {
      const mound = 6 * ctx.scale * (1 - p / COLUMN_END);
      const dx = x - ctx.impactX;
      y -= mound * Math.exp(-(dx * dx) / (2 * (26 * ctx.scale) ** 2));
    }
    return y;
  };

  /** 液柱子路径(顺时针:右上 → 右缘下行 → 尖端封口 → 左缘上行 → 左上) */
  const columnPath = (ctx: RunCtx, p: number, tau: number): string => {
    if (p >= COLUMN_END) return "";
    const feed =
      p < 0.05
        ? clamp01(p / 0.05) // 从按钮下探出
        : p > 0.82
          ? Math.max(0, 1 - (p - 0.82) / (COLUMN_END - 0.82)) // 收尾收拢
          : 1;
    if (feed <= 0) return "";
    const halfBase = ctx.tuning.columnWidth * ctx.scale * feed;
    const tipY = Math.min(columnTipY(ctx, p), ctx.draw.y + ctx.draw.height);
    const segs = 10;
    const right: string[] = [];
    const left: string[] = [];
    const halfAt = (u: number): number =>
      halfBase *
      (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.08 + u * 0.9))) *
      (1 + 0.2 * Math.sin(u * 9.5 - tau * 11)); // 粗细自然变化
    for (let i = 0; i <= segs; i += 1) {
      const u = i / segs;
      const y = ctx.origin.y + (tipY - ctx.origin.y) * u;
      right.push(`L${fx(columnCenterX(ctx, u, tau) + halfAt(u))} ${fx(y)}`);
      left.push(`L${fx(columnCenterX(ctx, u, tau) - halfAt(u))} ${fx(y)}`);
    }
    return `M${right[0].slice(1)}${right.join("")}${left.reverse().join("")}Z`;
  };

  /** 圆形液滴子路径(10 段折线圆,θ 递增 = 屏幕坐标顺时针) */
  const circlePath = (c: Droplet): string => {
    let d = "";
    for (let i = 0; i <= 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      d += `${i === 0 ? "M" : "L"}${fx(c.x + c.r * Math.cos(a))} ${fx(c.y + c.r * Math.sin(a))}`;
    }
    return `${d}Z`;
  };

  /** 液面池子路径(顺时针:左上沿波面 → 右上 → 右下 → 左下) */
  const poolPath = (ctx: RunCtx, p: number, tau: number): string => {
    if (p < POUR_END) return "";
    const n = Math.max(24, Math.min(72, Math.round(ctx.inner.width / 24)));
    const left = ctx.draw.x;
    const right = ctx.draw.x + ctx.draw.width;
    const bottomY = ctx.draw.y + ctx.draw.height;
    let d = "";
    for (let i = 0; i <= n; i += 1) {
      const x = left + ((right - left) * i) / n;
      d += `${i === 0 ? "M" : "L"}${fx(x)} ${fx(surfaceAt(ctx, x, p, tau))}`;
    }
    d += `L${fx(right)} ${fx(bottomY)}L${fx(left)} ${fx(bottomY)}Z`;
    return d;
  };

  /** 单帧完整 d(联合轮廓);空串 = 尚无可见液体 */
  const framePath = (ctx: RunCtx, p: number, tau: number): string => {
    const parts: string[] = [poolPath(ctx, p, tau), columnPath(ctx, p, tau)];
    for (const c of ctx.droplets) parts.push(circlePath(c));
    for (const c of ctx.splashDrops) parts.push(circlePath(c));
    return parts.filter(Boolean).join("");
  };

  /** 液滴物理:重力抛体 + 触液面即并入 */
  const stepDroplets = (ctx: RunCtx, p: number, tau: number, dtMs: number): void => {
    const surfaceNow = (x: number): number => surfaceAt(ctx, x, p, tau);
    const merge = (list: Droplet[]): void => {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const c = list[i];
        c.vy += ctx.gravity * (dtMs / 1000);
        c.x += c.vx * (dtMs / 1000);
        c.y += c.vy * (dtMs / 1000);
        if (c.y >= surfaceNow(c.x) - c.r * 0.4) list.splice(i, 1);
      }
    };
    merge(ctx.droplets);
    merge(ctx.splashDrops);
    // 补给期分离液滴:从液柱中下段周期性脱落(数量受 tuning.droplets 约束)
    if (
      p > 0.04 &&
      p < COLUMN_END - 0.08 &&
      ctx.tuning.droplets > 0 &&
      ctx.droplets.length < ctx.tuning.droplets
    ) {
      if (tau * 1000 - ctx.lastSpawnAt >= ctx.spawnEvery) {
        ctx.lastSpawnAt = tau * 1000;
        const u = 0.55 + Math.random() * 0.35;
        const tipY = Math.min(columnTipY(ctx, p), ctx.draw.y + ctx.draw.height);
        ctx.droplets.push({
          x: columnCenterX(ctx, u, tau),
          y: ctx.origin.y + (tipY - ctx.origin.y) * u,
          vx: (Math.random() - 0.5) * 46 * ctx.scale,
          vy: 90 * ctx.scale,
          r: (1.8 + Math.random() * 2.2) * Math.max(0.7, ctx.scale),
        });
      }
    }
  };

  /** 撞底飞溅:一次性抛出液滴簇(抛物线落回并并入液面) */
  const fireSplashDrops = (ctx: RunCtx): void => {
    const bottomY = ctx.draw.y + ctx.draw.height;
    for (let i = 0; i < ctx.tuning.splash; i += 1) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      ctx.splashDrops.push({
        x: ctx.impactX + (Math.random() - 0.5) * 14 * ctx.scale,
        y: bottomY - 4,
        vx: dir * (26 + Math.random() * 96) * ctx.scale,
        vy: -(170 + Math.random() * 250) * ctx.scale,
        r: (1.6 + Math.random() * 2.0) * Math.max(0.7, ctx.scale),
      });
    }
  };

  /** rAF 主循环:每帧只改一个 SVG 属性 + 触发回调 */
  const frame = (): void => {
    const ctx = runCtx as RunCtx | null;
    if (!ctx || tornDown || !pathEl) return;
    const now = performance.now();
    const p = clamp01((now - ctx.clickAt) / ctx.durationMs);
    const tau = (now - ctx.clickAt) / 1000;
    const dtMs = Math.min(50, Math.max(4, now - ctx.lastFrameAt));
    ctx.lastFrameAt = now;
    if (!ctx.phasesFired.splash && p >= SPLASH_AT) {
      ctx.impactAt = tau * 1000;
      ctx.impactX = columnCenterX(ctx, 1, tau);
      fireSplashDrops(ctx);
      firePhase("splash", ctx);
    }
    if (!ctx.phasesFired.rise && p >= POUR_END + 0.06) firePhase("rise", ctx);
    stepDroplets(ctx, p, tau, dtMs);
    pathEl.setAttribute("d", framePath(ctx, p, tau));
    opts.hooks?.onProgress?.(p, ctx.runId);
    if (p >= SETTLE_END) {
      completedByLoop = true;
      firePhase("finish", ctx);
      opts.hooks?.onProgress?.(1, ctx.runId);
      teardown("completed");
      return;
    }
    rafId = requestAnimationFrame(frame);
  };

  const teardown = (reason: LiquidEndReason): void => {
    if (tornDown) return;
    tornDown = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (keeper) {
      try {
        keeper.cancel();
      } catch {
        /* 已随伪元素树拆除 */
      }
      keeper = null;
    }
    removeDom();
    detachRunListeners();
    const ctx = runCtx;
    runCtx = null;
    state = "idle";
    if (ctx) opts.hooks?.onEnd?.({ ...ctx.info, reason });
  };

  // ── 运行期监听(resize / 进入后台 / RM 变化):清理时全部移除 ──
  type ListenerSpec = { target: EventTarget; type: string; fn: EventListener };
  let runListeners: ListenerSpec[] = [];
  const on = (target: EventTarget, type: string, fn: EventListener): void => {
    target.addEventListener(type, fn);
    runListeners.push({ target, type, fn });
  };
  const detachRunListeners = (): void => {
    for (const l of runListeners) {
      try {
        l.target.removeEventListener(l.type, l.fn);
      } catch {
        /* 目标已销毁 */
      }
    }
    runListeners = [];
  };

  const reveal: LiquidReveal = {
    get active(): boolean {
      return state === "running";
    },
    get runId(): number {
      return runCtx ? runCtx.runId : -1;
    },
    start(target: LiquidThemeName, originPoint?: LiquidOrigin): LiquidRunResult | null {
      if (typeof document === "undefined") return null;
      const now = performance.now();
      if (state === "running") {
        // S8 纪律:防抖窗口内忽略;窗口外即时收尾(不停半途、不叠加新运行)
        if (now - lastStartAt < resolveDebounce()) return null;
        reveal.skip("interrupted");
        return null;
      }
      runSeq += 1;
      const rmNow = reduceMq()?.matches ?? false;
      const unsupported = !supportsReveal();
      const durMs = resolveDuration();
      const instant = unsupported || rmNow || durMs <= 0;
      const info: LiquidPhaseInfo = {
        runId: runSeq,
        target,
        direction: defaultDirection(target),
        durationMs: instant ? 0 : durMs,
        instant,
      };
      lastStartAt = now;
      if (instant) {
        // 直切降级:不建临时层、不起过渡;主题立即提交,finish 一次到位
        try {
          opts.applyTheme(target);
        } catch {
          /* 应用失败不影响模块状态 */
        }
        opts.hooks?.onPhase?.("finish", info);
        opts.hooks?.onProgress?.(1, runSeq);
        opts.hooks?.onEnd?.({
          ...info,
          reason: unsupported ? "unsupported" : rmNow ? "reduced-motion" : "completed",
        });
        return { runId: runSeq, target, instant: true };
      }
      // ── 视图过渡真揭示路径 ──
      const startVT = (
        document as Document & { startViewTransition?: StartViewTransition }
      ).startViewTransition;
      if (!startVT) {
        // 理论不可达(unsupported 已在 instant 分支);防御兜底
        opts.applyTheme(target);
        return { runId: runSeq, target, instant: true };
      }
      const clipId = `liquid-fx-clip-${(uidSeq += 1)}`;
      const viewport: LiquidRegion = { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight };
      let drawR: LiquidRegion = viewport;
      try {
        drawR = (options.region ? options.region() : undefined) ?? viewport;
      } catch {
        drawR = viewport;
      }
      const fallbackOrigin: LiquidOrigin = { x: drawR.x + drawR.width / 2, y: drawR.y + 24 };
      let originPt: LiquidOrigin = originPoint ?? fallbackOrigin;
      if (!originPt) originPt = fallbackOrigin;
      try {
        originPt = originPoint ?? ((options.origin ? options.origin() : undefined) ?? fallbackOrigin);
      } catch {
        originPt = fallbackOrigin;
      }
      const draw: LiquidRegion = {
        x: drawR.x - BLEED,
        y: drawR.y - BLEED,
        width: drawR.width + BLEED * 2,
        height: drawR.height + BLEED * 2,
      };
      const scale = Math.max(0.45, Math.min(1.25, (drawR.height || 1) / 900));
      const ctx: RunCtx = {
        runId: runSeq,
        info,
        clickAt: now,
        durationMs: durMs,
        draw,
        inner: { ...drawR },
        origin: originPt,
        scale,
        tuning: resolveTuning(),
        droplets: [],
        splashDrops: [],
        impactX: originPt.x,
        impactAt: -1,
        gravity: 1500 * scale,
        spawnEvery: 110,
        lastSpawnAt: 0,
        lastFrameAt: now,
        phasesFired: { pour: false, splash: false, rise: false, finish: false },
      };
      runCtx = ctx;
      tornDown = false;
      completedByLoop = false;
      state = "running";
      try {
        ensureDom(clipId);
      } catch {
        teardown("unsupported");
        try {
          opts.applyTheme(target);
        } catch {
          /* 极端环境:应用失败也只能直切 */
        }
        return { runId: runSeq, target, instant: true };
      }
      firePhase("pour", ctx); // 点击手势内同步发出(音效引擎此刻创建/恢复 AudioContext)
      openSnapshot(ctx.info); // 旧 root 快照捕获前冻结装饰动效(观测钩子,不驱动动画)
      try {
        vt = startVT.call(document, () => {
          opts.applyTheme(target); // 同步应用;不返回 promise → 捕获随即进行
        });
      } catch {
        closeSnapshot(ctx.info);
        teardown("unsupported");
        try {
          opts.applyTheme(target);
        } catch {
          /* 同上 */
        }
        return { runId: runSeq, target, instant: true };
      }
      // 运行期环境监听(清理时移除)
      on(window, "resize", () => {
        // S8:resize 期间浏览器本就会跳过过渡;主动 skip 保证状态一致
        teardown("external-skip");
        try {
          vt?.skipTransition();
        } catch {
          /* 已拆除 */
        }
      });
      on(document, "visibilitychange", () => {
        if (document.hidden) {
          // 进入后台:即时收尾(主题已提交),流水停止、不播完成提示
          teardown("interrupted");
          try {
            vt?.skipTransition();
          } catch {
            /* 已拆除 */
          }
        }
      });
      const rmq = reduceMq();
      const rmListener = (): void => {
        if (rmq?.matches) {
          teardown("reduced-motion");
          try {
            vt?.skipTransition();
          } catch {
            /* 已拆除 */
          }
        }
      };
      if (rmq) on(rmq, "change", rmListener);
      // 本 run 序号守卫:skip→立即 restart(站点「连点两次回到原主题」语义)时,
      // 上一 run 的 ready/finished 迟到回调不得触碰本 run 的状态(此前用共享
      // tornDown/vt 变量,陈旧 finished 回调会在新 run 活跃期把它误拆)
      const myRun = runSeq;
      const isCurrentRun = (): boolean => !tornDown && runCtx !== null && runCtx.runId === myRun;
      vt.ready
        .then(() => {
          if (!isCurrentRun()) return;
          // 守护动画:opacity 1→1 无视觉效果,只为拉长过渡生命期到揭示完成
          try {
            keeper = document.documentElement.animate(
              { opacity: [1, 1] },
              {
                duration: ctx.durationMs + 120,
                easing: "linear",
                pseudoElement: "::view-transition-group(root)",
              },
            );
          } catch {
            keeper = null;
          }
          rafId = requestAnimationFrame(frame);
        })
        .catch(() => {
          if (isCurrentRun()) teardown("external-skip");
        });
      vt.finished
        .then(() => {
          closeSnapshot(ctx.info);
          if (isCurrentRun()) teardown(completedByLoop ? "completed" : "external-skip");
          // 只清本 run 的引用(陈旧回调不得动新 run 的 vt;runCtx 为 null = 无新 run)
          if (vt !== null && (runCtx === null || runCtx.runId === myRun)) vt = null;
        })
        .catch(() => {
          closeSnapshot(ctx.info);
          if (isCurrentRun()) teardown("external-skip");
          if (vt !== null && (runCtx === null || runCtx.runId === myRun)) vt = null;
        });
      return { runId: runSeq, target, instant: false };
    },
    skip(reason: LiquidEndReason = "interrupted"): void {
      if (state !== "running") return;
      teardown(reason);
      try {
        vt?.skipTransition();
      } catch {
        /* 已拆除 */
      }
      vt = null;
    },
    destroy(): void {
      reveal.skip("destroyed");
      if (snapshotInfo) closeSnapshot(snapshotInfo);
      vt = null;
      runCtx = null;
    },
  };
  return reveal;
}
