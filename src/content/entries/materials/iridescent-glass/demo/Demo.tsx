import { useEffect, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { withBase } from "@/lib/urls";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type Backdrop = "alps" | "nebula" | "gradient";

const BACKDROPS: { id: Backdrop; zh: string; en: string }[] = [
  { id: "nebula", zh: "星空", en: "Nebula photo" },
  { id: "alps", zh: "雪山", en: "Alps photo" },
  { id: "gradient", zh: "渐变", en: "Gradient" },
];

const css = `
/* @property 注册角度:未注册的自定义属性不可插值——旋转的前提(Baseline 2024-07,调研 17 §5.3) */
@property --ig-spin {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
.ig-scene { position: absolute; inset: 0; overflow: hidden; }
.ig-bg, .ig-bg img, .ig-gradient { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.ig-gradient {
  background:
    radial-gradient(60% 80% at 18% 22%, oklch(0.5 0.16 300 / 0.85), transparent 70%),
    radial-gradient(50% 70% at 82% 18%, oklch(0.55 0.14 220 / 0.8), transparent 68%),
    radial-gradient(70% 90% at 70% 85%, oklch(0.45 0.15 165 / 0.85), transparent 72%),
    oklch(0.18 0.05 265);
}
/* 极光玻璃卡:本体 = §5.3 halo(blur 12/sat 1.4 低填充)+ §1.3 渗光箱影 */
.ig-card {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(320px, calc(100% - 48px));
  padding: 22px 24px;
  border-radius: 20px;
  background: rgb(255 255 255 / 0.08);
  -webkit-backdrop-filter: blur(12px) saturate(1.4);
  backdrop-filter: blur(12px) saturate(1.4);
  box-shadow:
    inset 0 0 18px 2px color-mix(in srgb, hsl(var(--ig-hue) 90% 78%) calc(var(--ig-bleed)), transparent),
    0 12px 40px rgb(0 0 0 / 0.25);
  color: #f5f7fa;
  animation: ig-in 0.45s ease-out both;
}
/* 虹彩双实例:锐利层做线(::before)、模糊孪生层做光(::after)——§5.3 同源配方 */
.ig-card::before,
.ig-card::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: conic-gradient(
    from calc(90deg + var(--ig-spin)),
    hsl(var(--ig-hue) 90% 62%),
    hsl(calc(var(--ig-hue) + 90) 85% 62%),
    hsl(calc(var(--ig-hue) + 200) 85% 62%),
    hsl(var(--ig-hue) 90% 62%)
  );
  padding: 1.5px;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: ig-spin var(--ig-period) linear infinite;
}
.ig-card::before { filter: drop-shadow(0 0 6px hsl(var(--ig-hue) 90% 70% / 0.45)); z-index: 1; }
.ig-card::after {
  inset: -3px;
  padding: 3.5px;
  filter: blur(10px);
  opacity: 0.55;
  z-index: -1;
}
/* drift=0:摘除动画,静止在 90deg 相位(与 reduce 同相,避免 0 周期抖动) */
.ig-scene[data-live="off"] .ig-card::before,
.ig-scene[data-live="off"] .ig-card::after { animation: none; --ig-spin: 90deg; }
.ig-card > * { position: relative; }
.ig-card .ig-title { margin: 0 0 8px; font-size: 17px; font-weight: 650; line-height: 1.3; }
.ig-card p.ig-body { margin: 0 0 14px; font-size: 12px; line-height: 1.6; opacity: 0.9; }
.ig-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.ig-btn {
  border: 1px solid rgb(255 255 255 / 0.4);
  border-radius: 10px;
  padding: 6px 16px;
  font-size: 12px;
  cursor: pointer;
  color: #fff;
  background: rgb(15 23 42 / 0.35);
}
.ig-btn-primary { background: rgba(30, 90, 220, 0.85); border-color: transparent; }
.ig-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.35);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
.ig-toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.75);
  background: transparent;
}
.ig-toolbar button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.25); color: #fff; }
.ig-note {
  position: absolute;
  left: 16px;
  bottom: 8px;
  margin: 0;
  max-width: 62%;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.62);
}
@media (max-width: 480px) {
  .ig-note { display: none; }
  .ig-toolbar { top: auto; bottom: 12px; left: 12px; right: auto; }
}
@keyframes ig-spin { to { --ig-spin: 360deg; } }
@keyframes ig-in {
  from { opacity: 0; translate: -50% calc(-50% + 8px); }
  to { opacity: 1; translate: -50% -50%; }
}
/* reduce:静止 90deg 保留静态结构色(§5.3 reduce 分支原样沿用) */
@media (prefers-reduced-motion: reduce) {
  .ig-card { animation: none; }
  .ig-card::before, .ig-card::after { animation: none; --ig-spin: 90deg; }
}
`;

/**
 * 极光玻璃演示:同一 conic 渐变的双实例(锐环 + 模糊光)+ §1.3 内渗光。
 * drift/hue/bleed 全部为 CSS 变量型参数(经 DemoStage 注入 --ig-*);demo 另订阅
 * drift 以在 0 时摘除旋转动画(0 周期会抖动,静止相 90deg 与 reduce 分支同相)。
 * 配方为工程推演 [R](调研 17 §12.2 如实标注未见权威综述核验),构件取已核验的
 * §5.3 halo 配方与 §1.3 soft-glow 渗光层;reduce 时静止 90deg 保留静态结构色。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [backdrop, setBackdrop] = useState<Backdrop>("nebula");
  const [live, setLive] = useState(() => (store.get("drift") as number) > 0);

  useEffect(
    () =>
      store.subscribe(() => {
        setLive((store.get("drift") as number) > 0);
      }),
    [store],
  );

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ig-scene" data-live={live ? "on" : "off"}>
        <div className="ig-bg" aria-hidden="true">
          {backdrop === "gradient" ? (
            <div className="ig-gradient" />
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
        <div className="ig-card">
          <p className="ig-title">{t("极光玻璃 Iridescent", "Iridescent")}</p>
          <p className="ig-body">
            {t("色相沿薄膜环缓慢流转,像油膜上的结构色 / Hue drifts along the film ring — structural color like an oil slick.", "Hue drifts slowly along the film ring — structural color like an oil slick.")}
          </p>
          <div className="ig-actions">
            <button type="button" className="ig-btn ig-btn-primary">{t("主操作 Action", "Action")}</button>
            <button type="button" className="ig-btn">{t("取消 Cancel", "Cancel")}</button>
          </div>
        </div>
        <div className="ig-toolbar" role="group" aria-label={t("背景切换 Backdrop switcher", "Backdrop switcher")}>
          {BACKDROPS.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={backdrop === b.id}
              title={b.en}
              onClick={() => setBackdrop(b.id)}
            >
              {t(b.zh, b.en)}
            </button>
          ))}
        </div>
        <p className="ig-note">
          {t(
            "drift 调到 0 = 停止漂移(静止 90deg);bleed 超过 40% 会洗白面板。配方为工程推演 [R],未见权威综述核验(§12.2)。 / drift = 0 stops the drift (frozen at 90deg); bleed past 40% washes the panel out. The recipe is engineering extrapolation [R] — no authoritative review verified (§12.2).",
            "drift = 0 stops the drift (frozen at 90deg); bleed past 40% washes the panel out. The recipe is engineering extrapolation [R] — no authoritative review verified (§12.2).",
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
