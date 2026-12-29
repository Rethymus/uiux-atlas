import { useState, type CSSProperties } from "react";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { withBase } from "@/lib/urls";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type Backdrop = "gradient" | "nebula" | "alps";

const BACKDROPS: { id: Backdrop; zh: string; en: string }[] = [
  { id: "gradient", zh: "渐变", en: "Gradient" },
  { id: "nebula", zh: "星空", en: "Nebula photo" },
  { id: "alps", zh: "雪山", en: "Alps photo" },
];

const css = `
.mg-scene { position: absolute; inset: 0; overflow: hidden; }
.mg-bg, .mg-bg img, .mg-gradient { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.mg-gradient {
  background:
    radial-gradient(60% 80% at 18% 22%, oklch(0.72 0.19 300 / 0.9), transparent 70%),
    radial-gradient(50% 70% at 82% 18%, oklch(0.78 0.15 85 / 0.85), transparent 68%),
    radial-gradient(70% 90% at 70% 85%, oklch(0.62 0.2 165 / 0.9), transparent 72%),
    oklch(0.32 0.08 265);
}
/* 雾面玻璃:调研 17 §3.3 统一 frost-density 参数化——density 一根轴联动 blur/fill/saturate */
.mg-card {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(330px, calc(100% - 48px));
  padding: 22px 24px;
  border-radius: 24px;
  --mg-blur: calc(2px + 38px * var(--mg-d));    /* 2 → 40px */
  --mg-fill: calc(0.05 + 0.35 * var(--mg-d));   /* .05 → .40 */
  --mg-sat: calc(1.9 - 1.0 * var(--mg-d));      /* 1.9 → 0.9(雾要降饱和) */
  /* V26 可读性地板:fill 混合的第二站从 transparent 改为半透明白——
     卡面墨色写死深色(标本面不随主题),低 fill 档在深色照片上仍保住 4.5:1;
     fill 公式(.05+.35×d)本身不动。 */
  background: color-mix(in srgb, var(--mg-base) calc(var(--mg-fill) * 100%), rgb(255 255 255 / 0.62));
  -webkit-backdrop-filter: blur(var(--mg-blur)) saturate(var(--mg-sat)) contrast(var(--mg-ct));
  backdrop-filter: blur(var(--mg-blur)) saturate(var(--mg-sat)) contrast(var(--mg-ct));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.3),
    0 10px 32px rgb(15 23 42 / 0.18);
  color: #131b2e;
  animation: mg-in 0.45s ease-out both;
}
.mg-card .mg-title { margin: 0 0 8px; font-size: 17px; font-weight: 650; line-height: 1.3; }
.mg-card p { margin: 0 0 12px; font-size: 12px; line-height: 1.6; }
.mg-scale {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-bottom: 14px;
}
.mg-scale div {
  border-radius: 8px;
  padding: 6px 0;
  font-size: 11px;
  text-align: center;
  font-weight: 600;
  /* 同一密度轴的四个档位:d=0.1 / 0.4 / 0.8 / 1(配方公式同源) */
  background: color-mix(in srgb, var(--mg-base) calc((0.05 + 0.35 * var(--mg-d)) * 100%), transparent);
  -webkit-backdrop-filter: blur(calc(2px + 38px * var(--mg-d))) saturate(calc(1.9 - 1.0 * var(--mg-d)));
  backdrop-filter: blur(calc(2px + 38px * var(--mg-d))) saturate(calc(1.9 - 1.0 * var(--mg-d)));
  border: 1px solid rgb(0 0 0 / 0.06);
}
.mg-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: light-dark(rgb(12 16 24 / 0.86), rgb(12 16 24 / 0.72)); /* V26:浅色舞台上 72% 合成底偏亮(白字 4.27:1) */
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
.mg-toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.75);
  background: transparent;
}
.mg-toolbar button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.25); color: #fff; }
.mg-note {
  position: absolute;
  left: 16px;
  bottom: 8px;
  margin: 0;
  max-width: 62%;
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 8px;
  background: rgb(15 20 30 / 0.66);
  color: rgb(255 255 255 / 0.85);
}
@media (max-width: 480px) {
  .mg-note { display: none; }
  .mg-toolbar { top: auto; bottom: 12px; left: 12px; right: auto; }
}
@keyframes mg-in {
  from { opacity: 0; translate: -50% calc(-50% + 8px); }
  to { opacity: 1; translate: -50% -50%; }
}
@media (prefers-reduced-motion: reduce) {
  .mg-card { animation: none; }
}
`;

/**
 * 雾面玻璃演示:高雾度低对比面板,背景只剩色温没有信息。
 * density/contrast/base 全部为 CSS 变量型参数(经 DemoStage 注入 --mg-*)。
 * 卡内四枚小胶囊同源演示同一密度轴的联动(d=0.1/0.4/0.8/1 的档位观感,
 * 由参数面板的 density 实时驱动——四枚胶囊始终与卡片同雾度,展示「轴」而非孤立值)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [backdrop, setBackdrop] = useState<Backdrop>("gradient");
  void store;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="mg-scene">
        <div className="mg-bg" aria-hidden="true">
          {backdrop === "gradient" ? (
            <div className="mg-gradient" />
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
        <div className="mg-card">
          <p className="mg-title">{t("雾面玻璃 Mist Glass", "Mist Glass")}</p>
          <p>{t("只剩色温,没有信息 / Color temperature remains; information does not.", "Color temperature remains; information does not.")}</p>
          <div className="mg-scale" aria-hidden="true">
            <div style={{ "--mg-d": 0.1 } as CSSProperties}>d≈0.1</div>
            <div style={{ "--mg-d": 0.4 } as CSSProperties}>d≈0.4</div>
            <div style={{ "--mg-d": 0.8 } as CSSProperties}>d≈0.8</div>
            <div style={{ "--mg-d": 1 } as CSSProperties}>d=1</div>
          </div>
        </div>
        <div className="mg-toolbar" role="group" aria-label={t("背景切换 Backdrop switcher", "Backdrop switcher")}>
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
        <p className="mg-note">
          {t("拖动 density 看一根轴联动 blur/fill/saturate;对比衰减交由 contrast 参数。/ Drag density to see one axis couple blur, fill and saturate; contrast attenuation is the contrast param.", "Drag density to see one axis couple blur, fill and saturate; contrast attenuation is the contrast param.")}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
