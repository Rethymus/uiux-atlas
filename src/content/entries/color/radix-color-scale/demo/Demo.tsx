import { useEffect, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

/**
 * 12 步亮色阶 hex 逐值取自官方发行包 @radix-ui/colors@3.0.0(本次会话从 npm 包
 * gray/blue/green/amber/red/violet/cyan/pink.css 读取);步位语义来自 Radix 官方
 * 文档《Understanding the scale》(调研 06§二8)。
 */
const SCALES: Record<string, string[]> = {
  gray: ["#fcfcfc", "#f9f9f9", "#f0f0f0", "#e8e8e8", "#e0e0e0", "#d9d9d9", "#cecece", "#bbbbbb", "#8d8d8d", "#838383", "#646464", "#202020"],
  blue: ["#fbfdff", "#f4faff", "#e6f4fe", "#d5efff", "#c2e5ff", "#acd8fc", "#8ec8f6", "#5eb1ef", "#0090ff", "#0588f0", "#0d74ce", "#113264"],
  green: ["#fbfefc", "#f4fbf6", "#e6f6eb", "#d6f1df", "#c4e8d1", "#adddc0", "#8eceaa", "#5bb98b", "#30a46c", "#2b9a66", "#218358", "#193b2d"],
  amber: ["#fefdfb", "#fefbe9", "#fff7c2", "#ffee9c", "#fbe577", "#f3d673", "#e9c162", "#e2a336", "#ffc53d", "#ffba18", "#ab6400", "#4f3422"],
  red: ["#fffcfc", "#fff7f7", "#feebec", "#ffdbdc", "#ffcdce", "#fdbdbe", "#f4a9aa", "#eb8e90", "#e5484d", "#dc3e42", "#ce2c31", "#641723"],
  violet: ["#fdfcfe", "#faf8ff", "#f4f0fe", "#ebe4ff", "#e1d9ff", "#d4cafe", "#c2b5f5", "#aa99ec", "#6e56cf", "#654dc4", "#6550b9", "#2f265f"],
  cyan: ["#fafdfe", "#f2fafb", "#def7f9", "#caf1f6", "#b5e9f0", "#9ddde7", "#7dcedc", "#3db9cf", "#00a2c7", "#0797b9", "#107d98", "#0d3c48"],
  pink: ["#fffcfe", "#fef7fb", "#fee9f5", "#fbdcef", "#f6cee7", "#efbfdd", "#e7acd0", "#dd93c2", "#d6409f", "#cf3897", "#c2298a", "#651249"],
};

/** 步位语义(Radix 官方《Understanding the scale》,调研 06§二8) */
const STEP_LABELS: { zh: string; en: string }[] = [
  { zh: "app 背景", en: "app background" },
  { zh: "次级/微妙背景", en: "subtle background" },
  { zh: "组件表面", en: "component surface" },
  { zh: "hover 背景", en: "hover background" },
  { zh: "pressed/selected 背景", en: "pressed/selected background" },
  { zh: "非交互微妙边框", en: "subtle non-interactive border" },
  { zh: "交互边框/焦点环", en: "interactive border & focus ring" },
  { zh: "hover 边框/强边框", en: "hover border / strong border" },
  { zh: "solid(CTA 实色)", en: "solid (CTA)" },
  { zh: "solid hover", en: "solid hover" },
  { zh: "低对比文本 · Lc 60", en: "low-contrast text · Lc 60" },
  { zh: "高对比文本 · Lc 90", en: "high-contrast text · Lc 90" },
];

/** 官方例外:这 5 个色阶的 9 步配深色文字(其余多数配白字) */
const DARK_TEXT_HUES = new Set(["sky", "mint", "lime", "yellow", "amber"]);

/** 墨色按实际 sRGB 相对亮度取对比度更大的一侧(V25:原先按 tone / 亮度阈值一刀切,tone 50–70 落在两侧都不达 AA 的区间) */
const INK_DARK = "#0b0e13";
const INK_LIGHT = "#ffffff";
const relLumHex = (hex: string): number => {
  const n = parseInt(hex.slice(1), 16);
  const lin = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const inkFor = (hex: string): string => {
  const y = relLumHex(hex);
  return 1.05 / (y + 0.05) >= (y + 0.05) / (relLumHex(INK_DARK) + 0.05) ? INK_LIGHT : INK_DARK;
};

const css = `
.rx-stage { position: absolute; inset: 0; display: flex; gap: 14px; padding: 48px 16px 16px; align-items: stretch; } /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
.rx-ladder { flex: 1.2; min-width: 0; display: flex; flex-direction: column; gap: 4px; overflow: hidden; }
.rx-row {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 8px;
  padding: 0 10px;
  transition: background-color 0.18s ease;
}
.rx-row > .rx-num {
  width: 26px; flex: none;
  font-size: 11px; font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.rx-row > .rx-hex {
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 11px; flex: none;
}
.rx-row > .rx-label { font-size: 11px; margin-left: auto; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } /* 不降透明度,墨色已按亮度选过 (V25) */
.rx-row[data-dark="true"] { color: #fff; } /* 不降透明度(V25) */
.rx-row[data-light="true"] { color: #0b0e13; }
.rx-row[data-selected="true"] { outline: 2px solid var(--text); outline-offset: 1px; }
.rx-side { flex: 1; min-width: 225px; display: flex; flex-direction: column; justify-content: center; gap: 10px; }
.rx-card {
  border-radius: 14px;
  padding: 18px 18px 16px;
  border: 1px solid transparent;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}
.rx-card h4 { margin: 0 0 6px; font-size: 15px; font-weight: 650; transition: color 0.18s ease; }
.rx-card p { margin: 0 0 14px; font-size: 12px; line-height: 1.55; transition: color 0.18s ease; }
.rx-btn {
  border: 0; border-radius: 8px;
  padding: 8px 16px;
  font-size: 12.5px; font-weight: 600;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease;
}
.rx-btn:hover { filter: brightness(0.96); }
.rx-note { font-size: 11px; line-height: 1.6; color: var(--text-faint); }
@media (max-width: 640px) {
  /* V27 窄屏档:色阶与迷你卡由左右改上下。此前 .rx-side 的 min-width: 225px 在 294px
     舞台上把 12 步色阶挤到 ~22px 宽、rx-note 伸出下缘 37px;改文档流 + 纵向后
     色阶整宽呈现,场景随内容变高不再裁底 */
  .demo-stage { flex-direction: column; align-items: stretch; }
  .rx-stage { position: static; flex-direction: column; gap: 12px; padding: 12px; }
  .rx-ladder { flex: 0 0 auto; }
  .rx-row { flex: 0 0 auto; min-height: 22px; padding: 2px 8px; }
  .rx-side { flex: 1; min-width: 0; justify-content: flex-start; }
}
@media (prefers-reduced-motion: reduce) {
  .rx-row, .rx-card, .rx-card h4, .rx-card p, .rx-btn { transition: none; }
  .rx-btn:hover { filter: none; }
}
/* V27 补(成品目检):色阶行的用途标签(nowrap + 省略号)在 212px 宽的行里被截成「app 背景 / app back…」;手机档允许折行、靠右对齐 */
@media (max-width: 640px) {
  .rx-row > .rx-label { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.3; text-align: right; }
}
`;

/**
 * Radix 12 步语义色阶演示:左列 12 步(步号 + hex + 官方语义,高亮选中步),
 * 右侧迷你卡片严格按语义拼装(背景 2 / 边框 6 / 按钮 9 / 正文 11 / 标题 12);
 * 步 9 文字色遵循官方分档(amber 等亮黄系配深字)。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const [, setTick] = useState(0);

  useEffect(
    () =>
      store.subscribe(() => {
        setTick((n) => n + 1);
      }),
    [store],
  );

  const hue = store.get("hue") as string;
  const step = store.get("step") as number;
  const scale = SCALES[hue] ?? SCALES.blue;
  const stepColor = (n: number): string => scale[n - 1];
  const solidText = DARK_TEXT_HUES.has(hue) ? "#2b2118" : "#f5f7fa";

  const rows = scale.map((hex, i) => ({
    n: i + 1,
    hex,
    label: STEP_LABELS[i],
    selected: i + 1 === step,
    dark: inkFor(hex) === INK_LIGHT,
    light: inkFor(hex) === INK_DARK,
  }));

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="rx-stage">
        <div className="rx-ladder" role="list" aria-label="12 步语义色阶 12-step semantic scale">
          {rows.map((r) => (
            <div
              key={r.n}
              role="listitem"
              className="rx-row"
              data-selected={r.selected}
              data-dark={r.dark}
              data-light={r.light}
              style={{ backgroundColor: r.hex }}
            >
              <span className="rx-num">{r.n}</span>
              <span className="rx-hex">{r.hex}</span>
              <span className="rx-label">
                {r.label.zh} / {r.label.en}
              </span>
            </div>
          ))}
        </div>
        <div className="rx-side">
          <div
            className="rx-card"
            style={{
              backgroundColor: stepColor(2),
              borderColor: stepColor(6),
              color: stepColor(11),
            }}
          >
            <h4 style={{ color: stepColor(12) }}>步位即语义 / Steps are semantics</h4>
            <p style={{ color: stepColor(11) }}>
              背景 = 步 2,边框 = 步 6,按钮 = 步 9,正文 = 步 11,标题 = 步 12。Background = step 2, border = 6, button = 9, body = 11, heading = 12.
            </p>
            <button type="button" className="rx-btn" style={{ backgroundColor: stepColor(9), color: solidText }}>
              操作 Action(9)
            </button>
          </div>
          <p className="rx-note">
            步 11/12 在同类步 2 背景上官方保证 APCA Lc 60 / Lc 90;步 9 全阶 chroma 最高,官方分档配字:{hue} 属{DARK_TEXT_HUES.has(hue) ? "「深字」例外档" : "「白字」多数档"}。步 11/12 guarantee APCA Lc 60/90 on step-2 backgrounds; step 9 carries the highest chroma of the scale with the official text split.
          </p>
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
