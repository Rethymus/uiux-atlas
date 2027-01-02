import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as l}from"./index.DLkBFFtG.js";import{D as h,d as f}from"./DemoStage.Dx5wmvI7.js";import{g as x}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const y=`
.demo-stage {
  --min-space: 8px;
  --min-accent: #2563eb;
}
.min-scene {
  position: absolute;
  inset: 0;
  overflow-y: auto;
  display: flex;
  justify-content: center;
  background: #fafaf9;   /* --bg,调研 token */
  color: #1c1917;        /* --ink,调研 token */
  animation: min-in 0.4s ease-out both;
}
.min-page {
  width: min(65ch, calc(100% - 48px));
  padding: calc(var(--min-space) * 5) 0;
}
.min-eyebrow {
  margin: 0 0 calc(var(--min-space) * 3);
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #57534e;        /* --ink-muted,调研 token */
}
.min-h1 { margin: 0 0 calc(var(--min-space) * 4); font-weight: 600; line-height: 1.15; letter-spacing: -0.01em; }
.min-body {
  margin: 0 0 calc(var(--min-space) * 5);
  font-size: 16px;
  line-height: 1.6;
  color: #57534e;
}
.min-cta {
  display: inline-block;
  border: 0;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
  background: var(--min-accent);
  padding: calc(var(--min-space) * 1.5) calc(var(--min-space) * 3);
  border-radius: var(--min-space);
  transition: filter 0.12s ease;
}
.min-cta:hover { filter: brightness(0.96); }
.min-cta:focus-visible { outline: 2px solid var(--min-accent); outline-offset: 2px; }
.min-divider { border: 0; border-top: 1px solid #f0efec; margin: calc(var(--min-space) * 6) 0; }  /* --surface,调研 token */
.min-scale { display: grid; gap: calc(var(--min-space) * 2); }
.min-scale-row { display: flex; align-items: baseline; gap: calc(var(--min-space) * 2); }
.min-scale-label {
  flex: 0 0 108px;
  font-family: ui-monospace, "JetBrains Mono", "Courier New", monospace;
  font-size: 11px;
  color: #57534e;
}
.min-scale-sample { color: #1c1917; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@keyframes min-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .min-scene { animation: none; }
  .min-cta { transition: none; }
}
`;function k({entryId:o,schema:r,locale:p}){const n=f(p),t=x(o,r),[s,d]=l.useState(()=>t.get("ratio"));l.useEffect(()=>t.subscribe(()=>{d(t.get("ratio"))}),[t]);const a=16,m=[{key:"caption",zh:"辅助说明",en:"Caption",size:a/s},{key:"body",zh:"正文",en:"Body",size:a},{key:"h3",zh:"小标题",en:"H3",size:a*s},{key:"h2",zh:"节标题",en:"H2",size:a*s*s},{key:"h1",zh:"主标题",en:"H1",size:a*s*s*s}],c=i=>`${(Math.round(i*10)/10).toFixed(1)}px`;return e.jsxs(h,{entryId:o,schema:r,children:[e.jsx("div",{className:"min-scene",children:e.jsxs("div",{className:"min-page",children:[e.jsx("p",{className:"min-eyebrow",children:n("Minimal · 基线 Baseline","Minimal · baseline")}),e.jsx("h1",{className:"min-h1",style:{fontSize:c(m[4].size)},children:n("一个想法一个屏幕 One idea, one screen","One idea, one screen")}),e.jsx("p",{className:"min-body",children:n("留白即设计系统:层级靠字阶与间距刻度,不靠边框与卡片。 Whitespace is the design system — hierarchy comes from the type scale and spacing steps, not borders.","Whitespace is the design system — hierarchy comes from the type scale and spacing steps, not borders.")}),e.jsx("button",{type:"button",className:"min-cta",children:n("开始使用 Get started","Get started")}),e.jsx("hr",{className:"min-divider"}),e.jsx("div",{className:"min-scale","aria-label":n("字阶标本 Type-scale specimen","Type-scale specimen"),children:m.map(i=>e.jsxs("div",{className:"min-scale-row",children:[e.jsxs("span",{className:"min-scale-label",children:[i.en," · ",c(i.size)]}),e.jsx("span",{className:"min-scale-sample",style:{fontSize:c(i.size)},children:n(i.zh,i.en)})]},i.key))})]})}),e.jsx("style",{children:y})]})}export{k as default};
