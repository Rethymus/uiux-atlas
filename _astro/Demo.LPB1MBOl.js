import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{D as j,d as f}from"./DemoStage.Dx5wmvI7.js";import{g as v}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const u=`
.icon-scene {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  padding: 8px 12px;
}
.icon-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(60px, 1fr));
  gap: 10px 8px;
  width: min(440px, 100%);
}
.icon-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 4px 8px;
  border-radius: 8px;
  min-width: 0;
}
.icon-tile:hover { background: rgba(0, 0, 0, 0.04); }
/* 尺寸与线宽经 CSS 变量注入(--icon-size/--icon-stroke-width);
   stroke-width 是 SVG 继承属性,设在 <svg> 上即可传导到全部子形状 */
.ic {
  width: var(--icon-size, 14px);
  height: var(--icon-size, 14px);
  stroke-width: var(--icon-stroke-width, 2);
  color: rgba(0, 0, 0, 0.88);
  flex: none;
  overflow: visible;
}
.icon-scene[data-icon-color="accent"] .ic { color: #1677ff; }
.icon-scene[data-icon-color="danger"] .ic { color: #ff4d4f; }
.icon-tile-label {
  font-size: 12px;
  line-height: 1.6667;
  color: var(--text-dim);
  white-space: nowrap;
}
/* 行内用法:antd 图标注入 width/height=1em,与文字天然等高对齐 */
.icon-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--text);
}
.icon-inline .ic { width: 1em; height: 1em; }
.icon-inline small { color: var(--text-dim); font-size: 12px; }
.icon-readout {
  font-family: var(--font-mono, monospace);
  font-size: 12px;
  color: var(--text-dim);
  text-align: center;
  overflow-wrap: anywhere;
}
/* V27 窄屏档(≤640px):5 列轨道最小 60px(5×60+间距 = 332px)装不进 360 档 220px 的网格盒,
   第 4 列压线伸出舞台 2–3px、第 5 列整列落在舞台外被裁——改 4 列自适应轨道收回容器内,
   标签允许折行(双语标签换行为「中文 / English」)。桌面档(≥641px)仍为 5 列 */
@media (max-width: 640px) {
  .icon-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .icon-tile-label { white-space: normal; }
}
`,w=a=>[{name:"home",label:a("首页 Home","Home"),art:e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M3 11.5 12 4l9 7.5"}),e.jsx("path",{d:"M5 10v10h14V10"}),e.jsx("path",{d:"M10 20v-5h4v5"})]})},{name:"search",label:a("搜索 Search","Search"),art:e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"11",cy:"11",r:"7"}),e.jsx("path",{d:"m16.5 16.5 4.5 4.5"})]})},{name:"heart",label:a("收藏 Heart","Heart"),art:e.jsx("path",{d:"M12 20C8 17 4 13.6 4 9.8 4 7.2 6 5 8.6 5c1.4 0 2.7.6 3.4 1.7C12.7 5.6 14 5 15.4 5 18 5 20 7.2 20 9.8c0 3.8-4 7.2-8 10.2z"})},{name:"star",label:a("星标 Star","Star"),art:e.jsx("polygon",{points:"12,3.5 14.6,8.9 20.5,9.6 16.2,13.7 17.3,19.5 12,16.6 6.7,19.5 7.8,13.7 3.5,9.6 9.4,8.9"})},{name:"bell",label:a("通知 Bell","Bell"),art:e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M18 9a6 6 0 1 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9z"}),e.jsx("path",{d:"M10.3 20a2 2 0 0 0 3.4 0"})]})},{name:"trash",label:a("删除 Trash","Trash"),art:e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M4 7h16"}),e.jsx("path",{d:"M9 7V5h6v2"}),e.jsx("path",{d:"m6.5 7 1 13h9l1-13"}),e.jsx("path",{d:"M10 11v6"}),e.jsx("path",{d:"M14 11v6"})]})},{name:"download",label:a("下载 Download","Download"),art:e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M21 15v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3"}),e.jsx("path",{d:"m7 10 5 5 5-5"}),e.jsx("path",{d:"M12 15V3"})]})},{name:"user",label:a("用户 User","User"),art:e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"12",cy:"8",r:"4"}),e.jsx("path",{d:"M4.5 20.5c0-3.8 3.4-6 7.5-6s7.5 2.2 7.5 6"})]})},{name:"plus",label:a("新建 Plus","Plus"),art:e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M12 5v14"}),e.jsx("path",{d:"M5 12h14"})]})},{name:"arrow-right",label:a("前进 Arrow","Arrow"),art:e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M4 12h15"}),e.jsx("path",{d:"m13 6 6 6-6 6"})]})}];function c({art:a}){return e.jsx("svg",{className:"ic",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:a})}function F({entryId:a,schema:s,locale:d}){const n=f(d),t=v(a,s),o=w(n),[l,x]=i.useState(()=>t.get("color")),[h,p]=i.useState(()=>t.get("size")),[m,g]=i.useState(()=>t.get("strokeWidth"));return i.useEffect(()=>t.subscribe(()=>{x(t.get("color")),p(t.get("size")),g(t.get("strokeWidth"))}),[t]),e.jsxs(j,{entryId:a,schema:s,children:[e.jsxs("div",{className:"icon-scene","data-icon-color":l,children:[e.jsx("div",{className:"icon-grid",children:o.map(r=>e.jsxs("div",{className:"icon-tile",children:[e.jsx(c,{art:r.art}),e.jsx("span",{className:"icon-tile-label",children:r.label})]},r.name))}),e.jsxs("div",{className:"icon-inline",children:[e.jsx(c,{art:o[0].art}),n("行内用法:1em 与文字等高","Inline: 1em matches text height"),e.jsx("small",{children:"inline 1em"})]}),e.jsxs("div",{className:"icon-readout","aria-live":"polite",children:["size=",h,"px · strokeWidth=",m," · color=",l]})]}),e.jsx("style",{children:u})]})}export{F as default};
