import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g}from"./color.wuk2HjYX.js";import{D as c}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const p=[{n:"01",len:2},{n:"02",len:4},{n:"03",len:1},{n:"04",len:3},{n:"05",len:5},{n:"06",len:2},{n:"07",len:1},{n:"08",len:4},{n:"09",len:3},{n:"10",len:2}],d="不等高条目 Uneven item. ",m=`
.gl-wrap { width: 100%; display: flex; flex-direction: column; gap: 8px; }
.gl-toolbar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.gl-chip {
  padding: 2px 10px;
  border-radius: 999px;
  font: 11px/1.5 ui-monospace, Menlo, Consolas, monospace;
  transition: background-color 0.25s ease;
}
.gl-chip-native { background: color-mix(in srgb, oklch(0.68 0.15 160) 30%, transparent); }
.gl-chip-fallback { background: color-mix(in srgb, oklch(0.68 0.14 75) 30%, transparent); }
.gl-chip-cols { background: color-mix(in srgb, oklch(0.66 0.13 250) 28%, transparent); }
.gl-wall {
  display: grid;         /* 回退:所有浏览器(规范推荐双写) */
  display: grid-lanes;   /* Safari 26.4+ / Firefox Nightly */
  grid-template-columns: repeat(auto-fill, minmax(var(--gl-min), 1fr));
  gap: var(--gl-gap);
  /* 舞台 512px 装不下 10 张不等高卡:给固定可视窗口,窗口内可滚动 */
  max-height: 294px;
  min-height: 0;
  overflow-y: auto;
}
.gl-wall[data-engine="columns"] {
  display: block;
  columns: auto var(--gl-min);
  column-gap: var(--gl-gap);
}
.gl-card {
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 6%, transparent);
  padding: 4px 9px;
}
.gl-wall[data-engine="columns"] .gl-card {
  break-inside: avoid;   /* 多列兜底:防止卡片被拦腰截断 */
  margin-bottom: var(--gl-gap);
}
.gl-card b { display: block; font-size: 12px; margin: 0 0 2px; }
.gl-card span { font-size: 12px; line-height: 1.35; color: var(--text-dim); }
.gl-readout {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
  font: 12px/1.5 ui-monospace, Menlo, Consolas, monospace;
}
.gl-code {
  margin: 0;
  flex: 1.15;
  min-width: 0;
  padding: 6px 10px;
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  font: 12px/1.5 ui-monospace, Menlo, Consolas, monospace;
  white-space: pre-wrap;
}
.gl-bottom { display: flex; gap: 10px; align-items: flex-start; }
.gl-hint { margin: 0; flex: 1; min-width: 0; font-size: 11.5px; color: var(--text-dim); line-height: 1.4; }
@media (max-width: 640px) {
  .gl-bottom { flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) {
  .gl-chip { transition: none; }
}
`;function v({entryId:r,schema:o}){const l=g(r,o),[a,t]=s.useState(()=>l.get("engine"));s.useEffect(()=>l.subscribe(()=>{t(l.get("engine"))}),[l]);const n=typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("display","grid-lanes"):!1;return e.jsx(c,{entryId:r,schema:o,children:e.jsxs("div",{className:"gl-wrap",children:[e.jsxs("div",{className:"gl-readout","aria-live":"polite",children:[e.jsxs("span",{children:["engine = ",a]}),e.jsx("span",{className:`gl-chip ${a==="columns"?"gl-chip-cols":n?"gl-chip-native":"gl-chip-fallback"}`,children:a==="columns"?"columns 多列兜底(全平台)":n?"本浏览器原生支持 grid-lanes → 泳道排布":"本浏览器未实现 grid-lanes → 回退普通网格"})]}),e.jsx("div",{className:"gl-wall","data-engine":a,tabIndex:0,"aria-label":"条目墙 demo items wall",children:p.map(i=>e.jsxs("div",{className:"gl-card",children:[e.jsxs("b",{children:["条目 ",i.n]}),e.jsx("span",{children:d.repeat(i.len)})]},i.n))}),e.jsxs("div",{className:"gl-bottom",children:[e.jsx("pre",{className:"gl-code","aria-label":"当前生效的声明 active declarations",children:a==="columns"?`.gl-wall { display: block; columns: auto var(--gl-min); column-gap: var(--gl-gap); }
.gl-card { break-inside: avoid; margin-bottom: var(--gl-gap); }`:`.gl-wall {
  display: grid;         /* 回退:所有浏览器 */
  display: grid-lanes;   /* Safari 26.4+ / Firefox Nightly */
  grid-template-columns: repeat(auto-fill, minmax(var(--gl-min), 1fr));
  gap: var(--gl-gap);
}`}),e.jsxs("p",{className:"gl-hint",children:[a==="grid-lanes"&&!n?"当前浏览器未实现 grid-lanes,双写声明回退普通网格:不等高条目按行带对齐,同一行被最高条目拖累——行带错位正是泳道布局要解决的问题。Safari 26.4+ / Firefox Nightly 将呈现「条目进入剩余空间最多的列」的泳道排布。":a==="grid-lanes"&&n?"本浏览器原生支持 grid-lanes:条目逐个放入列轨道、自动进入剩余空间最多的列,另一轴依次堆叠——无行带错位。":"columns 多列是全平台可用的兜底:内容沿列流动、卡片 break-inside: avoid 防截断;注意顺序按列排布(自上而下再换列),不适合按行序阅读的内容。",a==="grid-lanes"&&!n?" This browser lacks grid-lanes, so the dual write falls back to a plain grid: uneven items align in row bands dragged by the tallest sibling — the very problem lanes solve. Safari 26.4+ / Firefox Nightly will place each item into the column with the most remaining space.":a==="grid-lanes"&&n?" This browser natively supports grid-lanes: items drop into tracks one by one, entering the column with the most remaining space — no row-band misalignment.":" The columns multi-column fallback works everywhere: content flows down columns with break-inside: avoid; note the order runs down each column, unfit for row-order reading."]})]}),e.jsx("style",{children:m})]})})}export{v as default};
