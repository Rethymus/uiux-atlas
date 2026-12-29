import { useEffect, useState } from "react";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

const css = `
/* 顶部 36px(叠加 DemoStage 24px = 60px)安全距:工具条首枚芯片不得压进左上角舞台铭牌(.stage-plate,y 13–40) */
.fp-stage { padding: 36px 12px 12px; }
.fp-toolbar { display: flex; flex-wrap: wrap; gap: 6px; margin-block-end: 8px; }
.fp-toolbar button { border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  background: transparent; color: inherit; border-radius: 999px;
  padding: 3px 11px; font-size: 12px; cursor: pointer; }
/* 选中态改实底:60% 半透明蓝在浅色主题下混入舞台浅底只剩 2.59:1;实底 oklch(0.55 0.15 260) 对白字 4.90:1,深浅主题同过 AA */
.fp-toolbar button[aria-pressed="true"] {
  background: oklch(0.55 0.15 260); color: #fff;
  border-color: transparent; }
.fp-card {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px; padding: 14px 18px;
}
.fp-kicker { margin: 0 0 8px; font-size: 11px; font-weight: 600;
  letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-dim); }
  /* 原 opacity 0.62 叠在继承字色上,浅色主题只有 4.24:1 → 改用站点次要 token(暗 8.5 / 亮 6.6:1) */
.fp-h2 { margin: 0 0 10px; font-size: var(--fp-head-size); line-height: 1.15;
  font-weight: var(--fp-head-weight); letter-spacing: -0.01em; }
.fp-lead { margin: 0 0 8px; font-size: 15px; line-height: 1.6; font-weight: 500; }
.fp-body { margin: 0 0 8px; font-size: 14px; line-height: 1.7; max-width: 56ch; }
.fp-quote { margin: 0 0 8px; padding-inline-start: 14px;
  border-inline-start: 3px solid color-mix(in srgb, currentColor 30%, transparent);
  font-size: 15px; line-height: 1.5; opacity: 0.85; }
.fp-caption { margin: 0; font-size: 12px; color: var(--text-dim); }
  /* 原 opacity 0.6 同 fp-kicker 问题 → 改用站点次要 token */
/* 衬线栈:零第三方依赖,泛型收尾;中文落宋体一类系统衬线,因平台而异 */
.fp-stage[data-pairing="serif-head"] .fp-h2,
.fp-stage[data-pairing="serif-head"] .fp-quote { font-family: Georgia, "Times New Roman", "Songti SC", SimSun, serif; }
.fp-stage[data-pairing="sans-head"] .fp-body,
.fp-stage[data-pairing="sans-head"] .fp-quote { font-family: Georgia, "Times New Roman", "Songti SC", SimSun, serif; }
/* 单字族:全部继承站点无衬线,层级只动字重/字号/色彩(Apple HIG 原则) */
.fp-stage[data-pairing="single"] .fp-h2 { font-family: inherit; }
.fp-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px;
  padding: 2px 9px; border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  margin-block-end: 8px; }
.fp-badges { display: flex; flex-wrap: wrap; gap: 4px; margin-block-end: 2px; }
`;

const PAIRINGS = [
  { id: "serif-head", zh: "衬线标题 × 无衬线正文", en: "Serif head × sans body" },
  { id: "sans-head", zh: "无衬线标题 × 衬线正文", en: "Sans head × serif body" },
  { id: "single", zh: "单字族多字重", en: "Single family" },
];

/**
 * 字体搭配演示:headingSize/headingWeight 为 CSS 变量型参数(经 DemoStage 注入);
 * pairing 为 JS 型参数——订阅 store 后切换 data-pairing。
 * 三组策略:衬线标题×无衬线正文 / 反向 / 单字族多字重(Inter Variable 真实 wght 轴)。
 * 衬线一律走系统衬线栈(零第三方依赖),并以泛型 serif 收尾兜底。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [tick, setTick] = useState(0);
  const [pairing, setPairing] = useState(() => store.get("pairing") as string);

  useEffect(
    () =>
      store.subscribe(() => {
        setPairing(store.get("pairing") as string);
        setTick((n) => n + 1);
      }),
    [store],
  );

  const headingSize = store.get("headingSize") as number;
  const headingWeight = store.get("headingWeight") as number;
  void tick; // 订阅触发重渲染;值直接经 store.get 读取
  const strategy =
    pairing === "single"
      ? t("单字族:Inter Variable,层级只动字号/字重(Apple HIG 一字族原则,已核)", "Single family: Inter Variable; hierarchy via size/weight only (Apple HIG, verified)")
      : pairing === "sans-head"
        ? t("无衬线标题 × 衬线正文(杂志正文路线,系统衬线栈)", "Sans head × serif body (magazine route, system serif stack)")
        : t("衬线标题 × 无衬线正文(经典对比路线,系统衬线栈)", "Serif head × sans body (classic contrast, system serif stack)");

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="fp-stage" data-pairing={pairing}>
        <div className="fp-toolbar" role="group" aria-label={t("搭配策略 Pairing strategy", "Pairing strategy")}>
          {PAIRINGS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={pairing === p.id}
              title={p.en}
              onClick={() => store.set("pairing", p.id)}
            >
              {t(p.zh, p.en)}
            </button>
          ))}
        </div>
        <div className="fp-badges">
          <span className="fp-badge">{strategy}</span>
          <span className="fp-badge">
            {t(`标题 ${headingSize}px / wght ${headingWeight} · 字号比 ${(headingSize / 14).toFixed(1)}×`, `Heading ${headingSize}px / wght ${headingWeight} · ratio ${(headingSize / 14).toFixed(1)}×`)}
          </span>
          <span className="fp-badge">{t("回退栈 Georgia → 宋体 → serif(泛型收尾)", "Fallback Georgia → SimSun → serif (generic last)")}</span>
        </div>
        <article className="fp-card">
          <p className="fp-kicker">{t("Typography · 搭配研究", "Typography · pairing study")}</p>
          <h2 className="fp-h2">{t("两种声音,一个层次 / Two voices, one hierarchy", "Two voices, one hierarchy")}</h2>
          <p className="fp-lead">
            {t("搭配不是选两枚「好看」的字体,而是给页面分派两个声音:一个负责调性,一个负责阅读。", "Pairing is not two pretty typefaces — it assigns two voices: one for tone, one for reading.")}
          </p>
          <p className="fp-body">
            The classic contract assigns the serif to display and the sans to reading — or the
            reverse, as magazines have done for a century. What matters is that the two voices
            differ enough to be told apart at a glance, and that hierarchy never rests on the
            family alone: size, weight and color carry it together (Apple HIG, verified).
            {t(" 搭配方法论细则属社区实践共识(Google Fonts Knowledge 正文未能核验,如实标注)。", " Pairing methodology details are community consensus (Google Fonts Knowledge body text unverified, honestly noted).")}
          </p>
          <blockquote className="fp-quote">
            {t(
              "「Minimize the number of typefaces you use.」—— Apple HIG Typography:全站一个字族, 层级只动 size / weight / color。单字族策略即由此而来。",
              "\"Minimize the number of typefaces you use.\" — Apple HIG Typography: one family site-wide, hierarchy moves only size / weight / color. The single-family strategy comes from this.",
            )}
          </blockquote>
          <p className="fp-caption">
            {t("演示用系统衬线栈,零第三方依赖;可变字重由本站 Inter Variable(wght 100–900)真实驱动。", "System serif stacks, zero dependencies; variable weight driven by this site's Inter Variable (wght 100–900).")}
          </p>
        </article>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
