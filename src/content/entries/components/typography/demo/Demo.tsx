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
.ty-scene {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 20px;
  width: min(560px, 100%);
  margin: 0 auto;
  padding: 8px 14px;
}
/* —— 阶梯展示:六档字阶同屏(纯展示标本,非文档标题) —— */
.lad-row { display: flex; align-items: baseline; gap: 12px; min-width: 0; }
.lad-chip {
  font-family: var(--font-mono, monospace);
  font-size: 12px;
  color: var(--text-dim);
  min-width: 132px;
  text-align: right;
  flex: none;
}
.lad-sample {
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
/* antd 自然指数字阶(genFontSizes):行高恒为 (size+8)/size */
.lv-h1      { font-size: 38px; line-height: 1.23;    font-weight: 600; }
.lv-h2      { font-size: 30px; line-height: 1.2667;  font-weight: 600; }
.lv-h3      { font-size: 24px; line-height: 1.3333;  font-weight: 600; }
.lv-h4      { font-size: 20px; line-height: 1.4;     font-weight: 600; }
.lv-body    { font-size: 14px; line-height: 1.5714;  font-weight: 400; }
.lv-caption { font-size: 12px; line-height: 1.6667;  font-weight: 400; }
/* —— 参数标本:type 三档色 + ellipsis 单行截断 —— */
.ty-spec {
  border: 1px solid #f0f0f0;        /* colorBorderSecondary(bg 加深 6%) */
  border-radius: 8px;
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: var(--text);       /* colorText 88% */
}
.ty-spec[data-type="secondary"] { color: rgba(0, 0, 0, 0.65); }  /* colorTextSecondary */
.ty-spec[data-type="danger"] { color: #ff4d4f; }                 /* seed colorError */
.ty-p { margin: 0; font-size: 14px; line-height: 1.5714; }
.ty-ell { margin: 0; font-size: 14px; line-height: 1.5714; }
.ty-ell.ell-on {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ty-readout {
  font-family: var(--font-mono, monospace);
  font-size: 12px;
  color: var(--text-dim);
  text-align: center;
  overflow-wrap: anywhere;
}
/* V27 手机档:字阶行 = 刻度芯片(定宽 132px 靠右)+ 不换行的样张。360 档内容区只有 216px,样张分到 70px——h1 / h2 / h3 只剩「文…」
   (盒子没出界,是样张自己的省略号把它吃掉了,门禁按「容器裁掉 = 有意为之」不判;调研名单里这一条伸出 275px 就是它)。
   手机档刻度芯片改排在样张上方靠左,样张拿到整行宽(最大的 h1 约露出五个字,六档的大小阶梯仍然成立) */
@media (max-width: 640px) {
  .lad-row { flex-direction: column; align-items: flex-start; gap: 2px; }
  .lad-chip { min-width: 0; text-align: left; }
}
/* V27 补:纵向排之后样张不再是行向 flex 项,盒子按最小内容宽(不换行的整行文字,386px)算,伸出舞台 131px(探针报 FAIL)→ 限在行宽内,省略号才生效 */
@media (max-width: 640px) {
  .lad-sample { max-width: 100%; }
}
`;

const LADDER: { level: string; chip: string }[] = [
  { level: "h1", chip: "h1 · 38px / 1.23" },
  { level: "h2", chip: "h2 · 30px / 1.2667" },
  { level: "h3", chip: "h3 · 24px / 1.3333" },
  { level: "h4", chip: "h4 · 20px / 1.4" },
  { level: "body", chip: "body · 14px / 1.5714" },
  { level: "caption", chip: "caption · 12px / 1.6667" },
];

const LEVEL_META: Record<string, { ariaLevel?: number; metrics: string }> = {
  h1: { ariaLevel: 1, metrics: "38px / 1.23" },
  h2: { ariaLevel: 2, metrics: "30px / 1.2667" },
  h3: { ariaLevel: 3, metrics: "24px / 1.3333" },
  h4: { ariaLevel: 4, metrics: "20px / 1.4" },
  body: { metrics: "14px / 1.5714" },
  caption: { metrics: "12px / 1.6667" },
};

const ELL_TEXT_ZH =
  "单行省略:文字排印的参数敏感度决定复刻精度——同一行文本在 14px 主字号下,行高每偏差 0.1,整页的密度感都会漂移 Single-line ellipsis specimen 0123456789";
const ELL_TEXT_EN =
  "Single-line ellipsis: how precisely the type parameters are matched decides fidelity—at a 14px body size, a 0.1 drift in line height shifts the density of the whole page. Specimen 0123456789";

/**
 * 文字排印演示:level / type / ellipsis 三个 JS 型参数由 demo 订阅 store 消费。
 * 阶梯区静态展示六档字阶(纯展示标本);标本区的标题按 level 档渲染、
 * type 决定整块文字色、ellipsis=on 时对超长行做单行截断。
 * 阶梯/标本用 div+role="heading" 表达层级,不向宿主页面文档大纲注入重复 h1。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [level, setLevel] = useState(() => store.get("level") as string);
  const [type, setType] = useState(() => store.get("type") as string);
  const [ellipsis, setEllipsis] = useState(() => store.get("ellipsis") as string);

  useEffect(
    () =>
      store.subscribe(() => {
        setLevel(store.get("level") as string);
        setType(store.get("type") as string);
        setEllipsis(store.get("ellipsis") as string);
      }),
    [store],
  );

  const meta = LEVEL_META[level] ?? LEVEL_META.body;
  const ellText = t(ELL_TEXT_ZH, ELL_TEXT_EN);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ty-scene">
        <div>
          {LADDER.map((row) => (
            <div key={row.level} className="lad-row">
              <span className="lad-chip">{row.chip}</span>
              <div className={`lad-sample lv-${row.level}`}>
                {t("文字排印层级 Aa 0123", "Type scale Aa 0123")}
              </div>
            </div>
          ))}
        </div>
        <div className="ty-spec" data-type={type} data-ellipsis={ellipsis}>
          <div
            className={`lv-${level}`}
            role={meta.ariaLevel ? "heading" : undefined}
            aria-level={meta.ariaLevel}
          >
            {t("标本标题 Specimen Title", "Specimen Title")}
          </div>
          <p className="ty-p">
            {t(
              "正文承担长阅读:主字号 14px、行高 1.5714(≈22px),由自然指数曲线生成; 标题沿同一曲线取大档,层级靠字号、字重与颜色三通道同时表达。",
              "Body text carries long reading: 14px size, 1.5714 line height (≈22px), from a natural exponential curve; headings climb the same curve—hierarchy via size, weight and color.",
            )}
          </p>
          <p className={`ty-ell ${ellipsis === "on" ? "ell-on" : ""}`} title={ellipsis === "on" ? ellText : undefined}>
            {ellText}
          </p>
        </div>
        <div className="ty-readout" aria-live="polite">
          level={level} ({meta.metrics}) · type={type} · ellipsis={ellipsis}
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
