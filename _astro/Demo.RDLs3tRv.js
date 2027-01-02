import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as l}from"./index.DLkBFFtG.js";import{g as v}from"./color.wuk2HjYX.js";import{D as j,d as N}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const x=16,S=[{name:"3xs",mult:.25},{name:"2xs",mult:.5},{name:"xs",mult:.75},{name:"s",mult:1},{name:"m",mult:1.5},{name:"l",mult:2},{name:"xl",mult:3},{name:"2xl",mult:4},{name:"3xl",mult:6}],c=a=>Number(a.toFixed(4));function y(a){const i=a.minViewport/x,n=a.maxViewport/x-i;return S.map(r=>{const o=a.minSpace*r.mult,p=a.maxSpace*r.mult,m=n>0?(p-o)/n:0,t=o-m*i;return{name:r.name,min:o,max:p,slope:m,inter:t}})}function g(a){return`clamp(${c(a.min)}rem, ${c(a.inter)}rem + ${c(a.slope*100)}vw, ${c(a.max)}rem)`}function d(a,i){return Math.max(a.min,Math.min(a.inter+a.slope*(i/x),a.max))*x}const C=`
.fsp-wrap { width: 100%; display: flex; flex-direction: column; gap: 8px; padding-top: 10px; }
.fsp-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 10px;
  align-items: stretch;
}
.fsp-code {
  margin: 0;
  padding: 6px 12px;
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  font: 11px/1.5 ui-monospace, "Cascadia Code", Menlo, Consolas, monospace;
  white-space: pre;
  overflow-x: auto;
}
.fsp-bars {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px 10px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 10px;
  justify-content: space-between;
}
.fsp-bar-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.fsp-token {
  flex: none;
  width: 86px;
  white-space: nowrap;
  font: 11px/1.4 ui-monospace, Menlo, Consolas, monospace;
  color: var(--text-dim);
}
.fsp-bar {
  height: 10px;
  border-radius: 3px;
  background: linear-gradient(90deg, color-mix(in srgb, currentColor 55%, transparent), color-mix(in srgb, currentColor 30%, transparent));
  flex: 0 1 auto; /* 可收缩:最宽档在窄列里整体等比缩,读数不被挤出 */
}
.fsp-val {
  font: 10px/1.3 ui-monospace, Menlo, Consolas, monospace;
  color: var(--text-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fsp-sample {
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 12px;
  padding: var(--space-l);
  display: flex;
  gap: var(--space-m);
  flex-wrap: wrap;
  align-items: center;
}
.fsp-chip {
  border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
  border-radius: 999px;
  padding: var(--space-2xs) var(--space-s);
  font-size: 13px;
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.fsp-chip strong { font-size: 15px; }
.fsp-sim { display: flex; align-items: center; gap: 10px; font-size: 11.5px; }
.fsp-sim input { flex: 1; min-width: 0; }
.fsp-hint { margin: 0; font-size: 11.5px; color: var(--text-dim); line-height: 1.4; columns: 2; column-gap: 16px; }
/* V27 手机档:代码块与条形读数左右并排时各只有 ~100px——代码块只看得到「--space-3xs: clamp(」,条形与数值整列看不见,
   说明段的两栏各 ~100px(门禁不报:代码块自己横向可滚、数值是省略号)。改单列:代码块可折行,读数行 = 令牌名 | (条形 / 数值),说明段单栏 */
@media (max-width: 640px) {
  .fsp-grid { grid-template-columns: minmax(0, 1fr); }
  .fsp-code { white-space: pre-wrap; overflow-wrap: anywhere; }
  .fsp-bar-row { display: grid; grid-template-columns: 86px minmax(0, 1fr); gap: 2px 8px; align-items: center; }
  .fsp-bar { grid-column: 2; justify-self: start; flex: none; }
  .fsp-val { grid-column: 2; white-space: normal; overflow: visible; text-overflow: clip; }
  .fsp-hint { columns: 1; }
}
`;function M({entryId:a,schema:i,locale:f}){const n=N(f),r=v(a,i),o=()=>y({minViewport:r.get("minViewport"),maxViewport:r.get("maxViewport"),minSpace:r.get("minSpace"),maxSpace:r.get("maxSpace")}),[p,m]=l.useState(o),[t,w]=l.useState(768),u=l.useRef(null);l.useEffect(()=>r.subscribe(()=>m(o())),[r]),l.useEffect(()=>{const s=u.current;if(s)for(const h of p)s.style.setProperty(`--space-${h.name}`,g(h))},[p]);const b=Math.max(...p.map(s=>d(s,t)));return e.jsxs(j,{entryId:a,schema:i,children:[e.jsxs("div",{className:"fsp-wrap",children:[e.jsxs("div",{className:"fsp-grid",children:[e.jsx("pre",{className:"fsp-code",role:"group",tabIndex:0,"aria-label":n("生成的 clamp 代码 generated clamp code","Generated clamp code"),children:p.map(s=>`--space-${s.name}: ${g(s)};`).join(`
`)}),e.jsx("div",{className:"fsp-bars","aria-label":n("各间距令牌在模拟视口下的实际宽度 token widths at simulated viewport","token widths at simulated viewport"),children:p.map(s=>e.jsxs("div",{className:"fsp-bar-row",children:[e.jsxs("span",{className:"fsp-token",children:["--space-",s.name]}),e.jsx("span",{className:"fsp-bar",style:{width:`${d(s,t)/b*100}%`,minWidth:2},role:"img","aria-label":`--space-${s.name} = ${d(s,t).toFixed(1)}px`}),e.jsxs("span",{className:"fsp-val",children:[d(s,t).toFixed(1),"px @",t,"px"]})]},s.name))})]}),e.jsxs("div",{className:"fsp-sample",ref:u,children:[e.jsxs("span",{className:"fsp-chip",children:[e.jsx("strong",{children:"padding --space-l"})," ",n("卡片内边距 card padding","card padding")]}),e.jsx("span",{className:"fsp-chip",children:"gap --space-m"}),e.jsx("span",{className:"fsp-chip",children:"chip --space-2xs / --space-s"})]}),e.jsxs("label",{className:"fsp-sim",children:[e.jsxs("span",{children:[n("模拟视口宽度 Simulated viewport","Simulated viewport")," ",e.jsxs("strong",{children:[t,"px"]})]}),e.jsx("input",{type:"range",min:320,max:1920,step:1,value:t,"aria-label":n("模拟视口宽度 Simulated viewport width","Simulated viewport width"),onChange:s=>w(Number(s.target.value))})]}),e.jsx("p",{className:"fsp-hint",children:n("条形图与数值按同一 clamp 公式在模拟视口宽度下换算;样例卡片的 padding/gap 用真实 clamp() 变量驱动,缩放浏览器窗口即可看到留白呼吸。 Bars and values are computed with the same clamp formula at the simulated width; the sample card's padding/gap ride the real clamp() variables — resize the browser and watch the whitespace breathe.","Bars and values are computed with the same clamp formula at the simulated width; the sample card's padding/gap ride the real clamp() variables — resize the browser and watch the whitespace breathe.")})]}),e.jsx("style",{children:C})]})}export{M as default};
