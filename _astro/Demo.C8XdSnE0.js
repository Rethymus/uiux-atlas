import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as et}from"./color.wuk2HjYX.js";import{D as at,d as rt}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const o=100,c=1e3,d=10,O=50,nt=`
.mtr-stage {
  width: min(440px, calc(100% - 32px));
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.mtr-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.mtr-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--text, #e9edf3);
}
.mtr-badge {
  font-size: 14px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: light-dark(var(--accent-strong), var(--accent));
  background: var(--accent-dim, rgba(109, 178, 255, 0.14));
  border: 1px solid color-mix(in srgb, var(--accent, #6db2ff) 28%, transparent);
  padding: 3px 10px;
  border-radius: 999px;
}
.mtr-card {
  background: var(--surface, #161b23);
  border: 1px solid var(--border-strong, #3a434f);
  border-radius: 14px;
  padding: 26px 28px 18px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.mtr-control {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  touch-action: none;
}
.mtr-rail {
  position: absolute;
  left: 0;
  right: 0;
  height: var(--mtr-track-h, 4px);
  border-radius: 999px;
  background: var(--fill-3, rgba(233, 237, 243, 0.16));
}
.mtr-fill {
  position: absolute;
  height: var(--mtr-track-h, 4px);
  border-radius: 999px;
  background: #1677ff;
  pointer-events: none;
}
.mtr-pan-hit {
  position: absolute;
  top: 4px;
  bottom: 4px;
  background: transparent;
  cursor: grab;
  z-index: 2;
  touch-action: none;
}
.mtr-pan-hit.is-panning {
  cursor: grabbing;
}
.mtr-thumb {
  position: absolute;
  top: 50%;
  width: var(--mtr-thumb-size, 20px);
  height: var(--mtr-thumb-size, 20px);
  border-radius: 50%;
  background: #1677ff;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 3;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.mtr-thumb::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(22, 119, 255, 0.22);
  transform: translate(-50%, -50%) scale(0);
  transition: transform 0.2s ease, opacity 0.2s ease;
  opacity: 0;
}
.mtr-input-low:active ~ .mtr-thumb-low::before,
.mtr-input-high:active ~ .mtr-thumb-high::before,
.mtr-thumb[data-panning="true"]::before {
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
}
.mtr-input-low:active ~ .mtr-thumb-low,
.mtr-input-high:active ~ .mtr-thumb-high,
.mtr-thumb[data-panning="true"] {
  transform: translate(-50%, -50%) scale(1.08);
  box-shadow: 0 0 0 4px rgba(22, 119, 255, 0.24);
}
.mtr-thumb[data-overlap="true"] {
  box-shadow: 0 0 0 var(--mtr-overlap-outline, 1px) #ffffff, 0 1px 4px rgba(0, 0, 0, 0.35);
}
.mtr-input-low:focus-visible ~ .mtr-thumb-low,
.mtr-input-high:focus-visible ~ .mtr-thumb-high {
  outline: 2px solid var(--accent, #6db2ff);
  outline-offset: 3px;
}
.mtr-input-low:focus-visible ~ .mtr-thumb-low::before,
.mtr-input-high:focus-visible ~ .mtr-thumb-high::before {
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
}
.mtr-thumb-tag {
  position: absolute;
  bottom: calc(100% + 7px);
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--surface-2, #1d232d);
  color: var(--text, #e9edf3);
  border: 1px solid var(--border-strong, #3a434f);
}
/* 双层原生 range: 伪拇指宽 40px, 左右各扩 20px 使可拖中心精确映射 [0, W] 与视觉圆柄 0px 重合 */
.mtr-input {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -20px;
  width: calc(100% + 40px);
  height: 100%;
  margin: 0;
  pointer-events: none;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
}
.mtr-input:focus {
  outline: none;
}
.mtr-input::-webkit-slider-runnable-track {
  height: 100%;
  background: transparent;
}
.mtr-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  pointer-events: auto;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: transparent;
  cursor: grab;
}
.mtr-input:active::-webkit-slider-thumb {
  cursor: grabbing;
}
.mtr-input::-moz-range-track {
  height: 100%;
  background: transparent;
}
.mtr-input::-moz-range-thumb {
  pointer-events: auto;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: grab;
}
.mtr-input:active::-moz-range-thumb {
  cursor: grabbing;
}
.mtr-axis {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--text-faint, #8b96a3);
}
.mtr-aria-panel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.mtr-aria-box {
  background: var(--surface, #161b23);
  border: 1px solid var(--border, #2b323d);
  border-radius: 8px;
  padding: 7px 9px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--text-dim, #a7b1bd);
  line-height: 1.5;
}
.mtr-aria-box strong {
  display: block;
  font-size: 11px;
  color: var(--text, #e9edf3);
}
.mtr-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-faint, #8b96a3);
}
@media (prefers-reduced-motion: reduce) {
  .mtr-thumb,
  .mtr-thumb::before {
    transition: none;
  }
  .mtr-input-low:active ~ .mtr-thumb-low,
  .mtr-input-high:active ~ .mtr-thumb-high,
  .mtr-thumb[data-panning="true"] {
    transform: translate(-50%, -50%);
  }
}
`;function z(b,f,N){return Math.max(f,Math.min(N,b))}function U(b){return Math.round((b-o)/d)*d+o}function ut({entryId:b,schema:f,locale:N}){const m=rt(N),u=et(b,f),[w,B]=s.useState(()=>Number(u.get("thumbSize"))),[r,K]=s.useState(()=>Number(u.get("minGap"))),[S,W]=s.useState(()=>String(u.get("draggableTrack"))==="on"),[_,v]=s.useState({low:260,high:740}),[F,k]=s.useState("high"),[y,T]=s.useState(!1),[Z,q]=s.useState(384),M=s.useRef(null),D=s.useRef({active:!1,pointerId:-1,startX:0,startLow:260,startHigh:740,width:300});s.useEffect(()=>u.subscribe(()=>{B(Number(u.get("thumbSize"))),K(Number(u.get("minGap"))),W(String(u.get("draggableTrack"))==="on")}),[u]),s.useEffect(()=>{const t=M.current;if(!t)return;const e=()=>{const h=t.getBoundingClientRect().width;h>0&&q(h)};if(e(),typeof ResizeObserver>"u")return;const l=new ResizeObserver(e);return l.observe(t),()=>l.disconnect()},[]),s.useEffect(()=>{v(t=>{if(t.high-t.low>=r)return t;const e=Math.min(c,t.low+r);return{low:e-t.low<r?Math.max(o,e-r):t.low,high:e}})},[r]);const{low:n,high:i}=_,$=t=>{v(e=>({low:z(U(t),o,e.high-r),high:e.high})),k("low")},I=t=>{v(e=>({low:e.low,high:z(U(t),e.low+r,c)})),k("high")},H=t=>e=>{const l=t==="low"?n:i,h=t==="low"?o:n+r,x=t==="low"?i-r:c,p=t==="low"?$:I;switch(e.key){case"ArrowRight":case"ArrowUp":e.preventDefault(),p(Math.min(x,l+d));break;case"ArrowLeft":case"ArrowDown":e.preventDefault(),p(Math.max(h,l-d));break;case"PageUp":e.preventDefault(),p(Math.min(x,l+O));break;case"PageDown":e.preventDefault(),p(Math.max(h,l-O));break;case"Home":e.preventDefault(),p(h);break;case"End":e.preventDefault(),p(x);break}},J=t=>{if(!S||t.button!==0&&t.pointerType==="mouse")return;const e=M.current?.getBoundingClientRect();!e||e.width<=0||(t.currentTarget.setPointerCapture(t.pointerId),D.current={active:!0,pointerId:t.pointerId,startX:t.clientX,startLow:n,startHigh:i,width:e.width},T(!0))},Q=t=>{const e=D.current;if(!e.active||e.pointerId!==t.pointerId)return;const l=e.startHigh-e.startLow,x=(t.clientX-e.startX)/e.width*(c-o),p=Math.round(x/d)*d,G=z(e.startLow+p,o,c-l);v({low:G,high:G+l})},E=t=>{const e=D.current;!e.active||e.pointerId!==t.pointerId||(e.active=!1,T(!1),t.currentTarget.hasPointerCapture(t.pointerId)&&t.currentTarget.releasePointerCapture(t.pointerId))},R=c-o,g=(n-o)/R*100,j=(i-o)/R*100,L=(j-g)/100*Z,C=L<=w+6,V=S&&L>=w+24,A=Math.max(r,80),Y=i<=o+A,tt=n>=c-A,P=Y?4:tt||F==="low"?5:4,X=P===5?4:5;return a.jsxs(at,{entryId:b,schema:f,children:[a.jsxs("div",{className:"mtr-stage",children:[a.jsxs("div",{className:"mtr-head",children:[a.jsx("p",{className:"mtr-title",children:m("酒店每晚价格 Hotel Price Range","Hotel Price Range")}),a.jsxs("output",{className:"mtr-badge","aria-live":"polite",children:["¥",n," – ¥",i]})]}),a.jsxs("div",{className:"mtr-card",children:[a.jsxs("div",{className:"mtr-control",ref:M,role:"group","aria-label":m("酒店价格区间 Hotel price range","Hotel price range"),children:[a.jsx("div",{className:"mtr-rail","aria-hidden":"true"}),a.jsx("div",{className:"mtr-fill",style:{left:`${g}%`,width:`${Math.max(0,j-g)}%`},"aria-hidden":"true"}),V&&a.jsx("div",{className:`mtr-pan-hit${y?" is-panning":""}`,style:{left:`calc(${g}% + ${w*.65}px)`,width:`calc(${j-g}% - ${w*1.3}px)`},"aria-hidden":"true",onPointerDown:J,onPointerMove:Q,onPointerUp:E,onPointerCancel:E}),a.jsx("input",{type:"range",className:"mtr-input mtr-input-low",style:{zIndex:P},min:o,max:c,step:d,value:n,"aria-label":m("最低价 Minimum price","Minimum price"),"aria-valuemin":o,"aria-valuemax":i-r,"aria-valuenow":n,"aria-valuetext":m(`最低价 ¥${n}(可用上限 ¥${i-r}) / Min ¥${n} (max allowed ¥${i-r})`,`Min ¥${n} (max allowed ¥${i-r})`),onChange:t=>$(Number(t.target.value)),onKeyDown:H("low"),onFocus:()=>k("low")}),a.jsx("input",{type:"range",className:"mtr-input mtr-input-high",style:{zIndex:X},min:o,max:c,step:d,value:i,"aria-label":m("最高价 Maximum price","Maximum price"),"aria-valuemin":n+r,"aria-valuemax":c,"aria-valuenow":i,"aria-valuetext":m(`最高价 ¥${i}(可用下限 ¥${n+r}) / Max ¥${i} (min allowed ¥${n+r})`,`Max ¥${i} (min allowed ¥${n+r})`),onChange:t=>I(Number(t.target.value)),onKeyDown:H("high"),onFocus:()=>k("high")}),a.jsx("div",{className:"mtr-thumb mtr-thumb-low",style:{left:`${g}%`,zIndex:P===5?4:3},"data-panning":y?"true":"false","data-overlap":C?"true":"false","aria-hidden":"true",children:a.jsxs("span",{className:"mtr-thumb-tag",children:["¥",n]})}),a.jsx("div",{className:"mtr-thumb mtr-thumb-high",style:{left:`${j}%`,zIndex:X===5?4:3},"data-panning":y?"true":"false","data-overlap":C?"true":"false","aria-hidden":"true",children:a.jsxs("span",{className:"mtr-thumb-tag",children:["¥",i]})})]}),a.jsxs("div",{className:"mtr-axis","aria-hidden":"true",children:[a.jsx("span",{children:"¥100"}),a.jsxs("span",{children:[m("跨度 Span: ¥","Span: ¥"),i-n," · minGap: ¥",r]}),a.jsx("span",{children:"¥1000"})]})]}),a.jsxs("div",{className:"mtr-aria-panel","aria-hidden":"true",children:[a.jsxs("div",{className:"mtr-aria-box",children:[a.jsx("strong",{children:"Tab #1 · Low Handle"}),"valuemin=",o," · valuemax=",i-r," · now=",n]}),a.jsxs("div",{className:"mtr-aria-box",children:[a.jsx("strong",{children:"Tab #2 · High Handle"}),"valuemin=",n+r," · valuemax=",c," · now=",i]})]})]}),a.jsx("style",{children:nt}),a.jsx("p",{className:"mtr-hint",children:m("拖双柄 / 拖中段平移 · Tab 恒序(低→高) · ←→↑↓ ±10 · PgUp/Dn ±50 · Home/End","Drag thumbs / drag the middle to pan · fixed Tab order (low→high) · ←→↑↓ ±10 · PgUp/Dn ±50 · Home/End")})]})}export{ut as default};
