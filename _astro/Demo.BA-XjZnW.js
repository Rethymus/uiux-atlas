import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as Y}from"./color.wuk2HjYX.js";import{D as tt}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const o=100,c=1e3,p=10,X=50,et=`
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
`;function M(h,x,u){return Math.max(x,Math.min(u,h))}function G(h){return Math.round((h-o)/p)*p+o}function lt({entryId:h,schema:x}){const u=Y(h,x),[f,O]=s.useState(()=>Number(u.get("thumbSize"))),[r,B]=s.useState(()=>Number(u.get("minGap"))),[D,U]=s.useState(()=>String(u.get("draggableTrack"))==="on"),[K,w]=s.useState({low:260,high:740}),[W,v]=s.useState("high"),[j,P]=s.useState(!1),[_,F]=s.useState(384),N=s.useRef(null),y=s.useRef({active:!1,pointerId:-1,startX:0,startLow:260,startHigh:740,width:300});s.useEffect(()=>u.subscribe(()=>{O(Number(u.get("thumbSize"))),B(Number(u.get("minGap"))),U(String(u.get("draggableTrack"))==="on")}),[u]),s.useEffect(()=>{const t=N.current;if(!t)return;const e=()=>{const d=t.getBoundingClientRect().width;d>0&&F(d)};if(e(),typeof ResizeObserver>"u")return;const l=new ResizeObserver(e);return l.observe(t),()=>l.disconnect()},[]),s.useEffect(()=>{w(t=>{if(t.high-t.low>=r)return t;const e=Math.min(c,t.low+r);return{low:e-t.low<r?Math.max(o,e-r):t.low,high:e}})},[r]);const{low:n,high:i}=K,S=t=>{w(e=>({low:M(G(t),o,e.high-r),high:e.high})),v("low")},T=t=>{w(e=>({low:e.low,high:M(G(t),e.low+r,c)})),v("high")},I=t=>e=>{const l=t==="low"?n:i,d=t==="low"?o:n+r,g=t==="low"?i-r:c,m=t==="low"?S:T;switch(e.key){case"ArrowRight":case"ArrowUp":e.preventDefault(),m(Math.min(g,l+p));break;case"ArrowLeft":case"ArrowDown":e.preventDefault(),m(Math.max(d,l-p));break;case"PageUp":e.preventDefault(),m(Math.min(g,l+X));break;case"PageDown":e.preventDefault(),m(Math.max(d,l-X));break;case"Home":e.preventDefault(),m(d);break;case"End":e.preventDefault(),m(g);break}},Z=t=>{if(!D||t.button!==0&&t.pointerType==="mouse")return;const e=N.current?.getBoundingClientRect();!e||e.width<=0||(t.currentTarget.setPointerCapture(t.pointerId),y.current={active:!0,pointerId:t.pointerId,startX:t.clientX,startLow:n,startHigh:i,width:e.width},P(!0))},q=t=>{const e=y.current;if(!e.active||e.pointerId!==t.pointerId)return;const l=e.startHigh-e.startLow,g=(t.clientX-e.startX)/e.width*(c-o),m=Math.round(g/p)*p,A=M(e.startLow+m,o,c-l);w({low:A,high:A+l})},$=t=>{const e=y.current;!e.active||e.pointerId!==t.pointerId||(e.active=!1,P(!1),t.currentTarget.hasPointerCapture(t.pointerId)&&t.currentTarget.releasePointerCapture(t.pointerId))},E=c-o,b=(n-o)/E*100,k=(i-o)/E*100,R=(k-b)/100*_,H=R<=f+6,J=D&&R>=f+24,L=Math.max(r,80),Q=i<=o+L,V=n>=c-L,z=Q?4:V||W==="low"?5:4,C=z===5?4:5;return a.jsxs(tt,{entryId:h,schema:x,children:[a.jsxs("div",{className:"mtr-stage",children:[a.jsxs("div",{className:"mtr-head",children:[a.jsx("p",{className:"mtr-title",children:"酒店每晚价格 Hotel Price Range"}),a.jsxs("output",{className:"mtr-badge","aria-live":"polite",children:["¥",n," – ¥",i]})]}),a.jsxs("div",{className:"mtr-card",children:[a.jsxs("div",{className:"mtr-control",ref:N,role:"group","aria-label":"酒店价格区间 Hotel price range",children:[a.jsx("div",{className:"mtr-rail","aria-hidden":"true"}),a.jsx("div",{className:"mtr-fill",style:{left:`${b}%`,width:`${Math.max(0,k-b)}%`},"aria-hidden":"true"}),J&&a.jsx("div",{className:`mtr-pan-hit${j?" is-panning":""}`,style:{left:`calc(${b}% + ${f*.65}px)`,width:`calc(${k-b}% - ${f*1.3}px)`},"aria-hidden":"true",onPointerDown:Z,onPointerMove:q,onPointerUp:$,onPointerCancel:$}),a.jsx("input",{type:"range",className:"mtr-input mtr-input-low",style:{zIndex:z},min:o,max:c,step:p,value:n,"aria-label":"最低价 Minimum price","aria-valuemin":o,"aria-valuemax":i-r,"aria-valuenow":n,"aria-valuetext":`最低价 ¥${n}(可用上限 ¥${i-r}) / Min ¥${n} (max allowed ¥${i-r})`,onChange:t=>S(Number(t.target.value)),onKeyDown:I("low"),onFocus:()=>v("low")}),a.jsx("input",{type:"range",className:"mtr-input mtr-input-high",style:{zIndex:C},min:o,max:c,step:p,value:i,"aria-label":"最高价 Maximum price","aria-valuemin":n+r,"aria-valuemax":c,"aria-valuenow":i,"aria-valuetext":`最高价 ¥${i}(可用下限 ¥${n+r}) / Max ¥${i} (min allowed ¥${n+r})`,onChange:t=>T(Number(t.target.value)),onKeyDown:I("high"),onFocus:()=>v("high")}),a.jsx("div",{className:"mtr-thumb mtr-thumb-low",style:{left:`${b}%`,zIndex:z===5?4:3},"data-panning":j?"true":"false","data-overlap":H?"true":"false","aria-hidden":"true",children:a.jsxs("span",{className:"mtr-thumb-tag",children:["¥",n]})}),a.jsx("div",{className:"mtr-thumb mtr-thumb-high",style:{left:`${k}%`,zIndex:C===5?4:3},"data-panning":j?"true":"false","data-overlap":H?"true":"false","aria-hidden":"true",children:a.jsxs("span",{className:"mtr-thumb-tag",children:["¥",i]})})]}),a.jsxs("div",{className:"mtr-axis","aria-hidden":"true",children:[a.jsx("span",{children:"¥100"}),a.jsxs("span",{children:["跨度 Span: ¥",i-n," · minGap: ¥",r]}),a.jsx("span",{children:"¥1000"})]})]}),a.jsxs("div",{className:"mtr-aria-panel","aria-hidden":"true",children:[a.jsxs("div",{className:"mtr-aria-box",children:[a.jsx("strong",{children:"Tab #1 · Low Handle"}),"valuemin=",o," · valuemax=",i-r," · now=",n]}),a.jsxs("div",{className:"mtr-aria-box",children:[a.jsx("strong",{children:"Tab #2 · High Handle"}),"valuemin=",n+r," · valuemax=",c," · now=",i]})]})]}),a.jsx("style",{children:et}),a.jsx("p",{className:"mtr-hint",children:"拖双柄 / 拖中段平移 · Tab 恒序(低→高) · ←→↑↓ ±10 · PgUp/Dn ±50 · Home/End"})]})}export{lt as default};
