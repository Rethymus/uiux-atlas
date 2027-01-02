import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as h}from"./color.wuk2HjYX.js";import{D as g,d as p}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const d={"desktop-left":{areas:`"header header"
"side   main"
"footer footer"`,cols:"var(--hg-side) 1fr",rows:"auto 1fr auto",label:"侧栏在左 sidebar left",en:"sidebar left"},"desktop-right":{areas:`"header header"
"main   side"
"footer footer"`,cols:"1fr var(--hg-side)",rows:"auto 1fr auto",label:"侧栏在右 sidebar right",en:"sidebar right"},stacked:{areas:`"header"
"main"
"side"
"footer"`,cols:"1fr",rows:"auto 1fr auto auto",label:"单列堆叠 stacked",en:"stacked"}},m=`
.hg-wrap { width: 100%; display: flex; flex-direction: column; gap: 8px; padding-top: 14px; }
.hg-page {
  display: grid;
  gap: var(--hg-gap);
  min-height: 214px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  border-radius: 12px;
  padding: 12px;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.hg-cell {
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
  border-radius: 10px;
  padding: 6px 10px;
  background: color-mix(in srgb, currentColor 6%, transparent);
  font-size: 12px;
}
.hg-cell b { display: block; font-size: 12px; margin-bottom: 2px; }
.hg-cell span { color: var(--text-dim); font-size: 11.5px; line-height: 1.45; }
.hg-header { background: color-mix(in srgb, oklch(0.66 0.13 250) 24%, transparent); }
.hg-footer { background: color-mix(in srgb, oklch(0.66 0.13 250) 16%, transparent); }
.hg-side { background: color-mix(in srgb, oklch(0.68 0.15 160) 18%, transparent); }
.hg-main { background: color-mix(in srgb, oklch(0.68 0.14 75) 14%, transparent); }
.hg-readout {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
  font: 12px/1.5 ui-monospace, Menlo, Consolas, monospace;
}
.hg-chip {
  padding: 2px 10px;
  border-radius: 999px;
  font: 11px/1.5 ui-monospace, Menlo, Consolas, monospace;
  background: color-mix(in srgb, oklch(0.68 0.15 160) 26%, transparent);
}
.hg-code {
  margin: 0;
  padding: 6px 10px;
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  font: 12px/1.45 ui-monospace, Menlo, Consolas, monospace;
  white-space: pre-wrap;
}
.hg-hint { margin: 0; font-size: 12px; color: var(--text-dim); line-height: 1.45; }
@media (prefers-reduced-motion: reduce) {
  .hg-chip { transition: none; }
}
/* V27 画布下限(机制不限档位;V30 起双栏档舞台恒 842 ≥ 下限,可拖只在窄屏档出现):三栏示意页在手机档 294 宽的舞台里主栏只剩 62px,
   栏宽参数(--hg-side / --hg-aside)无从体现——多栏构图是本条的立论本身,舞台横向可拖,不压扁 */
.demo-stage { --stage-min-width: 600px; }
`;function v({entryId:o,schema:i,locale:l}){const r=p(l),s=h(o,i),[t,c]=n.useState(()=>s.get("layout"));n.useEffect(()=>s.subscribe(()=>{c(s.get("layout"))}),[s]);const a=d[t]??d["desktop-left"];return e.jsx(g,{entryId:o,schema:i,children:e.jsxs("div",{className:"hg-wrap",children:[e.jsxs("div",{className:"hg-page",style:{gridTemplateAreas:a.areas,gridTemplateColumns:a.cols,gridTemplateRows:a.rows},children:[e.jsxs("div",{className:"hg-cell hg-header",style:{gridArea:"header"},children:[e.jsx("b",{children:r("header 页头","header")}),e.jsx("span",{children:"grid-area: header"})]}),e.jsxs("div",{className:"hg-cell hg-side",style:{gridArea:"side"},children:[e.jsx("b",{children:r("side 侧栏","side")}),e.jsx("span",{children:"grid-area: side · var(--hg-side)"})]}),e.jsxs("div",{className:"hg-cell hg-main",style:{gridArea:"main"},children:[e.jsx("b",{children:r("main 主栏","main")}),e.jsx("span",{children:r("grid-area: main · 1fr 吃下剩余空间 The main column takes the rest.","grid-area: main · 1fr takes the rest")})]}),e.jsxs("div",{className:"hg-cell hg-footer",style:{gridArea:"footer"},children:[e.jsx("b",{children:r("footer 页脚","footer")}),e.jsx("span",{children:"grid-area: footer"})]})]}),e.jsxs("div",{className:"hg-readout","aria-live":"polite",children:[e.jsxs("span",{children:["layout = ",t]}),e.jsx("span",{className:"hg-chip",children:r(a.label,a.en)})]}),e.jsx("pre",{className:"hg-code","aria-label":r("当前 grid-template-areas 声明 the active grid-template-areas declaration","the active grid-template-areas declaration"),children:`grid-template-areas:
  ${a.areas.split(`
`).join(`
  `)};
grid-template-columns: ${a.cols};
grid-template-rows: ${a.rows};`}),e.jsx("p",{className:"hg-hint",children:r("切换三档:DOM 一个字都没动,只有 areas 字符串在变——同名 token(header/side/main/footer)合并为命名区域,成员用 grid-area 入座。 Switch the modes: the DOM never changes, only the areas string does — same-name tokens (header/side/main/footer) merge into named areas and members sit via grid-area. 注意 DOM 顺序恒为 header → side → main → footer,读屏顺序不随视觉重排(WCAG 1.3.2)。 The DOM order stays header → side → main → footer; screen-reader order never follows the visual re-order (WCAG 1.3.2).","Switch the modes: the DOM never changes, only the areas string does — same-name tokens (header/side/main/footer) merge into named areas and members sit via grid-area. The DOM order stays header → side → main → footer; screen-reader order never follows the visual re-order (WCAG 1.3.2).")}),e.jsx("style",{children:m})]})})}export{v as default};
