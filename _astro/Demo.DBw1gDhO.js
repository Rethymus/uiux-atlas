import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as d}from"./index.DLkBFFtG.js";import{g as f}from"./color.wuk2HjYX.js";import{D as h}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const b=`
.demo-stage {
  --gp-gap: 36px;
  --gp-inner: 10px;
}
.gp-field { position: absolute; inset: 0; }
.gp-board {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  display: flex;
  gap: var(--gp-gap);
  transition: gap 0.2s ease;
}
.gp-group {
  display: flex;
  gap: var(--gp-inner);
  padding: 0;
  border: 0;
  background: transparent;
  transition: gap 0.2s ease;
}
.gp-cell {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: oklch(0.52 0.1 250); /* 白字 5.5:1;原 L62 只有 3.6:1(V25) */
  color: #fff;
  font-size: 12px;
  font-weight: 650;
}
.gp-readout {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 168px;
  padding: 10px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  font-size: 12px;
  line-height: 1.7;
  font-variant-numeric: tabular-nums;
}
.gp-verdict[data-strong="true"] { color: var(--ok); }
.gp-verdict[data-strong="false"] { color: var(--danger); }
.gp-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 34%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
@media (max-width: 480px) {
  .gp-readout { display: none; }
  .gp-board { flex-direction: column; align-items: center; }
  .gp-group { flex-wrap: wrap; justify-content: center; }
}
@media (prefers-reduced-motion: reduce) {
  .gp-board, .gp-group { transition: none; }
}
`;function S({entryId:s,schema:i}){const r=f(s,i),[c,x]=d.useState(()=>r.get("layout"));d.useEffect(()=>r.subscribe(()=>{x(r.get("layout"))}),[r]);const a=c==="uniform",u=a?{gap:"var(--gp-inner)"}:{gap:"var(--gp-gap)"},m=a?{gap:"var(--gp-inner)"}:void 0,n=r.get("gap"),t=r.get("inner"),p=t>0?n/t:1/0,g=a?!1:n>=t*2;return e.jsx(h,{entryId:s,schema:i,children:e.jsxs("div",{className:"gp-field",children:[e.jsx("div",{className:"gp-board",style:u,children:[0,1,2].map(o=>e.jsx("div",{className:"gp-group",style:m,"aria-label":`组 ${o+1},4 个元素`,children:[0,1,2,3].map(l=>e.jsx("span",{className:"gp-cell",children:o*4+l+1},l))},o))}),e.jsxs("aside",{className:"gp-readout","aria-label":"间距读数 Spacing readout",children:[e.jsx("b",{children:"间距读数 Spacing"}),e.jsx("p",{style:{margin:0},children:a?e.jsxs(e.Fragment,{children:["均匀网格 uniform:全部等距",e.jsx("br",{}),"分组感知 ",e.jsx("span",{className:"gp-verdict","data-strong":"false",children:"无 none"})]}):e.jsxs(e.Fragment,{children:["组间 gap: ",n,"px",e.jsx("br",{}),"组内 inner: ",t,"px",e.jsx("br",{}),"比值 ratio: ",p===1/0?"∞":`${p.toFixed(1)} : 1`,e.jsx("br",{}),"分组感知"," ",e.jsx("span",{className:"gp-verdict","data-strong":g,children:g?"成立 strong":"崩解 weak"})]})})]}),e.jsx("p",{className:"gp-hint",children:"把 gap 拖小到等于 inner,三组退化成 12 个散点;切到 uniform 看阴性对照。 Drag gap down to equal inner and the groups dissolve; uniform is the negative control."}),e.jsx("style",{children:b})]})})}export{S as default};
