import { useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import { withBase } from "@/lib/urls";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type Backdrop = "alps" | "nebula" | "gradient";

const BACKDROPS: { id: Backdrop; zh: string; en: string }[] = [
  { id: "alps", zh: "雪山(亮)", en: "Alps (bright)" },
  { id: "nebula", zh: "星空(暗)", en: "Nebula (dark)" },
  { id: "gradient", zh: "渐变", en: "Gradient" },
];

const css = `
.sm-scene { position: absolute; inset: 0; overflow: hidden; }
.sm-bg, .sm-bg img, .sm-gradient { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sm-gradient {
  background:
    radial-gradient(60% 80% at 18% 22%, oklch(0.72 0.19 300 / 0.9), transparent 70%),
    radial-gradient(50% 70% at 82% 18%, oklch(0.78 0.15 85 / 0.85), transparent 68%),
    radial-gradient(70% 90% at 70% 85%, oklch(0.62 0.2 165 / 0.9), transparent 72%),
    oklch(0.32 0.08 265);
}
/* 烟熏玻璃卡:密度轴公式(§3.3)的暗色应用 [R];填充=实色 tint + opacity 双层 */
.sm-card {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(320px, calc(100% - 48px));
  padding: 22px 24px;
  border-radius: 20px;
  background: transparent;
  -webkit-backdrop-filter:
    blur(calc(2px + 38px * var(--sm-density)))
    saturate(calc(1.9 - var(--sm-density)))
    contrast(calc(1 - 0.15 * var(--sm-density)));
  backdrop-filter:
    blur(calc(2px + 38px * var(--sm-density)))
    saturate(calc(1.9 - var(--sm-density)))
    contrast(calc(1 - 0.15 * var(--sm-density)));
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, rgb(255 255 255) calc(var(--sm-highlight)), transparent),
    0 12px 40px rgb(0 0 0 / 0.25);
  color: #f5f7fa;
  animation: sm-in 0.45s ease-out both;
}
/* 深色填充层:实色 tint,opacity = .05 + .35d(§3.3 fill 公式,基线能力不依赖 color-mix) */
.sm-card::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--sm-tint);
  opacity: calc(0.05 + 0.35 * var(--sm-density));
  pointer-events: none;
}
/* 顶部拉丝高光:顶缘亮线(§1.3 ①,alpha 参数化)+ 渐变受光 + 1px 细线纹理 [R] */
.sm-card::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background:
    repeating-linear-gradient(100deg, rgb(255 255 255 / 0.05) 0 1px, transparent 1px 4px),
    linear-gradient(180deg, color-mix(in srgb, rgb(255 255 255) calc(var(--sm-highlight)), transparent), transparent 48%);
}
/* 回退:§3.4 mist 思路,填充层提到 .96 不透明——烟熏本体深色,回退几乎无损 */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .sm-card::before { opacity: 0.96; }
}
.sm-card > * { position: relative; }
.sm-card .sm-title { margin: 0 0 8px; font-size: 17px; font-weight: 650; line-height: 1.3; }
.sm-card p.sm-body { margin: 0 0 14px; font-size: 12px; line-height: 1.6; opacity: 0.9; }
.sm-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.sm-btn {
  border: 1px solid rgb(255 255 255 / 0.4);
  border-radius: 10px;
  padding: 6px 16px;
  font-size: 12px;
  cursor: pointer;
  color: #fff;
  background: rgb(15 23 42 / 0.35);
}
.sm-btn-primary { background: rgba(30, 90, 220, 0.85); border-color: transparent; }
.sm-toolbar {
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
.sm-toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.75);
  background: transparent;
}
.sm-toolbar button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.25); color: #fff; }
.sm-note {
  position: absolute;
  left: 16px;
  bottom: 8px;
  margin: 0;
  max-width: 62%;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.62);
}
@media (max-width: 480px) {
  .sm-note { display: none; }
  .sm-toolbar { top: auto; bottom: 12px; left: 12px; right: auto; }
}
@keyframes sm-in {
  from { opacity: 0; translate: -50% calc(-50% + 8px); }
  to { opacity: 1; translate: -50% -50%; }
}
@media (prefers-reduced-motion: reduce) {
  .sm-card { animation: none; }
}
`;

/**
 * 烟熏玻璃演示:frost-density 轴(§3.3)公式的暗色端应用 [R](调研 17 §12.3)。
 * density/tint/highlight 全部为 CSS 变量型参数(经 DemoStage 注入 --sm-*),
 * 密度轴四条公式逐条落地为 calc();填充层为「实色 tint + opacity」双层结构,
 * 不依赖 color-mix;@supports 回退把填充层提到 .96(§3.4 思路)。
 * 切到「雪山(亮)」背景可现场对照:烟熏在亮背景上无需 clear-frost 的
 * 35% dimming 层(HIG §2.3【S】)——深基底长在材质里。无自主动画。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [backdrop, setBackdrop] = useState<Backdrop>("alps");
  void store;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="sm-scene">
        <div className="sm-bg" aria-hidden="true">
          {backdrop === "gradient" ? (
            <div className="sm-gradient" />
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
        <div className="sm-card">
          <p className="sm-title">{t("烟熏玻璃 Smoked Glass", "Smoked Glass")}</p>
          <p className="sm-body">
            {t(
              "背景只剩色温,不剩信息——文字对比天然稳固 / Only color temperature passes through — text contrast holds on its own.",
              "Only color temperature passes through — text contrast holds on its own.",
            )}
          </p>
          <div className="sm-actions">
            <button type="button" className="sm-btn sm-btn-primary">{t("主操作 Action", "Action")}</button>
            <button type="button" className="sm-btn">{t("取消 Cancel", "Cancel")}</button>
          </div>
        </div>
        <div className="sm-toolbar" role="group" aria-label={t("背景切换 Backdrop switcher", "Backdrop switcher")}>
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
        <p className="sm-note">
          {t(
            "density=0.8 即 §3.3 mist 档;亮背景上烟熏无需 35% dimming 层(clear-frost 的 HIG 规则)。 / density 0.8 equals §3.3's mist stop; over bright backdrops smoked needs no 35% dimming layer (clear-frost's HIG rule).",
            "Density 0.8 equals §3.3's mist stop; over bright backdrops smoked needs no 35% dimming layer (clear-frost's HIG rule).",
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
