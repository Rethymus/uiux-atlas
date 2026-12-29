import { useEffect, useState } from "react";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { withBase } from "@/lib/urls";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type Route = "faux" | "lens" | "off";
type Backdrop = "nebula" | "gradient";

/** 选项文案工厂:t 只在组件体内可用;en 字段保留原英文串供 title 提示(zh 页渲染不变) */
const makeRoutes = (t: DemoT): { id: Route; zh: string; en: string }[] => [
  { id: "faux", zh: t("假位移 B", "Faux (route B)"), en: "Faux (route B)" },
  { id: "lens", zh: t("真位移 A", "Lens (route A)"), en: "Lens (route A)" },
  { id: "off", zh: t("关闭", "Off"), en: "Off" },
];

const makeBackdrops = (t: DemoT): { id: Backdrop; zh: string; en: string }[] => [
  { id: "nebula", zh: t("星空", "Nebula photo"), en: "Nebula photo" },
  { id: "gradient", zh: t("渐变", "Gradient"), en: "Gradient" },
];

const css = `
.gt-scene { position: absolute; inset: 0; overflow: hidden; }
.gt-bg, .gt-bg img, .gt-gradient { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.gt-gradient {
  background:
    radial-gradient(60% 80% at 18% 22%, oklch(0.5 0.16 300 / 0.85), transparent 70%),
    radial-gradient(50% 70% at 82% 18%, oklch(0.55 0.14 200 / 0.8), transparent 68%),
    radial-gradient(70% 90% at 70% 85%, oklch(0.4 0.15 165 / 0.85), transparent 72%),
    oklch(0.18 0.05 265);
}
.gt-center {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  text-align: center;
  width: max-content;
  max-width: calc(100% - 40px);
  animation: gt-in 0.45s ease-out both;
}
/* 折射文字主体:真实 DOM 文本;副本与滤镜均为装饰层 */
.gt-word {
  position: relative;
  margin: 0;
  font-size: clamp(40px, 11vw, 88px);
  line-height: 1.1;
  font-weight: 750;
  letter-spacing: 0.02em;
  color: #f5f7fa;
  text-shadow: 0 10px 32px rgb(0 0 0 / 0.45);
}
/* 路线 B 假位移:双层字形副本,色相错开 + screen 混合(纯装饰,不拦截指针) */
.gt-word::before,
.gt-word::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  mix-blend-mode: screen;
  opacity: 0;
  pointer-events: none;
}
.gt-word::before {
  transform: translateX(var(--gt-shift));
  filter: hue-rotate(calc(var(--gt-hue) * -1)) saturate(3);
}
.gt-word::after {
  transform: translateX(calc(var(--gt-shift) * -1));
  filter: hue-rotate(var(--gt-hue)) saturate(3);
}
/* 离散开关:切换路线不做过渡动画(两种路线成像机理不同,中间态无意义) */
.gt-scene[data-route="faux"] .gt-word::before,
.gt-scene[data-route="faux"] .gt-word::after { opacity: 0.5; }
/* 路线 A 真位移:元素级 SVG 滤镜(逐浏览器矩阵调研未核验,失效即静默降级) */
.gt-scene[data-route="lens"] .gt-word { filter: url(#gt-lens); }
.gt-caption { margin: 14px 0 0; font-size: 12px; color: rgb(245 247 250 / 0.72); }
.gt-toolbar, .gt-toolbar2 {
  position: absolute;
  right: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.35);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
.gt-toolbar { top: 12px; }
.gt-toolbar2 { top: 56px; }
.gt-toolbar button, .gt-toolbar2 button {
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.75);
  background: transparent;
}
.gt-toolbar button[aria-pressed="true"], .gt-toolbar2 button[aria-pressed="true"] {
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
}
.gt-note {
  position: absolute;
  left: 16px;
  bottom: 8px;
  margin: 0;
  max-width: 62%;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.62);
}
@media (max-width: 480px) {
  .gt-note { display: none; }
  .gt-toolbar, .gt-toolbar2 { top: auto; bottom: auto; }
  .gt-toolbar { bottom: 56px; left: 12px; right: auto; }
  .gt-toolbar2 { bottom: 12px; left: 12px; right: auto; }
}
@keyframes gt-in {
  from { opacity: 0; translate: -50% calc(-50% + 6px); }
  to { opacity: 1; translate: -50% -50%; }
}
@media (prefers-reduced-motion: reduce) {
  .gt-center { animation: none; }
}
`;

/**
 * 折射文字演示:大字形上的透镜变形与边缘色散。
 * dispersion/hueAngle 为 CSS 变量型参数(经 DemoStage 注入 --gt-shift/--gt-hue);
 * lensScale 为 JS 型参数(feDisplacementMap 的 scale 是滤镜 primitive 属性,
 * 不接受 CSS 变量)——订阅 store 后经 React 属性改写 SVG。
 * 默认路线 B(假位移,全浏览器);路线 A(元素级 filter:url())逐浏览器矩阵
 * 调研未核验,仅作增强开关,失效即静默降级为清晰文字(调研 17 §6.4/§12.5)。
 * 无自主动画,prefers-reduced-motion 仅取消入场。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const routes = makeRoutes(t);
  const backdrops = makeBackdrops(t);
  const [route, setRoute] = useState<Route>("faux");
  const [backdrop, setBackdrop] = useState<Backdrop>("nebula");
  const [lensScale, setLensScale] = useState(() => store.get("lensScale") as number);

  useEffect(
    () =>
      store.subscribe(() => {
        setLensScale(store.get("lensScale") as number);
      }),
    [store],
  );

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="gt-scene" data-route={route}>
        {/* 路线 A 滤镜定义:配方构件取调研 17 §6.3(turbulence 0.008/octaves 1/seed 7) */}
        <svg width="0" height="0" aria-hidden="true" focusable="false">
          <filter id="gt-lens" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves={1} seed={7} result="map" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={lensScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
        <div className="gt-bg" aria-hidden="true">
          {backdrop === "gradient" ? (
            <div className="gt-gradient" />
          ) : (
            <img
              src={withBase(`photos/glass-${backdrop}.jpg`)}
              alt=""
              aria-hidden="true"
              width={1600}
              height={1067}
              loading="lazy"
              decoding="async"
            />
          )}
        </div>
        <div className="gt-center">
          {/* data-text 供路线 B 副本 content: attr() 取字;本体始终是真实 DOM 文本 */}
          <p className="gt-word" data-text={t("折射 GLASS", "GLASS")}>
            {t("折射 GLASS", "GLASS")}
          </p>
          <p className="gt-caption">
            {t(
              "字形边缘的透镜变形与红蓝错位 / Lens warp and red-blue misalignment at the glyph edge.",
              "Lens warp and red-blue misalignment at the glyph edge.",
            )}
          </p>
        </div>
        <div className="gt-toolbar" role="group" aria-label={t("路线切换 Route switcher", "Route switcher")}>
          {routes.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={route === r.id}
              title={r.en}
              onClick={() => setRoute(r.id)}
            >
              {r.zh}
            </button>
          ))}
        </div>
        <div className="gt-toolbar2" role="group" aria-label={t("背景切换 Backdrop switcher", "Backdrop switcher")}>
          {backdrops.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={backdrop === b.id}
              title={b.en}
              onClick={() => setBackdrop(b.id)}
            >
              {b.zh}
            </button>
          ))}
        </div>
        <p className="gt-note">
          {t(
            "路线 A 元素级 filter:url() 的逐浏览器矩阵调研未核验,失效即静默降级;文字级先例未核验(§12.5)。 / Route A's element-level filter:url() matrix is unverified in the research — silent downgrade on failure; no verified text-level precedent (§12.5).",
            "Route A's element-level filter:url() matrix is unverified in the research — silent downgrade on failure; no verified text-level precedent (§12.5).",
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
