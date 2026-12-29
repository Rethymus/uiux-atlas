import { useState } from "react";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

/* 重印方向:0=横向错位 1=反向横向 2=纵向 3=完全套准 */
const PRESS_COUNT = 4;

const css = `
.pt-scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #c9c2b4;               /* 桌面底(工程值 [R]) */
}
/* riso 海报卡:实底纸色承载全部信息;噪点/网格/错印三层纯装饰 */
.pt-poster {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(340px, calc(100% - 48px));
  padding: 24px 26px 22px;
  border-radius: 12px;
  background: #f5f1e8;
  color: #26221c;
  overflow: hidden;
  box-shadow: 0 14px 36px rgb(38 34 28 / 0.3);
  animation: pt-in 0.45s ease-out both;
}
/* 网格线:双向 1px 细线 24px 间距,alpha = --pt-grid(工程值 [R]) */
.pt-poster::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    repeating-linear-gradient(0deg, color-mix(in srgb, rgb(38 34 28) calc(var(--pt-grid)), transparent) 0 1px, transparent 1px 24px),
    repeating-linear-gradient(90deg, color-mix(in srgb, rgb(38 34 28) calc(var(--pt-grid)), transparent) 0 1px, transparent 1px 24px);
}
/* 噪点层:feTurbulence data-URI 平铺(配方 0.65/3 为调研 06 已核验的 CSS-Tricks 值) */
.pt-poster::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  opacity: var(--pt-grain);
}
.pt-poster > * { position: relative; }
/* 双色版标题:本体深墨全对比;彩色油墨副本 multiply 叠印(纯装饰) */
.pt-plate {
  margin: 0 0 10px;
  position: relative;
  font-size: clamp(30px, 8vw, 44px);
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #26221c;
}
.pt-plate::before,
.pt-plate::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  mix-blend-mode: multiply;
  opacity: 0.8;
  pointer-events: none;
  transition: transform 0.25s ease;
}
.pt-plate::before { color: rgb(232 62 118); }
.pt-plate::after { color: rgb(38 92 255); }
/* 重印方向(离散开关):换状态一次到位,不做参数过渡 */
.pt-scene[data-press="0"] .pt-plate::before { transform: translate(var(--pt-misalign), calc(var(--pt-misalign) * -0.5)); }
.pt-scene[data-press="0"] .pt-plate::after { transform: translate(calc(var(--pt-misalign) * -1), calc(var(--pt-misalign) * 0.5)); }
.pt-scene[data-press="1"] .pt-plate::before { transform: translate(calc(var(--pt-misalign) * -1), calc(var(--pt-misalign) * 0.5)); }
.pt-scene[data-press="1"] .pt-plate::after { transform: translate(var(--pt-misalign), calc(var(--pt-misalign) * -0.5)); }
.pt-scene[data-press="2"] .pt-plate::before { transform: translate(0, var(--pt-misalign)); }
.pt-scene[data-press="2"] .pt-plate::after { transform: translate(0, calc(var(--pt-misalign) * -1)); }
.pt-scene[data-press="3"] .pt-plate::before,
.pt-scene[data-press="3"] .pt-plate::after { transform: translate(0, 0); }
.pt-body { margin: 0 0 16px; font-size: 12px; line-height: 1.6; opacity: 0.92; }
/* 几何油墨形:multiply 双圆叠印区自然压暗(riso 经典构图,装饰层) */
.pt-shapes {
  position: relative;
  height: 84px;
  margin: 0 0 16px;
}
.pt-shape {
  position: absolute;
  top: 4px;
  width: 72px;
  height: 72px;
  border-radius: 999px;
  mix-blend-mode: multiply;
  pointer-events: none;
  transition: transform 0.25s ease;
}
.pt-shape-pink { left: 6px; background: rgb(232 62 118 / 0.8); transform: translate(var(--pt-misalign), 0); }
.pt-shape-blue { left: 52px; background: rgb(38 92 255 / 0.8); transform: translate(calc(var(--pt-misalign) * -1), 0); }
.pt-bar {
  position: absolute;
  left: 6px;
  bottom: 0;
  width: 62%;
  height: 12px;
  border-radius: 6px;
  background: rgb(38 34 28 / 0.8);
  mix-blend-mode: multiply;
  pointer-events: none;
}
.pt-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgb(20 18 16 / 0.8); /* 纸面纹理明暗不定,底色压暗到白字 ≥ 9:1(V25) */
}
.pt-toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 12px;
  cursor: pointer;
  color: #fff;
  background: transparent;
}
.pt-toolbar button:hover { color: #fff; }
.pt-note {
  position: absolute;
  left: 16px;
  bottom: 8px;
  margin: 0;
  max-width: 62%;
  font-size: 11px;
  color: rgb(38 34 28 / 0.72);
}
@media (max-width: 480px) {
  .pt-note { display: none; }
  .pt-toolbar { top: auto; bottom: 12px; left: 12px; right: auto; }
}
@keyframes pt-in {
  from { opacity: 0; translate: -50% calc(-50% + 6px); }
  to { opacity: 1; translate: -50% -50%; }
}
@media (prefers-reduced-motion: reduce) {
  .pt-poster { animation: none; }
  .pt-plate::before, .pt-plate::after, .pt-shape { transition: none; }
}
`;

/**
 * 纸纹材质演示:riso 海报卡 = 暖纸实底 + feTurbulence 噪点(配方 0.65/3 为调研 06
 * 已核验值)+ 双向网格线 + 双色版 multiply 错印。grain/misalign/grid 全部为
 * CSS 变量型参数(经 DemoStage 注入 --pt-*);「重印」按钮循环四种套准/错位方向
 * (离散开关,0.25s 过渡一次到位,reduce 时直接切换)。噪点/网格/错印层全部
 * pointer-events: none 纯装饰,信息只在实底纸色层。misalign/grid 及油墨色、
 * 纸底色为社区常见值/工程值 [R](调研 17 §12.4 如实标注,未证实)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [press, setPress] = useState(0);
  void store;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="pt-scene" data-press={press}>
        <div className="pt-poster">
          {/* data-text 供双色版副本 content: attr() 取字;本体是全对比深墨 */}
          <p className="pt-plate" data-text={t("纸纹 PAPER", "PAPER")}>
            {t("纸纹 PAPER", "PAPER")}
          </p>
          <p className="pt-body">
            {t(
              "哑光纸面:噪点、网格、套色错位 / A matte paper surface: grain, grid, misregistered plates.",
              "A matte paper surface: grain, grid, misregistered plates.",
            )}
          </p>
          <div className="pt-shapes" aria-hidden="true">
            <span className="pt-shape pt-shape-pink" />
            <span className="pt-shape pt-shape-blue" />
            <span className="pt-bar" />
          </div>
          <p className="pt-body">
            {t(
              "重印按钮循环套准偏差方向;拖动面板滑杆改噪点/错位/网格。 / The reprint button cycles registration error; drag the panel sliders for grain/misalign/grid.",
              "The reprint button cycles registration error; drag the panel sliders for grain/misalign/grid.",
            )}
          </p>
        </div>
        <div className="pt-toolbar" role="group" aria-label={t("重印方向 Reprint direction", "Reprint direction")}>
          <button
            type="button"
            title="Reprint: cycle registration / misregistration direction"
            onClick={() => setPress((p) => (p + 1) % PRESS_COUNT)}
          >
            {t("重印 Reprint", "Reprint")}
          </button>
        </div>
        <p className="pt-note">
          {t(
            "错位 2px/网格 15% 为社区常见值未证实;噪点配方(0.65/3)为调研 06 已核验值。 / misalign 2px & grid 15% are community-common values, unverified; the grain recipe (0.65/3) is verified via research 06.",
            "misalign 2px & grid 15% are community-common values, unverified; the grain recipe (0.65/3) is verified via research 06.",
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
