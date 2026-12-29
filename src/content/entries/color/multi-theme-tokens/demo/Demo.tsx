import { useEffect, useState } from "react";
import { getEntryStore } from "@/lib/store";
import { contrastRatio, oklchToSrgb } from "@/lib/color";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

/** 0–1 域 gamma sRGB 三元组(本文件局部类型;函数从 @/lib/color 取,类型不从其导入) */
type Rgb01 = [number, number, number];

const hexToRgb01 = (h: string): Rgb01 => {
  const m = h.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16) / 255) as Rgb01;
};
const rgb01ToHex = (rgb: Rgb01) =>
  "#" + rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("").toUpperCase();

/* ---------- 三套主题 primitive 值(补研 12§11 片段逐字):
   blue oklch(0.62 0.19 250) / crimson oklch(0.58 0.2 20) / forest oklch(0.6 0.15 150)
   本会话离线复算:sRGB #0088F2(越域裁剪)/ #D73246 / #25984D;
   白字对比 3.62 / 4.74 / 3.70:1;on-brand(white 85%)对品牌底 3.06 / 3.90 / 3.13:1;
   深字 on soft(白底近似)15.07 / 14.62 / 15.00:1 ---------- */

type ThemeKey = "blue" | "crimson" | "forest";

const THEMES: Record<ThemeKey, { l: number; c: number; h: number; oklch: string }> = {
  blue: { l: 0.62, c: 0.19, h: 250, oklch: "oklch(0.62 0.19 250)" },
  crimson: { l: 0.58, c: 0.2, h: 20, oklch: "oklch(0.58 0.2 20)" },
  forest: { l: 0.6, c: 0.15, h: 150, oklch: "oklch(0.6 0.15 150)" },
};

/** oklab 域混色(color-mix in oklab 等价):lerp L/a/b 后转回 oklch 域取 sRGB */
function mixInOklab(a: { l: number; c: number; h: number }, b: { l: number; c: number; h: number }, pctA: number) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const ax = a.c * Math.cos(rad(a.h)), ay = a.c * Math.sin(rad(a.h));
  const bx = b.c * Math.cos(rad(b.h)), by = b.c * Math.sin(rad(b.h));
  const t = pctA / 100;
  const L = a.l * t + b.l * (1 - t);
  const A = ax * t + bx * (1 - t);
  const B = ay * t + by * (1 - t);
  return { l: L, c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}
const WHITE = { l: 1, c: 0, h: 0 };

const css = `
.tk-scene {
  position: absolute; inset: 0; display: flex; gap: 14px; padding: 30px 16px 12px; background: #ffffff; color: #0b1220; /* 白底场景的字写死深色,不随站点主题 (V25) */
  /* ── 第 1 层 primitive(主题相关,data-theme 只换这一行)── */
  --tk-brand: #6b7280; /* 中性灰兜底,@supports 内按主题覆写 */
  /* ── 第 2 层 semantic(主题无关;color-mix 不支持时兜底保持中性灰,不冒认派生)── */
  --tk-primary: var(--tk-brand);
  --tk-primary-hover: #4b5563;
  --tk-primary-soft: #f3f4f6;
  --tk-border: rgba(107, 114, 128, 0.4);
  --tk-on-primary: #e5e7eb;
}
@supports (color: color-mix(in oklab, red, blue)) {
  /* 每套主题随 data-theme 同步声明 color-scheme。三套主题都是浅色,声明 light only 而非
     light dark——写 light dark 等于虚假声明支持暗色。触发条件:仅当用户在 Safari 27.3(beta)
     开启 Adaptive Dark Mode 且系统外观为深色时,未声明的浅色主题才会被整页二次暗化、品牌色
     被引擎算法改写(WebKit introducing-adaptive-dark-mode;css-color-adjust §2.5)。
     确有暗色配色的主题才声明 dark。 */
  .tk-scene[data-theme="blue"]    { --tk-brand: oklch(0.62 0.19 250); color-scheme: light only; }
  .tk-scene[data-theme="crimson"] { --tk-brand: oklch(0.58 0.2 20);  color-scheme: light only; }
  .tk-scene[data-theme="forest"]  { --tk-brand: oklch(0.6 0.15 150); color-scheme: light only; }
  .tk-scene {
    --tk-primary: var(--tk-brand);
    --tk-primary-hover: color-mix(in oklab, var(--tk-brand), black calc(var(--tk-hover-mix)));
    --tk-primary-soft: color-mix(in oklab, var(--tk-brand) calc(var(--tk-soft-bg)), transparent);
    --tk-border: color-mix(in oklab, var(--tk-brand) calc(var(--tk-border-mix)), transparent);
    --tk-on-primary: color-mix(in oklab, var(--tk-brand), white 85%);
  }
}
/* ── 第 3 层 component:零 hex,只消费语义变量 ── */
.tk-card {
  align-self: flex-start; /* V26:卡片按内容高、顶对齐——原先随右列拉伸到整栏高,下半张卡是空白 */
  flex: 1.15; min-width: 0; border: 1px solid var(--tk-border); border-radius: 13px;
  padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; background: #ffffff;
  animation: tk-in 0.4s ease-out both;
  transition: border-color 0.25s ease;
}
.tk-head { display: flex; align-items: center; gap: 9px; }
.tk-dot { width: 18px; height: 18px; border-radius: 50%; background: var(--tk-primary); transition: background-color 0.25s ease; }
.tk-head b { font-size: 14px; }
.tk-card p { margin: 0; font-size: 12px; line-height: 1.6; color: #5b6472; }
.tk-chipRow { display: flex; gap: 6px; flex-wrap: wrap; }
.tk-chip {
  padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600;
  background: var(--tk-primary-soft); color: #1c1b1f;
  border: 1px solid var(--tk-border);
  transition: background-color 0.25s ease, border-color 0.25s ease;
}
.tk-btn {
  width: fit-content; border: 0; border-radius: 999px; padding: 8px 18px;
  font-size: 12.5px; font-weight: 650; cursor: pointer;
  background: var(--tk-primary); color: var(--tk-on-primary);
  transition: background-color 0.25s ease;
}
.tk-btn:hover { background: var(--tk-primary-hover); }
.tk-panel { flex: 1; min-width: 265px; display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
.tk-layer {
  background: #fff; border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 11px; padding: 5px 10px;
  display: flex; flex-direction: column; gap: 1px;
  animation: tk-in 0.4s ease-out both;
}
.tk-layerTag { font-size: 10px; font-weight: 700; letter-spacing: 0.02em; color: #5b6472; }
.tk-layerTag[data-active="true"] { color: #0b1220; }
.tk-layerTag em { font-style: normal; color: #6b7280; font-weight: 500; } /* 白底 4.83:1;原 #9aa3b2 只有 2.5:1 (V25) */
.tk-code {
  font-family: ui-monospace, Consolas, monospace; font-size: 10px; color: #1c1b1f;
  white-space: pre-wrap; word-break: break-all; line-height: 1.35;
}
.tk-metric {
  display: flex; align-items: center; gap: 8px; background: #fff;
  border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 11px; padding: 5px 10px;
  animation: tk-in 0.4s ease-out both;
}
.tk-metric b { font-size: 14px; font-variant-numeric: tabular-nums; }
.tk-metric span { flex: 1; color: #5b6472; font-size: 10px; line-height: 1.3; }
.tk-badge { font-size: 10px; font-weight: 650; border-radius: 999px; padding: 1px 6px; }
.tk-badge[data-ok="true"] { background: oklch(0.86 0.09 150); color: oklch(0.35 0.09 150); }
.tk-badge[data-ok="false"] { background: oklch(0.88 0.07 25); color: oklch(0.42 0.15 25); }
.tk-chips { display: flex; gap: 2px; padding: 3px; border-radius: 999px; background: #e6e9ee; align-self: flex-start; }
.tk-chips button {
  border: 0; border-radius: 999px; padding: 4px 12px; font-size: 11.5px; cursor: pointer;
  color: #374151; background: transparent;
}
.tk-chips button[aria-pressed="true"] { background: #fff; font-weight: 650; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14); }
.tk-note { font-size: 10px; color: #5b6472; line-height: 1.35; margin: 0; }
.tk-off { display: none; padding: 8px 11px; border-radius: 10px; background: #fff4e5; color: #7a4b00; font-size: 11px; }
@supports not (color: color-mix(in oklab, red, blue)) {
  .tk-off { display: block; }
}
@keyframes tk-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (max-width: 560px) {
  .tk-scene { flex-direction: column; overflow: auto; }
  .tk-panel { min-width: 0; }
}
@media (max-width: 900px) {
  /* V27 窄屏(≤900px,桌面档不受影响):场景原先 absolute inset:0 不把舞台撑高,
     320px 定高装不下「样例卡 + 三层 token 读数 + 对比度读数卡」,768 档 primitive 层
     标注、900 档 component 层代码分别伸出舞台下缘 4px / 19px。改文档流让舞台随内容
     长高;窄屏档舞台铭牌已由站点整档隐藏,30px 顶部安全区一并让位。 */
  .tk-scene { position: static; padding: 16px; }
  .tk-panel { min-width: 0; }
}
/* V30 单栏宽屏档(视口 901–1279,舞台 819–1197):工作台单栏、舞台铭牌整档隐藏,给铭牌留的 30px 顶部安全区让位;
   舞台比桌面的 842 窄 1–23px 时右列的 token 代码多折一行,备注伸出舞台下缘 8px,这里补回来(≥924 本就放得下) */
@media (min-width: 901px) and (max-width: 1279px) {
  .tk-scene { padding-top: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .tk-card, .tk-layer, .tk-metric { animation: none; }
  .tk-btn, .tk-dot, .tk-chip, .tk-card { transition: none; }
}
`;

/**
 * 多主题 Token 演示:theme 为 JS 型参数(只改 data-theme = 只换 primitive 层);
 * softBg/borderMix/hoverMix 为 CSS 变量型参数(进语义层 color-mix 的 calc)。
 * JS 侧只做复核读数:品牌 hex、白字与 on-brand 的对比度(层结构本体全在 CSS)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const read = () => ({
    theme: store.get("theme") as ThemeKey,
    softBg: store.get("softBg") as number,
  });
  const [p, setP] = useState(read);

  useEffect(
    () =>
      store.subscribe(() => {
        setP(read());
      }),
    [store],
  );

  const theme = THEMES[p.theme];
  const brandHex = rgb01ToHex(oklchToSrgb(theme.l, theme.c, theme.h).rgb);
  // on-brand = color-mix(in oklab, brand, white 85%) → brand 15% + white 85%(补研 12§11 片段)
  const onBrand = mixInOklab(theme, WHITE, 15);
  const onBrandHex = rgb01ToHex(oklchToSrgb(onBrand.l, onBrand.c, onBrand.h).rgb);
  // soft = color-mix(brand softBg%, transparent),场景为白底,透明混合按白底近似取 hex 复核
  const soft = mixInOklab(theme, WHITE, p.softBg);
  const softHex = rgb01ToHex(oklchToSrgb(soft.l, soft.c, soft.h).rgb);

  const whiteOnBrand = contrastRatio(hexToRgb01("#FFFFFF"), hexToRgb01(brandHex));
  const onBrandOnBrand = contrastRatio(hexToRgb01(onBrandHex), hexToRgb01(brandHex));
  const darkOnSoft = contrastRatio(hexToRgb01("#1C1B1F"), hexToRgb01(softHex));

  const semanticCode = [
    `--tk-primary: var(--tk-brand);`,
    `--tk-primary-hover: color-mix(in oklab,`,
    `  var(--tk-brand), black calc(var(--tk-hover-mix)));`,
    `--tk-primary-soft: color-mix(in oklab,`,
    `  var(--tk-brand) calc(var(--tk-soft-bg)), transparent);`,
    `--tk-border: color-mix(in oklab,`,
    `  var(--tk-brand) calc(var(--tk-border-mix)), transparent);`,
    `--tk-on-primary: color-mix(in oklab, var(--tk-brand), white 85%);`,
  ].join("\n");

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="tk-scene" data-theme={p.theme}>
        <div className="tk-card">
          <div className="tk-head">
            <span className="tk-dot" aria-hidden="true" />
            <b>{t(`多品牌换肤 Multi-brand theme · ${p.theme}`, `Multi-brand theme · ${p.theme}`)}</b>
          </div>
          <p>
            {t(
              "卡片/按钮/徽章的 CSS 一个字都没改——上面只重挂了 primitive 层的 --tk-brand。 Not a byte of this card's CSS changed — only the primitive --tk-brand remounted above.",
              "Not a byte of this card's CSS changed — only the primitive --tk-brand remounted above.",
            )}
          </p>
          <div className="tk-chipRow">
            <span className="tk-chip">{t("soft bg 语义底", "soft bg surface")}</span>
            <span className="tk-chip">{t("border 语义边", "border stroke")}</span>
            <span className="tk-chip">{t("on-primary 语义字", "on-primary text")}</span>
          </div>
          <button type="button" className="tk-btn">
            {t("主操作(hover 试加深)Action", "Action")}
          </button>
        </div>
        <div className="tk-panel">
          <div className="tk-chips" role="group" aria-label={t("主题 Theme(primitive 层)", "Theme (primitive layer)")}>
            {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
              <button key={k} type="button" aria-pressed={p.theme === k} onClick={() => store.set("theme", k)}>
                {k}
              </button>
            ))}
          </div>
          <div className="tk-layer">
            <span className="tk-layerTag" data-active="true">
              ① primitive <em>{t(`每主题一行 · brand ${brandHex}`, `One line per theme · brand ${brandHex}`)}{p.theme === "blue" ? t("(越域裁剪)", " (gamut-clipped)") : ""}</em>
            </span>
            <span className="tk-code">{`--tk-brand: ${theme.oklch};`}</span>
          </div>
          <div className="tk-layer">
            <span className="tk-layerTag">② semantic <em>{t("主题无关 · color-mix 现场派生", "theme-agnostic · derived live via color-mix")}</em></span>
            <span className="tk-code">{semanticCode}</span>
          </div>
          <div className="tk-layer">
            <span className="tk-layerTag">③ component <em>{t("零 hex · 只消费语义变量", "zero hex · consumes semantic vars only")}</em></span>
            <span className="tk-code">{`.tk-btn { background: var(--tk-primary);\n  color: var(--tk-on-primary); }\n.tk-btn:hover { background: var(--tk-primary-hover); }`}</span>
          </div>
          <div className="tk-metric">
            <b>{whiteOnBrand.toFixed(2)}:1</b>
            <span>{t("白字 on 品牌底(三主题同配方实测 3.62 / 4.74 / 3.70——结论不跨主题搬运)", "White on brand (measured 3.62 / 4.74 / 3.70 across the three themes — not transferable)")}</span>
            <span className="tk-badge" data-ok={whiteOnBrand >= 4.5}>
              AA {whiteOnBrand >= 4.5 ? "✓" : "✗"}
            </span>
          </div>
          <div className="tk-metric">
            <b>{onBrandOnBrand.toFixed(2)}:1</b>
            <span>
              {t(
                `on-brand(${onBrandHex})on 品牌底:过 UI/大字档、不过正文 AA(3.06–3.90,补研 12§11 配方)`,
                `on-brand (${onBrandHex}) on brand: passes UI/large-text, fails body AA (3.06–3.90, recipe 12§11)`,
              )}
            </span>
            <span className="tk-badge" data-ok={onBrandOnBrand >= 4.5}>
              AA {onBrandOnBrand >= 4.5 ? "✓" : "✗"}
            </span>
          </div>
          <div className="tk-metric">
            <b>{darkOnSoft.toFixed(2)}:1</b>
            <span>{t(`深字(#1C1B1F)on soft 语义底(${softHex}):淡底配深字是安全侧`, `Dark text (#1C1B1F) on soft surface (${softHex}): dark-on-light is the safe side`)}</span>
            <span className="tk-badge" data-ok={darkOnSoft >= 4.5}>
              AA {darkOnSoft >= 4.5 ? "✓" : "✗"}
            </span>
          </div>
          <p className="tk-off">
            {t(
              "当前浏览器不支持 color-mix(),语义层退化为中性灰兜底 token(@supports 回退),不冒认任何主题派生色。",
              "This browser doesn't support color-mix(); the semantic layer falls back to neutral-gray tokens (@supports fallback) — no theme-derived colors are claimed.",
            )}
          </p>
          <p className="tk-note">
            {t(
              "三套 primitive 值逐字取自补研 12§11 片段;三层架构为 Primer 实测分层 + Android「语义化分配 color role」同构(调研 06§10)。判定不四舍五入(调研 06§17);换主题 = 整组对比度重跑。",
              "The three primitive values are verbatim from research 12§11; the three-layer architecture mirrors Primer's measured layering and Android's semantic color-role assignment (research 06§10). Verdicts are never rounded (research 06§17); switching themes re-runs the whole contrast set.",
            )}
          </p>
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
