import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

const css = `
.cs-scene {
  position: absolute;
  inset: 0;
  display: flex;
  gap: 14px;
  padding: 48px 16px 16px; /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
  /* Tailwind 默认间距基准:scroll-fade 的带尺寸/收程均以 var(--spacing) 表达(源码口径) */
  --spacing: 0.25rem;
}
.cs-scroll {
  flex: 1;
  min-width: 0;
  overflow: auto;
  scrollbar-gutter: var(--sb-gutter, auto);
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 4%, transparent);
  padding: 6px 0;
  animation: cs-in 0.4s ease-out both;
}
.cs-scroll:focus-visible { outline: 2px solid oklch(0.62 0.15 250); outline-offset: 2px; }
/* standard 档:标准属性(css-scrollbars)。scrollbar-width ≠ auto 时 webkit 伪元素被浏览器忽略(互操作事实) */
.cs-scene[data-engine="standard"] .cs-scroll {
  scrollbar-width: var(--sb-width, thin);
  scrollbar-color: var(--sb-thumb, #6a5cff) var(--sb-track, transparent);
}
/* webkit 档:不写标准属性(computed 保持 auto),激活 ::-webkit-scrollbar 家族 */
.cs-scene[data-engine="webkit"] .cs-scroll::-webkit-scrollbar { width: 12px; height: 12px; }
.cs-scene[data-engine="webkit"] .cs-scroll::-webkit-scrollbar-thumb {
  background: var(--sb-thumb, #6a5cff);
  border-radius: 6px;
  border: 2px solid transparent;
  background-clip: content-box;
}
.cs-scene[data-engine="webkit"] .cs-scroll::-webkit-scrollbar-track { background: var(--sb-track, transparent); }
.cs-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 7px 14px;
  font-size: 13px;
  line-height: 1.5;
}
.cs-row b { font-variant-numeric: tabular-nums; color: light-dark(var(--text-dim), var(--text-faint)); font-weight: 500; min-width: 2.2em; }
.cs-row span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cs-side { flex: none; width: 240px; display: flex; flex-direction: column; gap: 10px; }
.cs-readout {
  font-size: 12px;
  line-height: 1.7;
  font-variant-numeric: tabular-nums;
  background: color-mix(in srgb, currentColor 6%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 8px;
  padding: 8px 10px;
}
.cs-readout strong { font-weight: 650; color: light-dark(var(--accent-strong), var(--accent)); }
.cs-warning {
  font-size: 12px;
  line-height: 1.6;
  border: 1px solid oklch(0.7 0.15 60 / 0.5);
  background: color-mix(in srgb, oklch(0.7 0.15 60) 14%, transparent);
  border-radius: 8px;
  padding: 8px 10px;
}
/* —— 滚动边缘渐隐(shadcn scroll-fade 复刻,fade=on 档;机制对齐源码)—— */
/* 注册 length-percentage 型变量,1ms 关键帧动画经 scroll(self y) 时间线改写它们(@property 必需) */
@property --sf-top { syntax: "<length-percentage>"; inherits: false; initial-value: 0px; }
@property --sf-bottom { syntax: "<length-percentage>"; inherits: false; initial-value: 0px; }
.cs-scroll[data-fade="on"] {
  --sf-band: var(--scroll-fade-size, min(12%, calc(var(--spacing) * 10)));
  --sf-reveal: var(--scroll-fade-reveal, calc(var(--spacing) * 24));
  mask-image: linear-gradient(
    to bottom,
    transparent 0,
    #000 var(--sf-top, 0px),
    #000 calc(100% - var(--sf-bottom, 0px)),
    transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent 0,
    #000 var(--sf-top, 0px),
    #000 calc(100% - var(--sf-bottom, 0px)),
    transparent 100%
  );
  mask-repeat: no-repeat;
  /* scroll(self y) 只在纵向实际可滚动时激活——不溢出则两侧变量保持初值 0px,不渐隐 */
  animation: sf-top 1ms ease-in-out both, sf-bottom 1ms ease-in-out both;
  animation-timeline: scroll(self y), scroll(self y);
  animation-range: 0 var(--sf-reveal), calc(100% - var(--sf-reveal)) 100%;
}
@keyframes sf-top {
  from { --sf-top: 0px; }        /* scrollTop = 0:上缘不渐隐 */
  to { --sf-top: var(--sf-band); }
}
@keyframes sf-bottom {
  from { --sf-bottom: var(--sf-band); }
  to { --sf-bottom: 0px; }       /* scrollTop = max:下缘渐隐收到 0 */
}
/* 源码即此回退:不支持 scroll 时间线时把两个变量直接钉在渐隐带(上下渐隐常显) */
@supports not (animation-timeline: scroll()) {
  .cs-scroll[data-fade="on"] {
    animation: none;
    --sf-top: var(--sf-band);
    --sf-bottom: var(--sf-band);
  }
}
.cs-fadebar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.cs-fbtn {
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 11px;
  cursor: pointer;
  background: transparent;
  color: inherit;
}
.cs-fbtn:hover { border-color: oklch(0.62 0.15 250); color: oklch(0.62 0.15 250); }
.cs-fbtn:focus-visible { outline: 2px solid oklch(0.62 0.15 250); outline-offset: 1px; }
.cs-hint { font-size: 11px; color: var(--text-dim); margin: 0; line-height: 1.6; }
@keyframes cs-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
@media (max-width: 640px) {
  .cs-scene { flex-direction: column; }
  .cs-side { width: auto; }
}
@media (prefers-reduced-motion: reduce) {
  /* 只取消入场动画;渐隐变量由 scroll 时间线驱动(跟随用户滚动,非自主动效),保留 */
  .cs-scroll:not([data-fade="on"]) { animation: none; }
}
/* V27 窄屏档:场景改文档流随内容长高(单栏档舞台只有 320 高,读数列的说明段伸出舞台下沿 34px);铭牌已隐藏、顶边不再留
   48px 安全区;滚动区定高 300px,读数列折到下方占满行宽 */
@media (max-width: 900px) {
  .cs-scene { position: static; width: 100%; flex-direction: column; padding: 12px 16px 16px; }
  .cs-scroll { flex: none; height: 300px; }
  .cs-side { width: auto; }
}
`;

const ROWS = Array.from({ length: 36 }, (_, i) => {
  const n = i + 1;
  const verbs = ["对齐基线核对", "滚动锚定生效", "容器查询断点触发", "间距 token 校验", "字阶步进落位", "吸顶阈值检测"];
  return { n, text: `${verbs[i % verbs.length]} · 条目 ${String(n).padStart(2, "0")} 的长内容行,拖动滚动条观察滑块与轨道配色` };
});

/**
 * 自定义滚动条演示:standard 档写 scrollbar-width/color(互操作事实让 webkit 伪元素自动失效),
 * webkit 档不写标准属性以激活 ::-webkit-scrollbar 家族;none 档亮出 MDN 可及性警告;
 * scrollbar-gutter 预留槽位;支持现状经 CSS.supports 实测如实报告。
 *
 * fade = on(滚动边缘渐隐, enhancements 批;shadcn scroll-fade 复刻):mask-image 渐隐带 +
 * animation-timeline: scroll(self y) 驱动两条 1ms 关键帧改写 --sf-top/--sf-bottom;
 * 断言 scrollTop=0/max/中段三态的渐隐量(getComputedStyle 读回注册变量);
 * @supports not (animation-timeline: scroll()) 回退常显渐隐并在读数标明。
 */
interface FadeAssert {
  state: string;
  scrollTop: number;
  top: number;
  bottom: number;
  expectTop: number;
  expectBottom: number;
  fallback: boolean;
  ok: boolean;
}

/**
 * 解析注册变量(--sf-top/--sf-bottom)的计算值:三种形态——
 * "0px"/"40px"(关键帧端点)、"min(12%, 40px)"(带尺寸端点)、
 * "calc(18px + 6%)"(滚动中段的插值)。% 相对 mask 渐变盒(近似 clientHeight)。
 */
function resolveSFLength(raw: string, box: number): number {
  const s = raw.trim().toLowerCase();
  if (s.endsWith("px")) return parseFloat(s);
  if (/^-?[\d.]+$/.test(s)) return parseFloat(s);
  if (s.startsWith("min(")) {
    const inner = s.slice(4, -1);
    const arms = inner.split(",").map((arm) => resolveSFLength(arm, box));
    return Math.min(...arms);
  }
  if (s.startsWith("max(")) {
    const inner = s.slice(4, -1);
    const arms = inner.split(",").map((arm) => resolveSFLength(arm, box));
    return Math.max(...arms);
  }
  if (s.startsWith("calc(")) {
    const inner = s.slice(5, -1);
    return inner
      .split("+")
      .map((term) => resolveSFLength(term.trim(), box))
      .reduce((acc, v) => acc + v, 0);
  }
  const pct = s.match(/^(-?[\d.]+)%$/);
  if (pct) return (parseFloat(pct[1]) / 100) * box;
  return NaN;
}

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const [engine, setEngine] = useState(() => store.get("engine") as string);
  const [width, setWidth] = useState(() => store.get("width") as string);
  const [thumb, setThumb] = useState(() => store.get("thumb") as string);
  const [track, setTrack] = useState(() => store.get("track") as string);
  const [gutter, setGutter] = useState(() => store.get("gutter") as string);
  const [fade, setFade] = useState(() => store.get("fade") as string);
  const [supports, setSupports] = useState({ width: false, color: false, gutter: false });
  const [fadeSupports, setFadeSupports] = useState({ timeline: false, mask: false });
  const [liveFade, setLiveFade] = useState<{ top: string; bottom: string }>({ top: "0px", bottom: "0px" });
  const [fadeAssert, setFadeAssert] = useState<FadeAssert | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(
    () =>
      store.subscribe(() => {
        setEngine(store.get("engine") as string);
        setWidth(store.get("width") as string);
        setThumb(store.get("thumb") as string);
        setTrack(store.get("track") as string);
        setGutter(store.get("gutter") as string);
        setFade(store.get("fade") as string);
        setFadeAssert(null);
      }),
    [store],
  );

  // 运行时支持检测:standard 档是否真的有效果,由本引擎自己回答
  useEffect(() => {
    setSupports({
      width: typeof CSS !== "undefined" && Boolean(CSS.supports?.("scrollbar-width", "thin")),
      color: typeof CSS !== "undefined" && Boolean(CSS.supports?.("scrollbar-color", "red blue")),
      gutter: typeof CSS !== "undefined" && Boolean(CSS.supports?.("scrollbar-gutter", "stable")),
    });
    setFadeSupports({
      timeline: typeof CSS !== "undefined" && Boolean(CSS.supports?.("animation-timeline: scroll()")),
      mask: typeof CSS !== "undefined" && Boolean(CSS.supports?.("mask-image", "linear-gradient(black, transparent)")),
    });
  }, []);

  // 渐隐量实时读数:scroll-driven 动画在滚动后一帧更新注册变量
  useEffect(() => {
    if (fade !== "on") return;
    const el = scrollRef.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      const s = getComputedStyle(el);
      setLiveFade({
        top: s.getPropertyValue("--sf-top").trim() || "0px",
        bottom: s.getPropertyValue("--sf-bottom").trim() || "0px",
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(read);
    };
    read();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [fade, engine]);

  // 三态断言:把 scrollTop 置为 0 / 中段 / max,两帧后读回渐隐量与期望对账
  const assertFadeAt = (state: "top" | "mid" | "bottom") => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const target = state === "top" ? 0 : state === "bottom" ? max : Math.round(max / 2);
    el.scrollTop = target;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const s = getComputedStyle(el);
        // % 相对 mask 渐变盒(border-box ≈ clientHeight + 上下 1px 边框)
        const box = el.clientHeight + 2;
        const top = resolveSFLength(s.getPropertyValue("--sf-top") || "0px", box);
        const bottom = resolveSFLength(s.getPropertyValue("--sf-bottom") || "0px", box);
        // 期望值:渐隐带 = min(12% 盒高, calc(var(--spacing) * 10) = 2.5rem)
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const band = Math.min(box * 0.12, rem * 2.5);
        // @supports not 回退:常显——两侧恒等于渐隐带,与滚动位置无关
        const fallbackMode = !fadeSupports.timeline;
        const expectTop = fallbackMode ? band : state === "bottom" ? band : state === "top" ? 0 : band;
        const expectBottom = fallbackMode ? band : state === "top" ? band : state === "bottom" ? 0 : band;
        const ok =
          Number.isFinite(top) &&
          Number.isFinite(bottom) &&
          Math.abs(top - expectTop) <= 0.75 &&
          Math.abs(bottom - expectBottom) <= 0.75;
        setFadeAssert({ state, scrollTop: target, top, bottom, expectTop, expectBottom, fallback: fallbackMode, ok });
      });
    });
  };

  const metrics = (() => {
    const el = scrollRef.current;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    if (!el) return null;
    // 渐隐带 = min(12% clientHeight, calc(--spacing × 10) = 2.5rem);收程 = calc(--spacing × 24) = 6rem
    return { band: Math.min(el.clientHeight * 0.12, rem * 2.5), reveal: rem * 6 };
  })();
  const bandPx = metrics?.band ?? null;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="cs-scene" data-engine={engine}>
        <div
          ref={scrollRef}
          className="cs-scroll"
          role="region"
          aria-label="滚动演示列表 Scroll demo list"
          tabIndex={0}
          data-fade={fade}
        >
          {ROWS.map((r) => (
            <div className="cs-row" key={r.n}>
              <b>{String(r.n).padStart(2, "0")}</b>
              <span>{r.text}</span>
            </div>
          ))}
        </div>
        <div className="cs-side">
          {engine === "standard" ? (
            <>
              <div className="cs-readout">
                <div>engine = <strong>standard</strong>(scrollbar-width + scrollbar-color)</div>
                <div>scrollbar-width = <strong>{width}</strong></div>
                <div>scrollbar-color = <strong>{thumb}</strong> / <strong>{track}</strong>(滑块 / 轨道)</div>
                <div>scrollbar-gutter = <strong>{gutter}</strong></div>
                <div>本引擎支持检测:width <strong>{supports.width ? "✓" : "✗"}</strong> / color <strong>{supports.color ? "✓" : "✗"}</strong> / gutter <strong>{supports.gutter ? "✓" : "✗"}</strong></div>
              </div>
              {width === "none" && (
                <div className="cs-warning" role="alert">
                  MDN 警告:none 影响可及性/WCAG 2.1.1 键盘滚动——滚动条是「这里能滚」的操作暗示,慎用。
                </div>
              )}
              {!supports.color && (
                <div className="cs-warning" role="alert">
                  本引擎不支持标准配色属性(如 Safari &lt; 26.2,BCD),standard 档外观不会变化——切 webkit 档或升级引擎。
                </div>
              )}
            </>
          ) : (
            <div className="cs-readout">
              <div>engine = <strong>webkit</strong>(::-webkit-scrollbar 伪元素)</div>
              <div>滑块 <strong>{thumb}</strong> · 宽度固定 12px(演示基准值,未证实)</div>
              <div>互操作:本档不写 scrollbar-width,computed 保持 auto 才能激活伪元素</div>
              <div>Firefox 不实现 webkit 伪元素——本档在 Firefox 无效果;scrollbar-gutter 仍生效(<strong>{gutter}</strong>)</div>
            </div>
          )}
          <p className="cs-hint">
            两档声明同时写在样式表里,靠「scrollbar-width ≠ auto 时 webkit 全家被忽略」的互操作事实自然分流(调研 10§8.3);
            gutter=stable 时右侧即使内容不溢出也留槽。滚动区已设 tabindex=0,键盘方向键可滚动。
          </p>
          {fade === "on" && (
            <div className="cs-readout">
              <div>fade = <strong>on</strong>(shadcn scroll-fade:mask 渐隐带 + scroll(self y) 时间线)</div>
              <div>
                渐隐带 = min(12%, calc(var(--spacing) × 10)) = <strong>{bandPx === null ? "—" : `${bandPx.toFixed(1)}px`}</strong>
                ·收程 calc(var(--spacing) × 24) = <strong>{metrics === null ? "—" : `${metrics.reveal.toFixed(0)}px`}</strong>(96px @16px root)
              </div>
              <div>本引擎支持:animation-timeline <strong>{fadeSupports.timeline ? "✓" : "✗"}</strong> / mask-image <strong>{fadeSupports.mask ? "✓" : "✗"}</strong>
                {!fadeSupports.timeline && " → 回退:上下渐隐常显"}</div>
              <div>实时渐隐量:上缘 <strong>{liveFade.top}</strong> · 下缘 <strong>{liveFade.bottom}</strong>(随滚动呼吸)</div>
              <div className="cs-fadebar">
                <button type="button" className="cs-fbtn" onClick={() => assertFadeAt("top")}>
                  断言 scrollTop=0
                </button>
                <button type="button" className="cs-fbtn" onClick={() => assertFadeAt("mid")}>
                  断言中段
                </button>
                <button type="button" className="cs-fbtn" onClick={() => assertFadeAt("bottom")}>
                  断言 scrollTop=max
                </button>
              </div>
              {fadeAssert && (
                <div>
                  {fadeAssert.state === "top" ? "scrollTop=0" : fadeAssert.state === "mid" ? "中段" : "scrollTop=max"}
                  ({fadeAssert.scrollTop}px):上缘实测 <strong>{fadeAssert.top.toFixed(1)}px</strong>/期望 {fadeAssert.expectTop.toFixed(1)}px ·
                  下缘实测 <strong>{fadeAssert.bottom.toFixed(1)}px</strong>/期望 {fadeAssert.expectBottom.toFixed(1)}px{" "}
                  {fadeAssert.ok ? "✓" : "✗"}
                  {fadeAssert.fallback && "(回退模式:常显,不随滚动变化)"}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
