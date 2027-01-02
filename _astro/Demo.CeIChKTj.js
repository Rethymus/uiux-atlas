import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as g}from"./index.DLkBFFtG.js";import{g as v}from"./color.wuk2HjYX.js";import{D as $,d as w}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const N=`
.ig-scene {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 12px;
}
.ig-canvas-wrap { position: relative; }
.ig-svg {
  display: block;
  width: min(256px, calc(100vw - 96px));
  height: auto;
  background: #f1f5f9;
  border-radius: 14px;
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.08), 0 8px 24px rgba(15, 23, 42, 0.12);
}
.ig-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 14px;
  max-width: 440px;
  font-size: 12px;
  color: var(--text-dim);
}
.ig-legend span { display: inline-flex; align-items: center; gap: 6px; }
.ig-chip { width: 16px; height: 3px; border-radius: 2px; display: inline-block; }
.ig-readout {
  font-family: var(--font-mono, monospace);
  font-size: 12px;
  line-height: 1.8;
  color: var(--text-dim);
  text-align: center;
  max-width: 460px;
}
.ig-tag { display: inline-block; margin-left: 4px; padding: 1px 8px; border-radius: 999px; font-size: 11px; }
.ig-tag-official { background: rgba(22, 163, 74, 0.14); color: light-dark(color-mix(in srgb, var(--ok) 80%, black), var(--ok)); }
.ig-tag-derived { background: rgba(234, 88, 12, 0.12); color: light-dark(#c2410c, color-mix(in srgb, #ea580c 85%, white)); }
`,n=.125;function E({entryId:x,schema:p,locale:h}){const r=w(h),l=v(x,p),[f,m]=g.useState(()=>Number(l.get("gridSize"))),[j,y]=g.useState(()=>l.get("padding"));g.useEffect(()=>l.subscribe(()=>{m(Number(l.get("gridSize"))),y(l.get("padding"))}),[l]);const i=f,t=j,a=i-t*2,s=Math.max(a-2,0),o=Math.max(a-4,0),k=i===24&&t===2,u=i===20&&t===2,b=i/24,d=[];for(let c=1;c<i;c++)d.push(e.jsx("line",{x1:c,y1:0,x2:c,y2:i},`v${c}`)),d.push(e.jsx("line",{x1:0,y1:c,x2:i,y2:c},`h${c}`));return e.jsxs($,{entryId:x,schema:p,children:[e.jsxs("div",{className:"ig-scene",children:[e.jsx("div",{className:"ig-canvas-wrap",children:e.jsxs("svg",{className:"ig-svg",width:i*8,height:i*8,viewBox:`0 0 ${i} ${i}`,role:"img","aria-label":r(`图标栅格 ${i} 乘 ${i},活动区 ${a} 乘 ${a},方形键程 ${s}`,`Icon grid ${i} by ${i}, live area ${a} by ${a}, square key shape ${s}`),children:[e.jsx("g",{stroke:"rgba(100, 116, 139, 0.35)",strokeWidth:n,children:d}),e.jsx("rect",{x:t,y:t,width:a,height:a,fill:"#ffffff"}),e.jsx("rect",{x:t,y:t,width:a,height:a,fill:"none",stroke:"#2563eb",strokeDasharray:`${n*3} ${n*2}`,strokeWidth:n*1.6}),e.jsxs("g",{fill:"none",strokeWidth:n*1.6,children:[e.jsx("rect",{x:(i-s)/2,y:(i-s)/2,width:s,height:s,stroke:"#ea580c"}),e.jsx("circle",{cx:i/2,cy:i/2,r:a/2,stroke:"#16a34a"}),e.jsx("rect",{x:(i-a)/2,y:(i-o)/2,width:a,height:o,stroke:"rgba(100, 116, 139, 0.85)",strokeDasharray:`${n*1.5} ${n*1.5}`}),e.jsx("rect",{x:(i-o)/2,y:(i-a)/2,width:o,height:a,stroke:"rgba(100, 116, 139, 0.85)",strokeDasharray:`${n*1.5} ${n*1.5}`})]}),e.jsxs("g",{transform:`scale(${b})`,fill:"none",stroke:"rgba(15, 23, 42, 0.75)",strokeWidth:.28,strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{x:"4.25",y:"4.25",width:"15.5",height:"15.5",rx:"2"}),e.jsx("circle",{cx:"9.2",cy:"9.6",r:"1.7"}),e.jsx("path",{d:"M4.9 17.1l4.4-4.4 3.1 3.1 3.5-3.5 3.6 3.6"})]})]})}),e.jsxs("div",{className:"ig-legend","aria-hidden":"true",children:[e.jsxs("span",{children:[e.jsx("i",{className:"ig-chip",style:{background:"#2563eb"}})," ",r("活动区 Live","Live area")," ",a,"×",a]}),e.jsxs("span",{children:[e.jsx("i",{className:"ig-chip",style:{background:"#ea580c"}})," ",r("方形键程","Square key shape")," ",s,"×",s]}),e.jsxs("span",{children:[e.jsx("i",{className:"ig-chip",style:{background:"#16a34a"}})," ",r("圆形键程","Circle key shape")," Ø",a]}),e.jsxs("span",{children:[e.jsx("i",{className:"ig-chip",style:{background:"rgba(100,116,139,0.85)"}})," ",r("长方形","Rectangle")," ",a,"×",o," / ",o,"×",a]}),e.jsxs("span",{children:[r("外框 = 修剪区","Outer frame = trim area")," ",i,"×",i," · padding ",t]})]}),e.jsxs("div",{className:"ig-readout","aria-live":"polite",children:["gridSize=",i," · padding=",t," → live ",a,"×",a," · square ",s,"×",s," · circle Ø",a," · rect ",a,"×",o,"/",o,"×",a,k?e.jsx("span",{className:"ig-tag ig-tag-official",children:r("Material 官方值(07 §2)","Material official values (07 §2)")}):u?e.jsx("span",{className:"ig-tag ig-tag-official",children:r("密集布局官方活动区 16×16;键程为推导","Dense layout: live area 16×16 official; key shapes derived")}):e.jsx("span",{className:"ig-tag ig-tag-derived",children:r("按 24 基准等比推导,官方未定义","Derived proportionally from the 24 grid; not defined officially")})]})]}),e.jsx("style",{children:N})]})}export{E as default};
