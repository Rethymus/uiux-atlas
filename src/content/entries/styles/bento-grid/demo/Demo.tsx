import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const css = `
.demo-stage {
  --bento-cols: 4;
  --bento-row: 180px;
  --bento-gap: 16px;
  --bento-radius: 24px;
}
.bg-scene {
  position: absolute;
  inset: 0;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 24px;
  background: #ececf0;
  container-type: inline-size;
  container-name: bg-stage;
}
.bg-grid {
  display: grid;
  grid-template-columns: repeat(var(--bento-cols), minmax(0, 1fr));
  grid-auto-rows: var(--bento-row);
  gap: var(--bento-gap);
  grid-auto-flow: dense;
  max-width: 980px;
  margin: 0 auto;
}
/* ── gap decorations 形态(24 号前沿刷新 R1-C)──
   Chrome/Edge 149(2026-06-02)起可在 grid 容器上直接给间隙画线:
   row-rule / column-rule(及 *-rule-inset 等),支持 repeat() 粗细相间图案,
   线宽/颜色/inset 可动画,空单元格的间隙同样有线。Firefox / Safari 未支持,
   Baseline Limited。data-lines 由 JS 依 @supports 实测与 rules 参数决定。 */
.bg-grid {
  /* 线色非参数,固定中性灰(与 #f5f5f7 格同族的 Apple 系灰加深一档) */
  --bento-rule-c: oklch(0.52 0.02 260);
}
.bg-grid[data-lines="native"] {
  row-rule: var(--bento-rule-w) solid var(--bento-rule-c);
  column-rule: var(--bento-rule-w) solid var(--bento-rule-c);
  row-rule-inset: var(--bento-rule-inset);
  column-rule-inset: var(--bento-rule-inset);
}
/* 粗细相间图案(repeat() 语法):混合图案在 Chrome 149 stable 实测
   CSS.supports=false(发行说明未列该形态),由 data-pattern-ok 探测门控——
   不支持的引擎整条声明不写入,退回均匀线宽并在读数条如实标注 */
.bg-grid[data-lines="native"][data-pattern="alternating"][data-pattern-ok="true"] {
  row-rule-width: repeat(2, 1px) 4px;
  column-rule-width: repeat(2, 1px) 4px;
}
/* 经典回退(Comeau classic workaround):gap 压到线宽 + 容器底色当线。
   格子自带背景盖住容器色,只有缝隙露出「线」;空单元格处容器色直接暴露
   ——这正是该 workaround 的已知代价,demo 用与页面同色的空格保持两路线观感一致 */
.bg-grid[data-lines="gapbg"] {
  gap: var(--bento-rule-w);
  background: var(--bento-rule-c);
}
/* 空单元格:两路线下它的四周间隙都有线(native 是真间隙规则,
   gapbg 是容器底色从缝隙透出);格子底色与场景一致,读作「空槽」 */
.bg-hole {
  background: #ececf0;
  border-radius: var(--bento-radius);
}
/* 断点(调研:768px→2 列、480px→1 列并重置 span);demo 用容器查询随演示台宽度生效 */
@container bg-stage (max-width: 768px) {
  .bg-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bg-cell { grid-column: span 2 !important; grid-row: span 1 !important; }
  .bg-hole { grid-column: span 2 !important; grid-row: span 1 !important; min-height: 90px; }
}
@container bg-stage (max-width: 480px) {
  .bg-grid { grid-template-columns: repeat(1, minmax(0, 1fr)); }
  .bg-cell { grid-column: auto !important; grid-row: auto !important; }
  .bg-hole { grid-column: auto !important; grid-row: auto !important; min-height: 90px; }
}
/* 单元格:大小编码优先级,每格一个事实;颜色只是内容,bento 是布局不是配色 */
.bg-cell {
  border-radius: var(--bento-radius);
  background: #f5f5f7;
  color: #1d1d1f;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.05);
  animation: bg-in 0.45s ease-out both;
}
.bg-cell-dark { background: #161617; color: #f5f5f7; }
.bg-cell-blue { background: #eaf1fd; }
.bg-num { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.1; }
.bg-label { font-size: 11px; letter-spacing: 0.04em; color: #5c5c63; margin-top: 4px; } /* 浅蓝底 5.8:1(V25) */
.bg-cell-dark .bg-label { color: #a1a1a6; }
.bg-hero-num { font-size: 34px; }
.bg-hint {
  max-width: 980px;
  margin: 14px auto 0;
  font-size: 11px;
  color: #6e6e73;
}
/* gap decorations 读数条(mono 小字,如实显示 @supports 与 computed 值) */
.bg-readout {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: 980px;
  margin: 10px auto 0;
  font: 11px/1.6 ui-monospace, Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.bg-readout:empty { display: none; }
.bg-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid rgb(0 0 0 / 0.14);
  background: rgb(255 255 255 / 0.65);
  color: #3a3a3e;
  white-space: nowrap;
}
.bg-chip b { font-weight: 650; color: #1d1d1f; }
.bg-chip[data-ok="1"] { border-color: rgb(22 163 74 / 0.45); color: #10652f; }
.bg-chip[data-ok="0"] { border-color: rgb(220 38 38 / 0.4); color: #93221c; }
.bg-a { animation-delay: 0.04s; }
.bg-b { animation-delay: 0.08s; }
.bg-c { animation-delay: 0.12s; }
.bg-d { animation-delay: 0.16s; }
.bg-e { animation-delay: 0.2s; }
.bg-f { animation-delay: 0.24s; }
@keyframes bg-in {
  from { opacity: 0; translate: 0 8px; }
  to { opacity: 1; translate: 0 0; }
}
@media (prefers-reduced-motion: reduce) {
  .bg-cell { animation: none; }
}
`;

type Rules = "off" | "auto" | "native" | "fallback";

/** gap decorations 尚未进入稳定 DOM 类型库,按扩展字段读取 computed 值 */
type GapRulesCS = CSSStyleDeclaration & {
  columnRuleInset?: string;
  rowRuleInset?: string;
};

/** 如实检测 gap decorations:@supports 整条(shorthand)+ 长手两条口径 */
function detectGapRules(): { shorthand: boolean; longhand: boolean } {
  const q = (prop: string, val: string) =>
    typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports(prop, val);
  return {
    shorthand: q("rule", "1px solid red"),
    longhand: q("row-rule-width", "1px"),
  };
}

/**
 * 便当盒布局演示:真 CSS Grid + span 层级 + dense 回填 + 容器查询断点。
 * cols / rowHeight / gap / radius 为 CSS 变量型参数(经 DemoStage 注入 .demo-stage);
 * 24 号前沿刷新新增:rules(JS 型,off/auto/fallback)、ruleWidth / ruleInset(CSS 型)
 * 与 rulePattern(JS 型)——auto 档按 @supports (row-rule-width: 1px) 实测分流:
 * 支持走原生 row-rule/column-rule(空单元格的间隙同样有线),不支持退经典
 * 「1px gap + 容器底色当线」(Comeau classic workaround),检测与 computed
 * 线宽读数如实显示;线宽经参数改变前后 computed 值随之变化。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [rules, setRules] = useState<Rules>(() => store.get("rules") as Rules);
  const [pattern, setPattern] = useState(() => store.get("rulePattern") as string);
  const gridRef = useRef<HTMLDivElement>(null);
  const [computed, setComputed] = useState<{ ruleW: string; gap: string; inset: string }>({
    ruleW: "",
    gap: "",
    inset: "",
  });

  // computed 读数:ruleWidth / ruleInset 改变前后 getComputedStyle 值随之变化(可动画性的证据)。
  // 两条路径都测:① store 订阅内(CSS 变量已同步落盘,滑杆拖动即变);
  // ② rules / pattern 渲染后的 effect(data-lines 属性刚写进 DOM,避免读到旧属性帧)。
  const measure = () => {
    const el = gridRef.current;
    if (!el) return;
    const cs = getComputedStyle(el) as GapRulesCS;
    setComputed({
      ruleW: cs.columnRuleWidth || "",
      gap: cs.columnGap || "",
      inset: cs.columnRuleInset || cs.rowRuleInset || "",
    });
  };

  useEffect(
    () =>
      store.subscribe(() => {
        setRules(store.get("rules") as Rules);
        setPattern(store.get("rulePattern") as string);
        measure();
      }),
    [store],
  );

  const detected = detectGapRules();
  const supported = detected.longhand || detected.shorthand;
  const lines: "none" | "native" | "gapbg" =
    rules === "off" ? "none" : rules === "native" || (rules === "auto" && supported) ? "native" : "gapbg";

  useEffect(measure, [rules, pattern, lines]);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="bg-scene" role="group" tabIndex={0} aria-label={t("便当网格场景(可滚动) Bento scene", "Bento scene (scrollable)")}>
        <div
          className="bg-grid"
          ref={gridRef}
          data-lines={lines}
          data-pattern={lines === "native" ? pattern : undefined}
          data-pattern-ok={
            typeof CSS !== "undefined" && CSS.supports?.("row-rule-width", "repeat(2, 1px) 4px")
              ? "true"
              : "false"
          }
        >
          <div className="bg-cell bg-cell-dark" style={{ gridColumn: "span 2", gridRow: "span 2" }}>
            <span className="bg-num bg-hero-num">3×</span>
            <span className="bg-label">{t("最重要的事实:全新芯片跑分 / The headline fact: new silicon, 3× faster", "The headline fact: new silicon, 3× faster")}</span>
          </div>
          <div className="bg-cell bg-cell-blue bg-a" style={{ gridColumn: "span 2" }}>
            <span className="bg-num">24h</span>
            <span className="bg-label">{t("全天续航 All-day battery", "All-day battery")}</span>
          </div>
          <div className="bg-cell bg-b">
            <span className="bg-num">8K</span>
            <span className="bg-label">{t("视频录制 Video recording", "Video recording")}</span>
          </div>
          <div className="bg-cell bg-c">
            <span className="bg-num">7</span>
            <span className="bg-label">{t("Wi-Fi 代数 Wi-Fi generation", "Wi-Fi generation")}</span>
          </div>
          <div className="bg-cell bg-d" style={{ gridRow: "span 2" }}>
            <span className="bg-num">-40%</span>
            <span className="bg-label">{t("机身碳足迹,纵向格承载纵向事实 / Carbon footprint — a tall cell for a vertical story", "Carbon footprint — a tall cell for a vertical story")}</span>
          </div>
          <div className="bg-cell bg-e">
            <span className="bg-num">100%</span>
            <span className="bg-label">{t("回收铝 Recycled aluminum", "Recycled aluminum")}</span>
          </div>
          <div className="bg-cell bg-f">
            <span className="bg-num">P16</span>
            <span className="bg-label">{t("隐私协处理器 Privacy processor", "Privacy processor")}</span>
          </div>
          {/* 空单元格:gap decorations 对「没有内容的格位」同样画线;
              经典底色路线下未被格子盖住的容器色会在这里直接暴露(如实展示) */}
          {lines !== "none" && <div className="bg-hole" aria-hidden="true" />}
        </div>
        {lines !== "none" && (
          <div className="bg-readout" aria-live="polite">
            <span className="bg-chip" data-ok={supported ? "1" : "0"}>
              @supports (row-rule-width: 1px) = {String(detected.longhand)} · CSS.supports("rule") = {String(detected.shorthand)}
            </span>
            <span className="bg-chip" data-ok={lines === "native" && supported ? "1" : undefined}>
              {lines === "native" && supported
                ? t("本浏览器支持 → 原生 row-rule / column-rule(空格四周同样有线)", "This browser supports it → native row-rule / column-rule (empty cells get lines around them too)")
                : lines === "native"
                  ? t("强制原生声明,但本浏览器未实现 → 声明失效、无线(如实显示,可切 auto/fallback)", "Native declarations forced, but not implemented in this browser → they take no effect, no lines (shown honestly; switch auto/fallback)")
                  : t("本浏览器未实现 → 退「1px gap + 容器底色当线」(Comeau classic workaround,空格处容器色暴露)", "Not implemented here → falls back to '1px gap + container color as the line' (Comeau classic workaround; the container color shows through empty cells)")}
            </span>
            <span className="bg-chip">
              computed column-rule-width = <b>{computed.ruleW || t("—(未实现)", "— (not implemented)")}</b>
              {pattern === "alternating" && lines === "native"
                ? typeof CSS !== "undefined" && CSS.supports?.("row-rule-width", "repeat(2, 1px) 4px")
                  ? t("(repeat(2, 1px) 4px 粗细相间)", "(repeat(2, 1px) 4px alternating)")
                  : t("(本引擎不支持 repeat() 图案 → 已退均匀线宽;Chrome 149 stable 实测 false)", "(repeat() pattern unsupported in this engine → uniform width fallback; Chrome 149 stable measured false)")
                : ""}
            </span>
            <span className="bg-chip">
              gap = <b>{computed.gap || "—"}</b>
              {computed.inset ? ` · rule-inset = ${computed.inset}` : ""}
              {" · "}
              {t("拖动线宽滑杆,此处 computed 值前后变化即「线宽可动画」", "Drag the width slider — a changing computed value here is the proof that the rule width is animatable")}
            </span>
          </div>
        )}
        <p className="bg-hint">
          {t(
            "缩窄窗口看断点降列(768px→2 列、480px→1 列) / Narrow the window for the breakpoints (768px→2 columns, 480px→1).",
            "Narrow the window for the breakpoints (768px→2 columns, 480px→1).",
          )}
          {lines !== "none"
            ? t(
                " 分隔线形态右下读数如实显示支持与回退路线。/ The rules readout reports the detected route honestly.",
                " The rules readout reports the detected route honestly.",
              )
            : ""}
        </p>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
