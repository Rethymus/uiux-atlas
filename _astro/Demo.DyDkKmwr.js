import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as f}from"./index.DLkBFFtG.js";import{g as y}from"./color.wuk2HjYX.js";import{D as M,d as N}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const D=`
.gm-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 5px; padding: 30px 14px 10px; overflow: hidden; }
.gm-model {
  border: 1px solid var(--border); border-radius: 10px; background: var(--surface);
  padding: 8px; min-height: 0;
}
.gm-model svg { width: 100%; height: auto; display: block; }
.gm-formulas { display: flex; flex-direction: column; gap: 3px; }
.gm-formulas code {
  font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.gm-formulas code b { color: var(--text); font-weight: 600; }
.gm-warn { color: oklch(0.55 0.19 25); }
.gm-foot { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 11px; color: var(--text-faint); font-variant-numeric: tabular-nums; }
.gm-tag { padding: 1px 8px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.gm-stage { animation: gm-in 0.4s ease-out both; }
@keyframes gm-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .gm-stage { animation: none; } }
`,g=110;function S({entryId:x,schema:p,locale:j}){const o=N(j),a=y(x,p),u=()=>({container:a.get("container"),columns:a.get("columns"),gap:a.get("gap"),minCol:a.get("minCol")}),[b,v]=f.useState(u);f.useEffect(()=>a.subscribe(()=>{v(u())}),[a]);const{container:s,columns:r,gap:t,minCol:n}=b,i=(s-(r-1)*t)/r,h=i<=0,d=Math.max(1,Math.floor((s+t)/(n+t))),w=(s-(d-1)*t)/d,c=Math.max(0,i),k=Array.from({length:r},(l,m)=>m*(c+t));return e.jsx(M,{entryId:x,schema:p,children:e.jsxs("div",{className:"gm-stage",children:[e.jsx("div",{className:"gm-model","aria-hidden":"true",children:e.jsx("svg",{viewBox:`0 0 ${s} ${g}`,preserveAspectRatio:"xMidYMid meet",children:k.map((l,m)=>e.jsxs("g",{children:[e.jsx("rect",{x:l,y:14,width:c,height:g-28,rx:6,fill:"oklch(0.62 0.16 250 / 0.28)",stroke:"oklch(0.55 0.14 250)",strokeWidth:Math.max(1,s/900)}),r<=16&&e.jsx("text",{x:l+c/2,y:g/2+4,textAnchor:"middle",fontSize:Math.max(10,s/90),fill:"oklch(0.45 0.1 250)",children:Math.round(i*100)/100})]},m))})}),e.jsxs("div",{className:"gm-formulas",children:[e.jsxs("code",{children:["colW = (",s," − (",r,"−1)×",t,") / ",r," = ",e.jsx("b",{children:h?o("塌陷 ≤ 0","collapsed ≤ 0"):(Math.round(i*100)/100).toFixed(2)+"px"}),h&&e.jsx("span",{className:"gm-warn",children:o("(槽过宽:/ gutter too wide)","(gutter too wide)")})]}),e.jsxs("code",{children:["auto-fit ⌊(",s,"+",t,")/(",n,"+",t,")⌋ = ",e.jsxs("b",{children:[d," ",o("列 / columns","columns")]})," → ",o("实宽 realized","realized")," ",e.jsxs("b",{children:[(Math.round(w*100)/100).toFixed(2),"px"]})]})]}),e.jsxs("div",{className:"gm-foot",children:[e.jsxs("span",{className:"gm-tag",children:["C = ",s,"px",o("(TDesign/Ant 画板默认 1440)"," (TDesign/Ant default 1440)")]}),e.jsxs("span",{className:"gm-tag",children:["gap = ",t,"px",o("(TDesign 官方固定槽)"," (TDesign fixed gutter)")]}),e.jsxs("span",{className:"gm-tag",children:["minmax(",n,"px, 1fr)"]}),e.jsx("span",{className:"gm-tag",children:o("subgrid:卡片行 = 父网格行","subgrid: card rows = parent grid rows")})]}),e.jsx("style",{children:D})]})})}export{S as default};
