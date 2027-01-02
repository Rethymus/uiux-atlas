import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{D as se,d as ae}from"./DemoStage.Dx5wmvI7.js";import{g as ne}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const F=24,M=96,re=`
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
`;function ue({entryId:y,schema:E,locale:I}){const f=ae(I),n=ne(y,E),[l,K]=s.useState(()=>n.get("gain")),[i,U]=s.useState(()=>n.get("maxScale")),[W,X]=s.useState(()=>n.get("settleMs")),[p,Y]=s.useState(()=>n.get("mode")),[a,H]=s.useState(56),[P,c]=s.useState(1),[A,R]=s.useState(!1),[B,L]=s.useState(!1),[m,q]=s.useState(!1),k=s.useRef(!1),$=s.useRef({val:56,time:0}),b=s.useRef(null);s.useEffect(()=>n.subscribe(()=>{K(n.get("gain")),U(n.get("maxScale")),X(n.get("settleMs")),Y(n.get("mode"))}),[n]),s.useEffect(()=>{if(typeof window>"u")return;const t=window.matchMedia("(prefers-reduced-motion: reduce)"),v=()=>{q(t.matches),t.matches&&c(1)};return v(),t.addEventListener("change",v),()=>{t.removeEventListener("change",v),b.current!==null&&window.clearTimeout(b.current)}},[]);const T=(a-F)/(M-F),S=Math.round(T*100),r=5,h=l>0?(i-1)/l:r,z=104,u=30,x=4,j=4,o=t=>x+Math.min(t,r)/r*(z-x*2),g=t=>u-j-(t-1)/1*(u-j*2),d=g(i),G=p==="constant"?`${o(0).toFixed(1)},${g(1).toFixed(1)} ${o(.18).toFixed(1)},${d.toFixed(1)} ${o(r).toFixed(1)},${d.toFixed(1)}`:h<=r?`${o(0).toFixed(1)},${g(1).toFixed(1)} ${o(h).toFixed(1)},${d.toFixed(1)} ${o(r).toFixed(1)},${d.toFixed(1)}`:`${o(0).toFixed(1)},${g(1).toFixed(1)} ${o(r).toFixed(1)},${g(1+r*l).toFixed(1)}`,V=o(p==="constant"?.18:Math.min(h,r)),J=p==="constant"?d:g(Math.min(1+r*l,i)),C=t=>{b.current!==null&&window.clearTimeout(b.current),b.current=window.setTimeout(()=>{c(1)},140)},D=(t,v=!1)=>{const N=performance.now(),Z=Math.max(N-($.current.time||N-16),16),_=Math.abs(t-$.current.val);if($.current={val:t,time:N},H(t),m){c(1);return}if(p==="constant")c(i),(v||!k.current)&&C();else{const ee=_/(Z/50),te=Math.min(ee*l,i-1);c(Number((1+te).toFixed(3))),C()}},w=()=>{k.current=!1,R(!1),c(1)},O=()=>{k.current=!0,R(!0),$.current={val:a,time:performance.now()},!m&&p==="constant"&&c(i),window.addEventListener("pointerup",w,{once:!0}),window.addEventListener("pointercancel",w,{once:!0})},Q=t=>{t.key==="PageUp"?(t.preventDefault(),D(Math.min(M,a+10),!0)):t.key==="PageDown"&&(t.preventDefault(),D(Math.max(F,a-10),!0))};return e.jsxs(se,{entryId:y,schema:E,children:[e.jsxs("div",{className:"sz-stage","data-dragging":A?"true":"false","data-focused":B?"true":"false",style:{"--sz-scale":String(m?1:P),"--sz-pct":String(T)},children:[e.jsx("div",{className:"sz-preview-box","aria-hidden":"true",children:e.jsx("div",{className:"sz-tile",style:{transform:`scale(${(a/M).toFixed(3)})`},children:a})}),e.jsxs("output",{className:"sz-readout",htmlFor:`sz-range-${y}`,children:[e.jsx("span",{children:a}),e.jsx("span",{className:"sz-unit",children:"px"})]}),e.jsx("div",{className:"sz-track-hit",children:e.jsx("input",{id:`sz-range-${y}`,className:"sz-range",type:"range",min:F,max:M,step:1,value:a,"aria-label":f("图标尺寸 Icon size","Icon size"),"aria-valuetext":f(`图标尺寸 ${a} 像素，占 ${S}% / Icon size ${a} px, ${S}%`,`Icon size ${a} px, ${S}%`),onPointerDown:O,onPointerUp:w,onPointerCancel:w,onFocus:()=>L(!0),onBlur:()=>{L(!1),w()},onKeyDown:Q,onChange:t=>D(Number(t.target.value),!k.current)})}),e.jsxs("div",{className:"sz-meta",children:[e.jsx("span",{children:"24 px"}),e.jsxs("span",{children:["scale ",(m?1:P).toFixed(2),"×",m?" (RM)":""]}),e.jsx("span",{children:"96 px"})]}),e.jsxs("div",{className:"sz-curve-bar","aria-hidden":"true",children:[e.jsxs("svg",{className:"sz-curve-svg",width:z,height:u,viewBox:`0 0 ${z} ${u}`,children:[e.jsx("line",{x1:x,y1:u-j,x2:z-x,y2:u-j,stroke:"rgba(15, 23, 42, 0.2)",strokeWidth:"1"}),e.jsx("line",{x1:x,y1:d,x2:z-x,y2:d,stroke:"rgba(37, 99, 235, 0.32)",strokeWidth:"1",strokeDasharray:"2 2"}),e.jsx("polyline",{fill:"none",stroke:"#2563eb",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",points:G}),e.jsx("circle",{cx:V,cy:J,r:"2.5",fill:"#2563eb"})]}),e.jsxs("div",{className:"sz-curve-info",children:[e.jsxs("span",{children:[e.jsxs("strong",{children:["k = ",l.toFixed(2)]})," · cap ",i.toFixed(1),"× · ",W,"ms"]}),e.jsx("span",{className:"sz-curve-sub",children:p==="velocity"?f(`速度模式 · v ≥ ${h.toFixed(1)} 步/50ms 触顶`,`Velocity · caps at v ≥ ${h.toFixed(1)} steps/50ms`):f(`恒定模式 · 拖拽保持 ${i.toFixed(1)}×`,`Constant · drag holds ${i.toFixed(1)}×`)})]})]})]}),e.jsx("style",{children:re}),e.jsx("p",{className:"sz-hint",children:f("键盘 Keyboard: ←/→ 步进 · PageUp/Down ±10 · Home/End 端点","Keyboard: ←/→ step · PageUp/Down ±10 · Home/End endpoints")})]})}export{ue as default};
