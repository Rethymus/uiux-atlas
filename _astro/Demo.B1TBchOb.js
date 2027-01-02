import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{D as x,d as u}from"./DemoStage.Dx5wmvI7.js";import{g as f}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const b=`
.demo-stage {
  --sw-ratio: 1.414;
  --sw-accent: #e30613;
}
.sw-scene {
  --sw-base: 15px;
  position: absolute;
  inset: 0;
  padding: 24px 0 0; /* 顶部安全区:海报下移,meta 行避开左上铭牌 */
  display: flex;
  align-items: center;
  justify-content: center;
  background: oklch(0.94 0.01 260);
  color: #111;
}
.sw-poster {
  position: relative;
  width: min(430px, calc(100% - 32px));
  aspect-ratio: 4 / 5;
  max-height: calc(100% - 8px);
  background: #fff;
  box-shadow: 0 10px 30px oklch(0 0 / 0.12);
  padding: 20px 22px;
  display: grid;
  gap: 12px;
  grid-template-rows: auto auto 1fr auto;
  overflow: hidden;
  animation: sw-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
  font-family: "Helvetica Neue", Helvetica, Arial, "Inter", system-ui, sans-serif;
}
/* 栅格叠层(装饰):N 列红色半透明条纹,列数与海报内联同步 */
.sw-overlay {
  position: absolute;
  inset: 20px 22px;
  display: none;
  pointer-events: none;
  gap: 12px;
}
.sw-scene[data-grid="on"] .sw-overlay { display: grid; }
.sw-overlay i { background: oklch(0.55 0.23 25 / 0.13); border-left: 1px solid oklch(0.55 0.23 25 / 0.35); }
.sw-meta {
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  font-size: 10.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.sw-title {
  margin: 0;
  grid-column: 1 / -1;
  align-self: end;
  /* 比例式字号,56px 封顶:标题整词成行,不产生孤字断行 */
  font-size: min(calc(var(--sw-base) * var(--sw-ratio) * var(--sw-ratio) * var(--sw-ratio) * var(--sw-ratio)), 56px);
  line-height: 0.98;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}
.sw-accentbar {
  height: calc(var(--sw-base) * 0.6);
  background: var(--sw-accent);
}
.sw-kicker {
  align-self: center;
  font-size: calc(var(--sw-base) * var(--sw-ratio));
  font-weight: 500;
  color: var(--sw-accent);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.sw-photo {
  background: linear-gradient(160deg, oklch(0.4 0.04 240), oklch(0.55 0.05 220) 58%, oklch(0.32 0.04 250));
  min-height: 0;
  position: relative;
}
.sw-caption {
  position: absolute;
  left: 0;
  bottom: 0;
  padding: 4px 8px;
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: oklch(0.97 0 0);
  background: oklch(0 0 / 0.55);
}
.sw-body {
  font-size: var(--sw-base);
  line-height: 1.5;
  align-content: start;
  min-width: 0;
}
.sw-body p { margin: 0 0 0.9em; }
.sw-body p:first-child { font-weight: 600; }
.sw-foot {
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-top: 2px solid #111;
  padding-top: 8px;
  font-size: 10.5px;
  letter-spacing: 0.06em; /* 收紧字距:左右两段一行放下,不换行不溢出 */
  text-transform: uppercase;
}
.sw-foot span, .sw-foot strong { white-space: nowrap; }
.sw-foot strong { color: var(--sw-accent); font-size: calc(var(--sw-base) * var(--sw-ratio) * var(--sw-ratio)); }
.sw-toggle {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  background: oklch(1 0 0 / 0.85);
  border: 1px solid oklch(0 0 / 0.15);
}
@media (max-width: 480px) {
  .sw-toggle { top: auto; bottom: 12px; left: 12px; right: auto; }
  .sw-title { font-size: calc(var(--sw-base) * var(--sw-ratio) * var(--sw-ratio) * var(--sw-ratio)); }
}
.sw-toggle button {
  border: 0;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: #111;
  background: transparent;
}
.sw-toggle button[aria-pressed="true"] { background: var(--sw-accent); color: #fff; }
.sw-toggle button:focus-visible { outline: 2px solid #111; outline-offset: 2px; }
@keyframes sw-in {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  .sw-poster { animation: none; }
}
`;function C({entryId:i,schema:n,locale:p}){const a=u(p),t=f(i,n),[d,g]=r.useState(()=>t.get("cols")),[o,m]=r.useState(()=>t.get("grid"));r.useEffect(()=>t.subscribe(()=>{g(t.get("cols")),m(t.get("grid"))}),[t]);const s=Math.max(2,Math.min(8,Math.round(d))),l=Math.max(1,Math.floor(s/2)),h=Math.max(1,s-l),c=`repeat(${s}, minmax(0, 1fr))`;return e.jsxs(x,{entryId:i,schema:n,children:[e.jsxs("div",{className:"sw-scene","data-grid":o,children:[e.jsxs("div",{className:"sw-poster",style:{gridTemplateColumns:c},children:[e.jsxs("div",{className:"sw-meta","aria-hidden":"true",children:[e.jsx("span",{children:"Gestaltung · Nr. 06"}),e.jsx("span",{children:"1959 / Zürich"})]}),e.jsxs("h1",{className:"sw-title",children:["Die neue",e.jsx("br",{}),"Gestaltung"]}),e.jsx("div",{className:"sw-accentbar",style:{gridColumn:`1 / span ${Math.max(1,Math.round(s/3))}`},"aria-hidden":"true"}),e.jsx("div",{className:"sw-kicker",style:{gridColumn:`${Math.max(1,Math.round(s/3))+1} / -1`},children:"Grid & Type"}),e.jsx("div",{className:"sw-photo",style:{gridColumn:`1 / span ${l}`},children:e.jsx("span",{className:"sw-caption",children:"Fig. 01 — Objektiv"})}),e.jsxs("div",{className:"sw-body",style:{gridColumn:`span ${h}`},children:[e.jsx("p",{children:a("数学网格是信息结构手段 / The grid is a device for information structure.","The grid is a device for information structure.")}),e.jsx("p",{children:a("层级只靠尺寸、字重与位置建立——齐左不齐右,非对称但平衡;唯一的强调色只出现在结构处。","Hierarchy by size, weight and position alone—flush left, ragged right, asymmetric yet balanced; the single accent appears only at structure.")})]}),e.jsxs("div",{className:"sw-foot",children:[e.jsx("span",{children:"Müller-Brockmann Nachfolge"}),e.jsxs("strong",{children:[s," columns"]})]}),e.jsx("div",{className:"sw-overlay",style:{gridTemplateColumns:c},"aria-hidden":"true",children:Array.from({length:s},(v,w)=>e.jsx("i",{},w))})]}),e.jsx("div",{className:"sw-toggle",role:"group","aria-label":a("栅格叠层 Grid overlay switcher","Grid overlay switcher"),children:e.jsx("button",{type:"button","aria-pressed":o==="on",onClick:()=>t.set("grid",o==="on"?"off":"on"),children:a("栅格 Grid","Grid")})})]}),e.jsx("style",{children:b})]})}export{C as default};
