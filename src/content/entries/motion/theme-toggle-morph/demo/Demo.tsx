import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface MorphParams {
  morph: string;
  duration: number;
  bounce: number;
}

/* ---------- 日/月同构 path(模块级确定性生成,无 SSR 漂移) ----------
   两串 path 结构逐项相同:M + 4C + Z,各 26 个数 —— 可逐坐标线性插值。
   日相 = 整圆(圆心 (24,24)、r 12,4 段 90° 圆弧,起点顶部经左侧);
   月相 = 外弧 2 段(同一整圆的左半)+ 内弧 2 段(雕空圆:过 (24,12)/(24,36)、
   圆心 (30,24)、r=√180)。锚点一一对应:顶/左/底不动,「右」锚滑进内弧中点
   (16.58,24)——形变即「右侧被咬出月牙」。控制柄长 (4/3)·tan(θ/4)·r。
   本实现先在 out/tmp-ttm-check/verify.mjs 独立核验:整圆段与经典圆近似
   (k·r=6.627→17.37)逐值吻合,两串等长、mid 帧全有限。 */
const D2R = Math.PI / 180;

function arcToCubic(cx: number, cy: number, r: number, a0: number, a1: number): number[] {
  const h = ((4 / 3) * Math.tan((a1 - a0) / 4) * r);
  const f = (n: number) => Number(n.toFixed(2));
  const px = (a: number) => cx + r * Math.cos(a);
  const py = (a: number) => cy + r * Math.sin(a);
  const tx = (a: number) => -Math.sin(a);
  const ty = (a: number) => Math.cos(a);
  return [
    f(px(a0) + h * tx(a0)), f(py(a0) + h * ty(a0)),
    f(px(a1) - h * tx(a1)), f(py(a1) - h * ty(a1)),
    f(px(a1)), f(py(a1)),
  ];
}

const SUN_SEGS = [
  arcToCubic(24, 24, 12, -90 * D2R, -180 * D2R),
  arcToCubic(24, 24, 12, -180 * D2R, -270 * D2R),
  arcToCubic(24, 24, 12, -270 * D2R, -360 * D2R),
  arcToCubic(24, 24, 12, -360 * D2R, -450 * D2R),
];
const MOON_INNER_R = Math.sqrt(180);
const MOON_INNER_BOTTOM = Math.atan2(12, -6); // ≈116.565°
const MOON_INNER_TOP = Math.atan2(-12, -6) + 2 * Math.PI; // ≈243.435°
const MOON_SEGS = [
  SUN_SEGS[0],
  SUN_SEGS[1],
  arcToCubic(30, 24, MOON_INNER_R, MOON_INNER_BOTTOM, Math.PI),
  arcToCubic(30, 24, MOON_INNER_R, Math.PI, MOON_INNER_TOP),
];
const SUN_NUMS = [24, 12, ...SUN_SEGS.flat()];
const MOON_NUMS = [24, 12, ...MOON_SEGS.flat()];
const numsToPath = (nums: number[]) =>
  `M ${nums[0]} ${nums[1]} C ${nums.slice(2).join(" ")} Z`;
const SUN_PATH = numsToPath(SUN_NUMS);
const MOON_PATH = numsToPath(MOON_NUMS);

/* rotateScale 招的日相射线:8 根,内径 13 → 外径 17.5 */
const RAY_LINES = Array.from({ length: 8 }, (_, k) => {
  const a = k * 45 * D2R;
  const f = (n: number) => Number(n.toFixed(2));
  return {
    x1: f(24 + 13 * Math.cos(a)), y1: f(24 + 13 * Math.sin(a)),
    x2: f(24 + 17.5 * Math.cos(a)), y2: f(24 + 17.5 * Math.sin(a)),
  };
});

/* CSS cubic-bezier 求值:x(u)=3(1-u)²u·x1+3(1-u)u²·x2+u³;
   ease(t) 由 t 反解 u(二分,与 out/tmp-ttm-check/verify.mjs 同一实现)。
   bounce 映射:y 控制点 = 1 + 0.56×bounce,过冲幅度已本地数值求解
   (0→0%、0.4→1.61%、0.6→3.76%、1→9.78%)。 */
const bez = (a: number, b: number, u: number) => {
  const v = 1 - u;
  return 3 * v * v * u * a + 3 * v * u * u * b + u * u * u;
};
const bezierEase = (x: number, x1: number, y1: number, x2: number, y2: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    if (bez(x1, x2, m) < x) lo = m;
    else hi = m;
  }
  return bez(y1, y2, (lo + hi) / 2);
};

const css = `
/* —— 舞台本地主题变量:只作用于 .tt-scene 内部,不写 :root、不动站点主题 —— */
.tt-scene {
  --tt-bg: #f7f2e7;
  --tt-fg: #3a3220;
  --tt-dim: rgba(58, 50, 32, 0.8); /* 次级文字 0.62 时浅色场景 3.76:1(V25) */
  --tt-track: #e5dfcf;
  --tt-line: rgba(58, 50, 32, 0.28);
  --tt-sun: #f6a821;
  --tt-moon: #9aa7ff;
  /* duration / bounce 为 JS 型参数,由组件以内联样式写入 --ttm-* */
  --ttm-duration: 300ms;
  --ttm-ease: cubic-bezier(0.34, 1.336, 0.64, 1);
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 13px; padding: 8px;
  background: var(--tt-bg); color: var(--tt-fg);
  transition: background-color var(--ttm-duration) var(--ttm-ease), color var(--ttm-duration) var(--ttm-ease);
}
.tt-scene[data-fx-theme="dark"] {
  --tt-bg: #141a2e;
  --tt-fg: #e8ecff;
  --tt-dim: rgba(232, 236, 255, 0.8);
  --tt-track: #26325a;
  --tt-line: rgba(232, 236, 255, 0.3);
}
/* ≤900 单栏档:舞台随内容生长,顶部预留铭牌带 --plate-h(同 slot-spring 处方) */
@media (max-width: 900px) {
  .tt-scene { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}

/* —— 主行:日 · 按钮 · 月 —— */
.tt-row { display: flex; align-items: center; gap: 14px; }
.tt-side { font-size: 15px; color: var(--tt-dim); transition: color var(--ttm-duration) var(--ttm-ease); }
.tt-side[data-on="true"] { color: var(--tt-fg); font-weight: 650; }

.tt-toggle {
  position: relative; border: 0; padding: 0; cursor: pointer;
  background: var(--tt-track); border-radius: 999px;
  transition: background-color var(--ttm-duration) var(--ttm-ease);
}
.tt-toggle:focus-visible { outline: 2px solid var(--tt-fg); outline-offset: 3px; }
.tt-toggle--goo { width: 64px; height: 32px; }
.tt-toggle--icon { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; }

/* goo 滤镜宿主:加在容器、留出血(inset −12px ≥ blur σ10 的外扩),Bebber 三诫 */
.tt-goo-liquid { position: absolute; inset: -12px; filter: url(#ttm-goo); pointer-events: none; }
.tt-dot { position: absolute; width: 10px; height: 10px; border-radius: 50%; }
.tt-dot-sun { left: 11px; top: 11px; background: var(--tt-sun); }   /* 圆心 (16,16) */
.tt-dot-moon { left: 43px; top: 11px; background: var(--tt-moon); } /* 圆心 (48,16) */
/* blob 是唯一动元素:translate 位移(CSS transition 重定目标 = 可中断);
   blob 色随主题从日液过渡到月液,feComposite atop 保色不糊 */
.tt-blob {
  position: absolute; left: 5px; top: 5px; width: 22px; height: 22px; border-radius: 50%;
  background: var(--tt-sun); translate: 0 0;
  transition: translate var(--ttm-duration) var(--ttm-ease), background-color var(--ttm-duration) var(--ttm-ease);
}
.tt-scene[data-fx-theme="dark"] .tt-blob { translate: 32px 0; background: var(--tt-moon); }

/* path 招:单条 path,颜色随主题,几何由 rAF 逐帧写 d */
.tt-morph-svg, .tt-icon-svg { display: block; }
.tt-morph-svg { color: var(--tt-sun); transition: color var(--ttm-duration) var(--ttm-ease); }
.tt-scene[data-fx-theme="dark"] .tt-morph-svg { color: var(--tt-moon); }
.tt-morph-path { fill: currentColor; }

/* rotateScale 招:双层图标,transform + opacity 交叉换位(transform-box: fill-box) */
.tt-rs-sun, .tt-rs-moon {
  transform-box: fill-box; transform-origin: center;
  transition: transform var(--ttm-duration) var(--ttm-ease), opacity var(--ttm-duration) var(--ttm-ease);
}
.tt-rs-sun { color: var(--tt-sun); opacity: 1; transform: rotate(0deg) scale(1); }
.tt-rs-moon { color: var(--tt-moon); opacity: 0; transform: rotate(-90deg) scale(0.4); }
.tt-scene[data-fx-theme="dark"] .tt-rs-sun { opacity: 0; transform: rotate(90deg) scale(0.4); }
.tt-scene[data-fx-theme="dark"] .tt-rs-moon { opacity: 1; transform: rotate(0deg) scale(1); }

/* —— 对照条:三招同 recipe 同步演示 —— */
.tt-mirrors { display: flex; align-items: flex-end; gap: 20px; }
.tt-mirror { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.tt-mirror-label { font-size: 11px; color: var(--tt-dim); font-family: var(--font-mono, monospace); }
.tt-mirror[data-active="true"] .tt-mirror-label { color: var(--tt-fg); font-weight: 650; }
.tt-mini-icon { width: 38px; height: 38px; }

.tt-mini-goo { position: relative; width: 48px; height: 24px; border-radius: 999px; background: var(--tt-track); transition: background-color var(--ttm-duration) var(--ttm-ease); }
.tt-mini-goo-liquid { position: absolute; inset: -7px; filter: url(#ttm-goo-sm); pointer-events: none; }
.tt-mini-dot { position: absolute; width: 6px; height: 6px; border-radius: 50%; }
.tt-mini-dot-sun { left: 9px; top: 9px; background: var(--tt-sun); }   /* 圆心 (12,12) */
.tt-mini-dot-moon { left: 33px; top: 9px; background: var(--tt-moon); } /* 圆心 (36,12) */
.tt-mini-blob {
  position: absolute; left: 4px; top: 4px; width: 16px; height: 16px; border-radius: 50%;
  background: var(--tt-sun); translate: 0 0;
  transition: translate var(--ttm-duration) var(--ttm-ease), background-color var(--ttm-duration) var(--ttm-ease);
}
.tt-scene[data-fx-theme="dark"] .tt-mini-blob { translate: 24px 0; background: var(--tt-moon); }

/* —— 读数与说明 —— */
.tt-readout { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 12px; color: var(--tt-dim); font-variant-numeric: tabular-nums; }
.tt-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--tt-line); transition: border-color var(--ttm-duration) var(--ttm-ease); }
.tt-hint { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; color: var(--tt-dim); text-align: left; }

/* 滤镜/裁剪 defs:width/height 置 0 而非 display:none(部分引擎不渲染隐藏 SVG 的滤镜) */
.tt-defs { position: absolute; width: 0; height: 0; overflow: hidden; }

/* reduced-motion:时长视作 0 —— !important 压过内联变量;data-fx-duration 亦置 "0",
   rAF 由 JS 直接落终态,三处一致(WCAG 2.3.3 C39) */
@media (prefers-reduced-motion: reduce) {
  .tt-scene { --ttm-duration: 0ms !important; }
}
`;

/**
 * 切换钮液态变形:日↔月切换钮本体动效,三招对照。
 * morph / duration / bounce 均为 JS 型参数——订阅 store 后驱动:
 * - duration 同时写入舞台 data-fx-duration、内联变量 --ttm-duration 与 rAF(三处一致);
 * - bounce 映射 cubic-bezier(0.34, 1+0.56b, 0.64, 1),CSS 招走 var(--ttm-ease),
 *   rAF 招用同一参数的二分求值器;
 * - path 招:rAF 每帧对 26 个数逐坐标插值写 d(两条同构 path,spike S1 实测精确);
 *   重定目标 = 捕获当前进度从 p 续跑到新目标(与 CSS transition 同语义,连点不卡半途);
 * - reduced-motion:rAF 直落终态、--ttm-duration 钉 0ms、data-fx-duration 置 "0"。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): MorphParams => ({
    morph: store.get("morph") as string,
    duration: store.get("duration") as number,
    bounce: store.get("bounce") as number,
  });
  const [params, setParams] = useState<MorphParams>(readParams);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const reduced = useReducedMotion() === true;

  // 参数面板 → demo:morph/duration/bounce 改动即时生效
  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    [store],
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const morphP = useRef(0); // 路径插值进度:0=日相,1=月相
  const rafRef = useRef<number | null>(null);
  const stopRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  /** 逐坐标插值 26 个数并写 d 到所有 .tt-morph-path(主按钮 path 招 + 对照条) */
  const paintMorph = (p: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const nums = SUN_NUMS.map((v, i) => v + (MOON_NUMS[i] - v) * p);
    const d = numsToPath(nums.map((n) => Number(n.toFixed(2))));
    stage.querySelectorAll<SVGPathElement>(".tt-morph-path").forEach((el) => {
      el.setAttribute("d", d);
    });
  };

  const ease = useMemo(() => {
    const y1 = 1 + 0.56 * params.bounce;
    return { x1: 0.34, y1, x2: 0.64, y2: 1, css: `cubic-bezier(0.34, ${y1.toFixed(3)}, 0.64, 1)` };
  }, [params.bounce]);

  /** 过冲% = bezier y 分量峰值 − 1(本地数值求解,与 verify.mjs 同实现) */
  const overshoot = useMemo(() => {
    let maxY = 0;
    for (let i = 0; i <= 2000; i++) {
      const y = bez(ease.y1, 1, i / 2000);
      if (y > maxY) maxY = y;
    }
    return Math.max(0, (maxY - 1) * 100);
  }, [ease.y1]);

  // 主题/参数变化 → path 招重定目标:从当前进度跑满新时长(CSS transition 同语义)
  useEffect(() => {
    const target = theme === "dark" ? 1 : 0;
    if (reduced) {
      stopRaf();
      morphP.current = target;
      paintMorph(target);
      return stopRaf;
    }
    const from = morphP.current;
    stopRaf();
    if (from === target) {
      paintMorph(target);
      return stopRaf;
    }
    const start = performance.now();
    const dur = Math.max(1, params.duration);
    const tick = (now: number) => {
      const prog = Math.min(1, (now - start) / dur);
      const p = from + (target - from) * bezierEase(prog, ease.x1, ease.y1, ease.x2, ease.y2);
      morphP.current = p;
      paintMorph(p);
      rafRef.current = prog < 1 ? requestAnimationFrame(tick) : null;
    };
    rafRef.current = requestAnimationFrame(tick);
    return stopRaf;
    // paintMorph/ease 依赖 params,以本 effect 为准
  }, [theme, params.duration, params.bounce, reduced]);

  useEffect(() => stopRaf, []);

  const toggle = () => setTheme((cur) => (cur === "light" ? "dark" : "light"));

  const stageStyle = {
    "--ttm-duration": `${params.duration}ms`,
    "--ttm-ease": ease.css,
  } as CSSProperties;

  const toggleAria = t("切换深浅主题 Toggle dark / light theme", "Toggle dark / light theme");

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        ref={stageRef}
        className="tt-scene"
        data-fx-stage
        data-fx-theme={theme}
        data-fx-duration={reduced ? "0" : String(params.duration)}
        style={stageStyle}
      >
        {/* 滤镜定义:fancy-goo(调研 20§2.4/§6.4 逐字:blur 10 + alpha 18/−7 + atop);
            对照条 mini 版仅 σ 减半(自选,非文献值) */}
        <svg className="tt-defs" aria-hidden="true" focusable="false">
          <defs>
            <filter id="ttm-goo" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b" />
              <feColorMatrix
                in="b"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                result="g"
              />
              <feComposite in="SourceGraphic" in2="g" operator="atop" />
            </filter>
            <filter id="ttm-goo-sm" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
              <feColorMatrix
                in="b"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                result="g"
              />
              <feComposite in="SourceGraphic" in2="g" operator="atop" />
            </filter>
          </defs>
        </svg>

        <div className="tt-row">
          <span className="tt-side" data-on={theme === "light"}>{t("日 Day", "Day")}</span>

          {params.morph === "gooey" && (
            <button
              type="button"
              data-fx-toggle
              className="tt-toggle tt-toggle--goo"
              aria-pressed={theme === "dark"}
              aria-label={toggleAria}
              onClick={toggle}
            >
              <span className="tt-goo-liquid" aria-hidden="true">
                <span className="tt-dot tt-dot-sun" />
                <span className="tt-dot tt-dot-moon" />
                <span className="tt-blob" />
              </span>
            </button>
          )}

          {params.morph === "path" && (
            <button
              type="button"
              data-fx-toggle
              className="tt-toggle tt-toggle--icon"
              aria-pressed={theme === "dark"}
              aria-label={toggleAria}
              onClick={toggle}
            >
              <svg className="tt-morph-svg" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
                <path className="tt-morph-path" d={SUN_PATH} />
              </svg>
            </button>
          )}

          {params.morph === "rotateScale" && (
            <button
              type="button"
              data-fx-toggle
              className="tt-toggle tt-toggle--icon"
              aria-pressed={theme === "dark"}
              aria-label={toggleAria}
              onClick={toggle}
            >
              <svg className="tt-icon-svg" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
                <g className="tt-rs-sun">
                  <circle cx="24" cy="24" r="9" fill="currentColor" />
                  {RAY_LINES.map((l, i) => (
                    <line
                      key={i}
                      x1={l.x1}
                      y1={l.y1}
                      x2={l.x2}
                      y2={l.y2}
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  ))}
                </g>
                <g className="tt-rs-moon">
                  <g transform="translate(2.4 2.4) scale(0.9)">
                    <path d={MOON_PATH} fill="currentColor" />
                  </g>
                </g>
              </svg>
            </button>
          )}

          <span className="tt-side" data-on={theme === "dark"}>{t("月 Moon", "Moon")}</span>
        </div>

        {/* 三招对照条:同 recipe 同步;role=img + aria-label,不进可聚焦树 */}
        <div className="tt-mirrors" role="group" aria-label={t("三招对照 Three techniques side by side", "Three techniques side by side")}>
          <div
            className="tt-mirror"
            data-active={params.morph === "gooey"}
            role="img"
            aria-label={t("液滴融合:行进液滴与两极液滴分离与汇合 Gooey: droplets separate and merge", "Gooey: traveling droplet separates from and merges with the pole droplets")}
          >
            <span className="tt-mini-goo" aria-hidden="true">
              <span className="tt-mini-goo-liquid">
                <span className="tt-mini-dot tt-mini-dot-sun" />
                <span className="tt-mini-dot tt-mini-dot-moon" />
                <span className="tt-mini-blob" />
              </span>
            </span>
            <span className="tt-mirror-label" aria-hidden="true">goo</span>
          </div>
          <div
            className="tt-mirror"
            data-active={params.morph === "path"}
            role="img"
            aria-label={t("路径插值:两条同构 M+4C+Z path 逐坐标变形 Path morph: same-structure M+4C+Z paths", "Path morph: same-structure M+4C+Z paths, interpolated per coordinate")}
          >
            <svg className="tt-mini-icon" viewBox="0 0 48 48" aria-hidden="true">
              <path className="tt-morph-path" d={SUN_PATH} />
            </svg>
            <span className="tt-mirror-label" aria-hidden="true">path</span>
          </div>
          <div
            className="tt-mirror"
            data-active={params.morph === "rotateScale"}
            role="img"
            aria-label={t("旋转缩放:日/月双层图标旋转缩放换位 Rotate & scale: glyph layers swap", "Rotate & scale: sun/moon glyph layers swap by rotation and scale")}
          >
            <svg className="tt-mini-icon" viewBox="0 0 48 48" aria-hidden="true">
              <g className="tt-rs-sun">
                <circle cx="24" cy="24" r="9" fill="currentColor" />
                {RAY_LINES.map((l, i) => (
                  <line
                    key={i}
                    x1={l.x1}
                    y1={l.y1}
                    x2={l.x2}
                    y2={l.y2}
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                ))}
              </g>
              <g className="tt-rs-moon">
                <g transform="translate(2.4 2.4) scale(0.9)">
                  <path d={MOON_PATH} fill="currentColor" />
                </g>
              </g>
            </svg>
            <span className="tt-mirror-label" aria-hidden="true">rotate·scale</span>
          </div>
        </div>

        <div className="tt-readout">
          <span className="tt-tag">morph {params.morph}</span>
          <span className="tt-tag">duration {params.duration}ms</span>
          <span className="tt-tag">bounce {params.bounce.toFixed(2)}</span>
          <span className="tt-tag">{t(`过冲 ≈${overshoot.toFixed(1)}%`, `overshoot ≈${overshoot.toFixed(1)}%`)}</span>
          <span className="tt-tag">data-fx-theme={theme}</span>
          <span className="tt-tag">{reduced ? "reduced-motion: 0ms" : t("duration 实时", "duration live")}</span>
        </div>

        <p className="tt-hint">
          {t(
            "点击按钮即翻转舞台 data-fx-theme,三招共用同一 duration/bounce 配方;动画进行中再点会从当前状态重定目标跑满时长 (CSS transition 原生重定目标、rAF 路径插值捕获当前进度续跑),不停在半途;prefers-reduced-motion 下时长视作 0、瞬时完成。 Clicking flips data-fx-theme; mid-animation re-clicks retarget from the current state — never stuck halfway.",
            "Clicking flips the stage data-fx-theme; the three techniques share one duration/bounce recipe; mid-animation re-clicks retarget from the current state and run the full duration (CSS transition retargets natively, the rAF path morph resumes from current progress), never stuck halfway; under prefers-reduced-motion duration is 0 and it completes instantly.",
          )}
        </p>
        <p className="tt-hint">
          {t(
            "goo 滤镜(blur 10 + alpha 18/−7 + atop)逐字取自 CSS-Tricks《The Gooey Effect》,滤镜加容器并留出血;300ms 对齐 M3 Standard 档;路径插值两条 path 同为 M+4C+Z、26 个数,逐坐标线性插值。页面级主题揭示见 color/theme-transition 与 motion/view-transitions 条目,多页衔接见 motion/page-transitions。",
            "The goo filter (blur 10 + alpha 18/−7 + atop) is taken verbatim from CSS-Tricks' “The Gooey Effect”; the filter sits on the container with bleed; 300ms matches the M3 Standard tier. Both morph paths are M+4C+Z with 26 numbers, linearly interpolated per coordinate. For page-level theme reveals see color/theme-transition and motion/view-transitions; for multi-page handoff see motion/page-transitions.",
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
