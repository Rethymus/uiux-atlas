import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as ee}from"./color.wuk2HjYX.js";import{D as te}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const $=24,F=96,se=`
.sz-stage {
  width: min(380px, calc(100% - 40px));
  padding: 20px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--border, rgba(15, 23, 42, 0.12));
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}
.sz-preview-box {
  height: 112px;
  width: 100%;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.04);
  border: 1px solid rgba(15, 23, 42, 0.08);
}
.sz-tile {
  width: 96px;
  height: 96px;
  border-radius: 18px;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.28);
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  will-change: transform;
}
.sz-readout {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 999px;
  background: #0f172a;
  color: #f8fafc;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  transform: scale(var(--sz-scale, 1));
  transform-origin: center bottom;
  transition: transform var(--sz-settle, 150ms) cubic-bezier(0.2, 0.8, 0.2, 1),
    box-shadow 120ms ease;
}
.sz-stage[data-dragging="true"] .sz-readout {
  transition: transform 60ms linear, box-shadow 120ms ease;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.22);
}
.sz-unit {
  font-size: 12px;
  font-weight: 500;
  opacity: 0.72;
}
.sz-track-hit {
  width: 100%;
  min-height: 32px;
  display: flex;
  align-items: center;
}
.sz-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 28px;
  background: transparent;
  cursor: pointer;
  margin: 0;
}
.sz-range::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 999px;
  background:
    linear-gradient(#2563eb 0 0) 0 / calc(var(--sz-pct, 0.44) * 100%) 100% no-repeat,
    rgba(15, 23, 42, 0.16);
}
.sz-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #2563eb;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.28);
  margin-top: -8px;
}
.sz-range::-moz-range-track {
  height: 4px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.16);
}
.sz-range::-moz-range-progress {
  height: 4px;
  border-radius: 999px;
  background: #2563eb;
}
.sz-range::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #2563eb;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.28);
}
.sz-range:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 4px;
  border-radius: 8px;
}
.sz-meta {
  width: 100%;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(15, 23, 42, 0.62);
  font-variant-numeric: tabular-nums;
}
.sz-curve-bar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.04);
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-sizing: border-box;
}
.sz-curve-svg {
  flex: 0 0 auto;
  display: block;
}
.sz-curve-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 11.5px;
  line-height: 1.35;
  color: rgba(15, 23, 42, 0.78);
  font-variant-numeric: tabular-nums;
}
.sz-curve-info strong {
  color: #0f172a;
  font-weight: 600;
}
.sz-curve-sub {
  color: rgba(15, 23, 42, 0.66); /* 浅底 4.0 → 5.9:1(V25) */
}
.sz-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-faint, rgba(148, 163, 184, 0.85));
}
@media (prefers-reduced-motion: reduce) {
  .sz-readout {
    transform: none !important;
    transition: none !important;
  }
  .sz-stage[data-dragging="true"] .sz-readout,
  .sz-stage[data-focused="true"] .sz-readout {
    outline: 2px solid #2563eb;
    outline-offset: 2px;
  }
}
`;function de({entryId:w,schema:D}){const a=ee(w,D),[l,W]=s.useState(()=>a.get("gain")),[i,X]=s.useState(()=>a.get("maxScale")),[Y,C]=s.useState(()=>a.get("settleMs")),[u,K]=s.useState(()=>a.get("mode")),[r,U]=s.useState(56),[N,c]=s.useState(1),[A,E]=s.useState(!1),[B,R]=s.useState(!1),[f,H]=s.useState(!1),v=s.useRef(!1),k=s.useRef({val:56,time:0}),m=s.useRef(null);s.useEffect(()=>a.subscribe(()=>{W(a.get("gain")),X(a.get("maxScale")),C(a.get("settleMs")),K(a.get("mode"))}),[a]),s.useEffect(()=>{if(typeof window>"u")return;const t=window.matchMedia("(prefers-reduced-motion: reduce)"),z=()=>{H(t.matches),t.matches&&c(1)};return z(),t.addEventListener("change",z),()=>{t.removeEventListener("change",z),m.current!==null&&window.clearTimeout(m.current)}},[]);const P=(r-$)/(F-$),L=Math.round(P*100),n=5,y=l>0?(i-1)/l:n,b=104,p=30,x=4,j=4,o=t=>x+Math.min(t,n)/n*(b-x*2),g=t=>p-j-(t-1)/1*(p-j*2),d=g(i),I=u==="constant"?`${o(0).toFixed(1)},${g(1).toFixed(1)} ${o(.18).toFixed(1)},${d.toFixed(1)} ${o(n).toFixed(1)},${d.toFixed(1)}`:y<=n?`${o(0).toFixed(1)},${g(1).toFixed(1)} ${o(y).toFixed(1)},${d.toFixed(1)} ${o(n).toFixed(1)},${d.toFixed(1)}`:`${o(0).toFixed(1)},${g(1).toFixed(1)} ${o(n).toFixed(1)},${g(1+n*l).toFixed(1)}`,q=o(u==="constant"?.18:Math.min(y,n)),G=u==="constant"?d:g(Math.min(1+n*l,i)),T=t=>{m.current!==null&&window.clearTimeout(m.current),m.current=window.setTimeout(()=>{c(1)},140)},M=(t,z=!1)=>{const S=performance.now(),Q=Math.max(S-(k.current.time||S-16),16),V=Math.abs(t-k.current.val);if(k.current={val:t,time:S},U(t),f){c(1);return}if(u==="constant")c(i),(z||!v.current)&&T();else{const Z=V/(Q/50),_=Math.min(Z*l,i-1);c(Number((1+_).toFixed(3))),T()}},h=()=>{v.current=!1,E(!1),c(1)},J=()=>{v.current=!0,E(!0),k.current={val:r,time:performance.now()},!f&&u==="constant"&&c(i),window.addEventListener("pointerup",h,{once:!0}),window.addEventListener("pointercancel",h,{once:!0})},O=t=>{t.key==="PageUp"?(t.preventDefault(),M(Math.min(F,r+10),!0)):t.key==="PageDown"&&(t.preventDefault(),M(Math.max($,r-10),!0))};return e.jsxs(te,{entryId:w,schema:D,children:[e.jsxs("div",{className:"sz-stage","data-dragging":A?"true":"false","data-focused":B?"true":"false",style:{"--sz-scale":String(f?1:N),"--sz-pct":String(P)},children:[e.jsx("div",{className:"sz-preview-box","aria-hidden":"true",children:e.jsx("div",{className:"sz-tile",style:{transform:`scale(${(r/F).toFixed(3)})`},children:r})}),e.jsxs("output",{className:"sz-readout",htmlFor:`sz-range-${w}`,children:[e.jsx("span",{children:r}),e.jsx("span",{className:"sz-unit",children:"px"})]}),e.jsx("div",{className:"sz-track-hit",children:e.jsx("input",{id:`sz-range-${w}`,className:"sz-range",type:"range",min:$,max:F,step:1,value:r,"aria-label":"图标尺寸 Icon size","aria-valuetext":`图标尺寸 ${r} 像素，占 ${L}% / Icon size ${r} px, ${L}%`,onPointerDown:J,onPointerUp:h,onPointerCancel:h,onFocus:()=>R(!0),onBlur:()=>{R(!1),h()},onKeyDown:O,onChange:t=>M(Number(t.target.value),!v.current)})}),e.jsxs("div",{className:"sz-meta",children:[e.jsx("span",{children:"24 px"}),e.jsxs("span",{children:["scale ",(f?1:N).toFixed(2),"×",f?" (RM)":""]}),e.jsx("span",{children:"96 px"})]}),e.jsxs("div",{className:"sz-curve-bar","aria-hidden":"true",children:[e.jsxs("svg",{className:"sz-curve-svg",width:b,height:p,viewBox:`0 0 ${b} ${p}`,children:[e.jsx("line",{x1:x,y1:p-j,x2:b-x,y2:p-j,stroke:"rgba(15, 23, 42, 0.2)",strokeWidth:"1"}),e.jsx("line",{x1:x,y1:d,x2:b-x,y2:d,stroke:"rgba(37, 99, 235, 0.32)",strokeWidth:"1",strokeDasharray:"2 2"}),e.jsx("polyline",{fill:"none",stroke:"#2563eb",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",points:I}),e.jsx("circle",{cx:q,cy:G,r:"2.5",fill:"#2563eb"})]}),e.jsxs("div",{className:"sz-curve-info",children:[e.jsxs("span",{children:[e.jsxs("strong",{children:["k = ",l.toFixed(2)]})," · cap ",i.toFixed(1),"× · ",Y,"ms"]}),e.jsx("span",{className:"sz-curve-sub",children:u==="velocity"?`速度模式 · v ≥ ${y.toFixed(1)} 步/50ms 触顶`:`恒定模式 · 拖拽保持 ${i.toFixed(1)}×`})]})]})]}),e.jsx("style",{children:se}),e.jsx("p",{className:"sz-hint",children:"键盘 Keyboard: ←/→ 步进 · PageUp/Down ±10 · Home/End 端点"})]})}export{de as default};
