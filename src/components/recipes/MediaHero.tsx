import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Locale } from "@/lib/types";

/** kinetic-typography 条目官方默认 */
const STAGGER_MS = 40;
/** parallax 条目官方默认 */
const RATE = 0.3;
const P_MID = Math.min(RATE * 2, 1); // 中层 = rate×2 封顶 1

const TITLE_ZH = "让叙事随滚动展开";
const TITLE_EN = "The story unfolds as you scroll";

/* 媒体头图叙事 demo 的官方默认值(= 各组合条目 schema.json params 默认,
   与「复制复刻 Prompt」导出的参数快照同源):
   parallax rate=0.3(官方未给推荐值,0.2–0.6 为社区常见分层,未证实)/mode=css
   (animation-timeline: scroll() 声明式,可离主线程;不支持自动落 JS 兜底);
   kinetic-typography stagger=40ms · rise=600ms cubic-bezier(.2,.7,.3,1) ·
   wght=400(Inter Variable 轴域 100–900)· reveal=chars;
   aurora-gradient spots=4 · blur=42px · saturate=115% · drift=18s(演示档,
   生产氛围光建议 60s 级)· spotA=20% · spotB=70%(CodeFronts 配方,调研 06§14) */

const css = `
.mh-scene { position: absolute; inset: 0; overflow: hidden; display: flex; }
/* ── 内层滚动器:前景文字 1:1 随滚动,背景层拖曳 ── */
.mh-scroller {
  position: relative;
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  scrollbar-width: thin;
  overscroll-behavior: contain;
  background: oklch(0.22 0.04 265);
  color: oklch(0.97 0.01 265);
}
.mh-world { position: relative; height: 1400px; overflow: hidden; }
/* ── 远层 = 极光渐变背景(materials/aurora-gradient 官方默认;
      外层壳承担视差位移,内层只承担 18s 慢漂,两层 transform 不打架)── */
.mh-far { position: absolute; top: -60px; right: 0; left: 0; height: 760px; --m: 1; pointer-events: none; }
.aur-layer {
  position: absolute;
  inset: -25%;
  background:
    radial-gradient(38% 42% at var(--aurora-spot-a, 20%) 25%, oklch(0.6 0.24 300 / .85), transparent 68%),
    radial-gradient(42% 46% at var(--aurora-spot-b, 70%) 30%, oklch(0.72 0.17 195 / .8), transparent 68%),
    radial-gradient(50% 55% at 78% 72%, oklch(0.68 0.18 340 / .8), transparent 68%),
    radial-gradient(45% 50% at 32% 88%, oklch(0.75 0.15 85 / .75), transparent 68%),
    conic-gradient(from 220deg at 60% 45%, oklch(0.35 0.06 265), oklch(0.3 0.05 210), oklch(0.35 0.06 265));
  filter: blur(var(--aurora-blur, 42px)) saturate(calc(var(--aurora-saturate, 115%) / 100));
  animation: aur-drift var(--aurora-drift, 18s) ease-in-out alternate infinite;
}
@keyframes aur-drift {
  from { transform: translate(-2%, -1%) rotate(0.001deg) scale(1); }
  to   { transform: translate(2%, 1%) rotate(2deg) scale(1.06); }
}
/* ── 中层 = 星点(rate×2 封顶 1 的推导分层,同 parallax 条目口径)── */
.mh-mid {
  position: absolute;
  top: 340px;
  right: 0;
  left: 0;
  height: 900px;
  --m: 2;
  pointer-events: none;
  background:
    radial-gradient(1.8px 1.8px at 14% 12%, oklch(0.9 0.03 250) 45%, transparent 55%),
    radial-gradient(1.4px 1.4px at 38% 32%, oklch(0.85 0.03 250) 45%, transparent 55%),
    radial-gradient(1.8px 1.8px at 62% 20%, oklch(0.88 0.03 260) 45%, transparent 55%),
    radial-gradient(1.2px 1.2px at 84% 44%, oklch(0.85 0.03 250) 45%, transparent 55%),
    radial-gradient(1.6px 1.6px at 26% 58%, oklch(0.9 0.03 255) 45%, transparent 55%),
    radial-gradient(1.3px 1.3px at 72% 72%, oklch(0.85 0.03 250) 45%, transparent 55%);
}
/* 声明式滚动驱动(css 模式):位移 = (1 − min(rate×m, 1)) × 可滚动距离,
   层越远反向补偿越多 → 视口内移动越慢(背景慢于前景,M3 官方口径) */
@supports (animation-timeline: scroll()) {
  .mh-scene[data-mode="css"] .mh-layer {
    animation: mh-drift linear both;
    animation-timeline: scroll(nearest block); /* 必须写在 animation 简写之后 */
    animation-duration: auto;
  }
}
@keyframes mh-drift {
  from { transform: translateY(0); }
  to { transform: translateY(calc((1 - min(0.3 * var(--m, 1), 1)) * var(--mh-s, 900px))); }
}
/* ── 顶部 scroll edge 压暗 scrim(Apple scroll edge effect + 35% 压暗语义)── */
.mh-edge {
  position: sticky;
  top: 0;
  z-index: 2;
  height: 56px;
  margin-bottom: -56px;
  background: linear-gradient(180deg, oklch(0.2 0.03 265 / 0.88), transparent);
  pointer-events: none;
}
/* ── 前景内容:1:1 随滚动,永不参加视差 ── */
.mh-copy { position: relative; z-index: 1; padding: 64px 24px 0; display: flex; flex-direction: column; gap: 300px; }
.mh-kicker {
  margin: 0 0 14px;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: oklch(0.85 0.05 250 / 0.9);
}
/* Dynamic Type Large Title 档:34pt = 34px / 行距 41(Apple Typography 官方表) */
.mh-title {
  margin: 0;
  max-width: 15em;
  font-size: 34px;
  line-height: 41px;
  font-weight: 400;
  letter-spacing: -0.01em;
  font-variation-settings: "wght" var(--k-wght, 400);
  text-wrap: balance;
}
/* 动态排版(reveal=chars):stagger ${STAGGER_MS}ms × 序号,单字 rise 600ms cubic-bezier(.2,.7,.3,1) */
.mh-char {
  display: inline-block;
  white-space: pre;
  animation: mh-rise 600ms cubic-bezier(0.2, 0.7, 0.3, 1) both;
  animation-delay: calc(var(--ci) * ${STAGGER_MS}ms);
}
@keyframes mh-rise {
  from { opacity: 0; transform: translateY(0.6em); }
  to { opacity: 1; transform: none; }
}
.mh-sub {
  margin: 16px 0 0;
  max-width: 34em;
  /* Dynamic Type Body 档:17pt = 17px / 行距 22 */
  font-size: 17px;
  line-height: 22px;
  color: oklch(0.95 0.01 265 / 0.92);
}
.mh-card {
  padding: 16px 18px;
  border: 1px solid oklch(1 0 0 / 0.16);
  border-radius: 14px;
  max-width: 460px;
  background: oklch(0.22 0.03 265 / 0.78);
}
.mh-card h3 { margin: 0 0 6px; font-size: 15px; font-weight: 620; color: oklch(0.97 0.01 265); }
.mh-card p { margin: 0; font-size: 12.5px; line-height: 1.65; color: oklch(0.93 0.01 265 / 0.85); }
.mh-meta {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 18px;
}
.mh-meta span {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: oklch(0.9 0.02 265 / 0.85);
  border: 1px solid oklch(1 0 0 / 0.18);
  border-radius: 999px;
  padding: 3px 10px;
  background: oklch(0.2 0.03 265 / 0.6);
}
/* ── 读数与铭牌(mono 元数据纪律)── */
.mh-layers {
  position: absolute;
  left: 12px;
  bottom: 12px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 10px;
  border-radius: 10px;
  background: oklch(0.16 0.02 265 / 0.78);
  border: 1px solid oklch(1 0 0 / 0.14);
  color: oklch(0.92 0.01 265 / 0.8);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  line-height: 1.45;
  pointer-events: none;
  z-index: 3;
}
.mh-layers b { font-weight: 600; color: oklch(0.98 0.01 265); }
@media (max-width: 720px) {
  .mh-layers { display: none; }
  .mh-title { font-size: 28px; line-height: 34px; }
}
/* ── reduced-motion 一刀切:视差停 / 极光漂移停 / 逐字上升停(条目 fallback 口径)── */
@media (prefers-reduced-motion: reduce) {
  .mh-scene .mh-layer { animation: none !important; transform: none !important; }
  .aur-layer { animation: none !important; }
  .mh-char { animation: none !important; }
}
`;

export default function MediaHero({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [reduced, setReduced] = useState(false);
  const [cssMode, setCssMode] = useState<boolean | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setCssMode(
      typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("animation-timeline", "scroll()"),
    );
  }, []);

  /* 量测可滚动距离 → --mh-s(keyframes 位移基数;resize 重测) */
  useEffect(() => {
    const s = scrollerRef.current;
    if (!s) return;
    const measure = () => {
      const scrollable = Math.max(s.scrollHeight - s.clientHeight, 1);
      s.style.setProperty("--mh-s", `${scrollable}px`);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  /* JS 兜底(css 不支持时)或 reduced:主线程 scroll + rAF 直写;reduced 直出静态分层 */
  const jsActive = cssMode === false;
  useEffect(() => {
    const s = scrollerRef.current;
    if (!s) return;
    const layers = layerRefs.current;
    if (reduced) {
      layers.forEach((el) => el && (el.style.transform = ""));
      return;
    }
    if (!jsActive) {
      layers.forEach((el) => el && (el.style.transform = ""));
      return;
    }
    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const top = s.scrollTop;
        layers.forEach((el, i) => {
          if (!el) return;
          const p = Math.min(RATE * (i + 1), 1);
          el.style.transform = `translateY(${((1 - p) * top).toFixed(1)}px)`;
        });
      });
    };
    onScroll();
    s.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      s.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, [jsActive, reduced]);

  const title = zh ? TITLE_ZH : TITLE_EN;
  const chars = Array.from(title);
  const modeLabel = cssMode === null ? "…" : cssMode ? "css" : "js(fallback)";

  return (
    <div className="demo-stage">
      <span className="stage-plate" aria-hidden="true">
        <span className="stage-plate-dot" />
        Media Hero
      </span>
      <div className="mh-scene" data-mode={cssMode === false ? "js" : "css"} data-reduced={reduced}>
        <div className="mh-scroller" ref={scrollerRef} tabIndex={0} role="region" aria-label={zh ? "媒体头图滚动演示" : "Media hero scroll demo"}>
          <div className="mh-world">
            {/* 远层壳(视差 ×1)= 极光渐变;内层只承担慢漂,两层 transform 不打架 */}
            <div className="mh-layer mh-far" aria-hidden="true" ref={(el) => { layerRefs.current[0] = el; }}>
              <div className="aur-layer" />
            </div>
            {/* 中层壳(视差 ×2 封顶 1)= 星点 */}
            <div className="mh-layer mh-mid" aria-hidden="true" ref={(el) => { layerRefs.current[1] = el; }} />
            {/* scroll edge 压暗 scrim:sticky 顶缘 */}
            <div className="mh-edge" aria-hidden="true" />
            {/* 前景内容:1:1 随滚动 */}
            <div className="mh-copy">
              <div>
                <p className="mh-kicker">{zh ? "媒体头图 · Media Hero" : "Media hero"}</p>
                {/* reveal=chars:逐字 aria-hidden + 整句 aria-label,读屏读到整句而非碎片 */}
                <h2 className="mh-title" aria-label={title}>
                  <span aria-hidden="true">
                    {chars.map((c, i) => (
                      <span className="mh-char" key={`${c}-${i}`} style={{ "--ci": i } as CSSProperties}>
                        {c}
                      </span>
                    ))}
                  </span>
                </h2>
                <p className="mh-sub">
                  {zh
                    ? "背景层以 rate 0.3 拖曳——比前景慢 70%,滚动因此被读作「更少的运动」而非炫技;文字层永远 1:1 随滚动,可读性优先。"
                    : "The background trails at rate 0.3 — 70% slower than the foreground, so scrolling reads as reduced motion, not spectacle; text always scrolls 1:1, readability first."}
                </p>
                <p className="mh-meta" aria-hidden="true">
                  <span>rate 0.3 · mid {P_MID}</span>
                  <span>blur 42px · saturate 115%</span>
                  <span>drift 18s(demo)</span>
                  <span>stagger 40ms · rise 600ms</span>
                </p>
              </div>
              <div className="mh-card">
                <h3>{zh ? "视差是减动效手段(M3 官方定义)" : "Parallax is a motion-reduction tool (M3's own words)"}</h3>
                <p>
                  {zh
                    ? "M3 转场文档:iOS 前进/后退转场用 parallax,「背景慢于前景」以减少运动量;极光渐变无官方规范(未证实),按「内容层禁用 Liquid Glass」降级为普通渐变层 + 压暗 scrim,文字卡独立于滤镜层保 4.5:1。"
                    : "M3's transition doc: iOS transitions use parallax, the background sliding slower than the foreground to reduce motion; aurora gradient has no official spec (unverified) — degraded to a plain gradient layer + dimming scrim per the no-Liquid-Glass-in-content rule, with the text card outside the filter layer holding 4.5:1."}
                </p>
              </div>
              <div className="mh-card">
                <h3>{zh ? "reduced-motion:三层全停" : "reduced-motion: all three layers stop"}</h3>
                <p>
                  {zh
                    ? "视差停(所有层静态直出)、极光漂移停、逐字上升停(直接呈现);文本语义不依赖任何一层动画。visionOS 红线:避免 ~0.2Hz 持续振荡。"
                    : "Parallax stops (static layers), aurora drift stops, per-char rise stops (direct render); text semantics never depend on animation. visionOS red line: avoid ~0.2Hz sustained oscillation."}
                </p>
              </div>
            </div>
          </div>
        </div>
        <p className="mh-layers" aria-hidden="true">
          <span>
            <b>1</b> parallax: rate 0.3 · far 30% · mid 60% · mode {modeLabel}
          </span>
          <span>
            <b>2</b> aurora: 4 spots · blur 42px · sat 115% · drift 18s
          </span>
          <span>
            <b>3</b> kinetic: chars · stagger 40ms · rise 600ms · wght 400
          </span>
          <span>
            <b>4</b> scrim: scroll edge + dim · text outside filter
          </span>
          {reduced && (
            <span>
              <b>!</b> reduced-motion: static / no drift / no rise
            </span>
          )}
        </p>
      </div>
      <style>{css}</style>
    </div>
  );
}
