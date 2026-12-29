import { useEffect, useState } from "react";
import { getEntryStore } from "@/lib/store";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const MODES = [
  "normal",
  "multiply",
  "screen",
  "overlay",
  "darken",
  "lighten",
  "color-dodge",
  "color-burn",
  "hard-light",
  "soft-light",
  "difference",
  "exclusion",
  "hue",
  "saturation",
  "color",
  "luminosity",
] as const;

const css = `
.demo-stage {
  --blend-mode: normal;
  --blend-opacity: 100%;
}
.bl-stage {
  position: absolute;
  inset: 0;
  isolation: isolate;
  overflow: hidden;
  background: oklch(0.96 0.01 260);
}
.bl-a {
  position: absolute;
  inset: 12px;
  border-radius: 12px;
  background:
    radial-gradient(60% 80% at 22% 24%, oklch(0.66 0.2 330 / 0.9), transparent 70%),
    radial-gradient(55% 70% at 80% 22%, oklch(0.72 0.16 85 / 0.85), transparent 68%),
    linear-gradient(140deg, oklch(0.4 0.12 250), oklch(0.34 0.1 190));
}
.bl-b {
  position: absolute;
  inset: 40px 40px 88px;
  border-radius: 12px;
  background: linear-gradient(120deg,
    oklch(0.96 0.03 260), oklch(0.93 0.05 320) 60%, oklch(0.9 0.04 200));
  mix-blend-mode: var(--blend-mode);
  opacity: var(--blend-opacity);
  transition: opacity 0.2s ease;
}
.bl-label {
  position: absolute;
  left: 20px;
  top: 52px; /* V26:让开左上铭牌 */
  z-index: 2;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
}
.bl-modes {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 8px;
  z-index: 2;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 3px;
  padding: 6px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.5);
}
.bl-modes button {
  border: 0;
  border-radius: 6px;
  padding: 4px 4px;
  font-size: 10.5px;
  cursor: pointer;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  white-space: nowrap;
}
.bl-modes button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.28); color: #fff; }
@media (prefers-reduced-motion: reduce) {
  .bl-b { transition: none; }
}
`;

/**
 * 混合模式演示:底层彩色渐变 + 上层近白渐变,isolation: isolate 限定混合范围。
 * mode / opacity 均为 CSS 变量型参数(经 DemoStage 注入,store.set 即时生效);
 * 内置 Compositing 1 全部 16 枚模式快捷切换,与参数面板共用同一 store。
 * 无位移动画,仅 opacity 过渡;reduced-motion 时去除过渡。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [mode, setMode] = useState(() => store.get("mode") as string);

  useEffect(
    () =>
      store.subscribe(() => {
        setMode(store.get("mode") as string);
      }),
    [store],
  );

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="bl-stage">
        <div className="bl-a" aria-hidden="true" />
        <div className="bl-b" aria-hidden="true" />
        <span className="bl-label">mix-blend-mode: {mode}</span>
        <div className="bl-modes" role="group" aria-label={t("混合模式切换 Blend mode switcher", "Blend mode switcher")}>
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => store.set("mode", m)}
            >
              {m}
            </button>
          ))}
        </div>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
