import { getEntryStore } from "@/lib/store";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const css = `
.brg-scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 26px;
  background:
    radial-gradient(80% 70% at 30% 15%, oklch(0.24 0.05 220 / 0.9), transparent 70%),
    oklch(0.15 0.03 240);
}
/* 呼吸状态点:只动 box-shadow 的 alpha/blur(配方 §8.3;铁律:禁 scale/translate) */
@keyframes brg-breathe {
  0%, 100% { box-shadow: 0 0 10px 0 color-mix(in srgb, var(--brg-color) 22%, transparent); }
  50%      { box-shadow: 0 0 26px 4px color-mix(in srgb, var(--brg-color) var(--brg-amp), transparent); }
}
.brg-dot {
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: var(--brg-color);
  animation: brg-breathe var(--brg-period) cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
/* 状态行:呼吸点 + 文字冗余(状态不得只靠光,WCAG 1.4.1) */
.brg-status {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  border-radius: 16px;
  background: rgb(255 255 255 / 0.05);
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.08);
  color: #e8eef7;
  font-size: 13px;
  font-weight: 600;
}
.brg-panel {
  width: min(300px, calc(100% - 48px));
  padding: 16px 20px;
  border-radius: 14px;
  background: rgb(255 255 255 / 0.04);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.18), 0 0 0 1px rgb(255 255 255 / 0.06);
  color: #c9d6e8;
  font-size: 12px;
  line-height: 1.6;
}
.brg-panel .brg-title { margin: 0 0 6px; font-size: 13px; font-weight: 650; color: #e8eef7; }
.brg-badge {
  display: inline-block;
  margin-left: 8px;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  color: #0c1a12;
  background: var(--brg-color);
  animation: brg-breathe var(--brg-period) cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
.brg-note {
  position: absolute;
  left: 16px;
  bottom: 8px;
  margin: 0;
  max-width: 62%;
  font-size: 11px;
  color: rgb(232 238 247 / 0.55);
}
@media (max-width: 480px) {
  .brg-note { display: none; }
}
/* reduce:取中间帧静态值(blur 18px / spread 2px / alpha 取 .22 与峰值的中点),保留静态光 */
@media (prefers-reduced-motion: reduce) {
  .brg-dot,
  .brg-badge {
    animation: none;
    box-shadow: 0 0 18px 2px color-mix(in srgb, var(--brg-color) calc((22% + var(--brg-amp)) / 2), transparent);
  }
}
`;

/**
 * 呼吸光晕演示:状态点与徽章的光斑往复。
 * period/amplitude/glowColor 全部为 CSS 变量型参数(经 DemoStage 注入 --brg-*)。
 * 铁律:只动 box-shadow 的 alpha/blur,禁 scale/translate(MDN 前庭触发源);
 * prefers-reduced-motion 时静止在中间帧静态值(保留静态光,不黑掉)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  void store;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="brg-scene">
        <div className="brg-status">
          <span className="brg-dot" aria-hidden="true" />
          <span>{t("在线 Online", "Online")}</span>
        </div>
        <div className="brg-panel">
          <p className="brg-title">
            {t("会话保持中 Session alive", "Session alive")}
            <span className="brg-badge">LIVE</span>
          </p>
          <p>
            {t("光斑以 3.2s 周期往复,只动 alpha/blur / The halo oscillates on a 3.2s cycle, alpha/blur only.", "The halo oscillates on a 3.2s cycle, alpha/blur only.")}
          </p>
        </div>
        <p className="brg-note">
          {t("period 调慢到 5s+ 是氛围光、2s 是状态灯;amplitude 封顶 60%。/ Slow period past 5s for mood halos, 2s for status lights; amplitude caps at 60%.", "Slow period past 5s+ for mood halos, 2s for status lights; amplitude caps at 60%.")}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
