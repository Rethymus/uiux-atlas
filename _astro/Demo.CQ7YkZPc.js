import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as de}from"./color.wuk2HjYX.js";import{D as le}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const pe=`
.ad-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: min(380px, calc(100% - 32px));
  user-select: none;
}
.ad-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px 26px 18px;
  background: var(--surface, #161b23);
  border: 1px solid var(--border-strong, #3a434f);
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}
.ad-dial {
  position: relative;
  display: grid;
  place-items: center;
  min-width: calc((var(--ad-radius, 84px) + 28px) * 2);
  min-height: calc((var(--ad-radius, 84px) + 28px) * 2);
  border-radius: 50%;
  touch-action: none;
  cursor: grab;
}
.ad-dial:active {
  cursor: grabbing;
}
.ad-dial:focus-visible {
  outline: 3px solid var(--accent, #6db2ff);
  outline-offset: 4px;
}
.ad-svg {
  display: block;
  overflow: visible;
}
.ad-track {
  fill: none;
  stroke: var(--fill-3, rgba(233, 237, 243, 0.16));
  stroke-width: var(--ad-stroke-w, 10px);
  stroke-linecap: round;
}
.ad-fill {
  fill: none;
  stroke-width: var(--ad-stroke-w, 10px);
  stroke-linecap: round;
  transition: stroke 0.2s ease;
}
.ad-tick {
  fill: color-mix(in srgb, var(--text, #e9edf3) 38%, transparent);
  transition: fill 0.15s ease;
}
.ad-tick.is-passed {
  fill: color-mix(in srgb, var(--accent, #6db2ff) 78%, transparent);
}
.ad-tick.is-pulse {
  fill: var(--accent, #6db2ff);
}
.ad-handle-halo {
  fill: color-mix(in srgb, var(--accent, #6db2ff) 24%, transparent);
  transition: r 0.18s ease, opacity 0.18s ease;
}
.ad-handle {
  fill: var(--surface, #ffffff);
  stroke: #1677ff;
  stroke-width: 3px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}
.ad-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  pointer-events: none;
  text-align: center;
}
.ad-value {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--text, #e9edf3);
}
.ad-sub {
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-dim, #a7b1bd);
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.ad-swatch {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
  border: 1px solid var(--border-strong, #3a434f);
}
.ad-endpoints {
  width: 100%;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--text-faint, #8b96a3);
  padding: 0 8px;
}
.ad-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-dim, #a7b1bd);
}
.ad-chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-2, #1d232d);
  border: 1px solid var(--border, #2b323d);
  font-variant-numeric: tabular-nums;
}
.ad-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-faint, #8b96a3);
}
@media (prefers-reduced-motion: reduce) {
  .ad-fill,
  .ad-tick,
  .ad-handle-halo {
    transition: none;
  }
}
`;function F(l,p){return(l%p+p)%p}function H(l,p,c){return Math.max(p,Math.min(c,l))}function U(l){return l*Math.PI/180}function ve({entryId:l,schema:p}){const c=de(l,p),[t,Q]=o.useState(()=>Number(c.get("sweepAngle"))),[u,V]=o.useState(()=>Number(c.get("radius"))),[n,Z]=o.useState(()=>Number(c.get("stepDeg"))),[M,ee]=o.useState(()=>String(c.get("wrapMode"))),[s,y]=o.useState(135),[Y,X]=o.useState(!1),[B,te]=o.useState(!1),P=o.useRef(null),h=o.useRef(s);h.current=s;const j=o.useRef(null);o.useEffect(()=>{if(typeof window>"u"||!window.matchMedia)return;const e=window.matchMedia("(prefers-reduced-motion: reduce)"),r=()=>te(e.matches);return r(),e.addEventListener("change",r),()=>e.removeEventListener("change",r)},[]),o.useEffect(()=>c.subscribe(()=>{Q(Number(c.get("sweepAngle"))),V(Number(c.get("radius"))),Z(Number(c.get("stepDeg"))),ee(String(c.get("wrapMode")))}),[c]);const K=t===360&&M==="loop"?360-n:t;o.useEffect(()=>{y(e=>{const r=Math.round(e/n)*n;return t===360&&M==="loop"?F(r,360):H(r,0,t)})},[t,n,M]);const $=t===270?135:-90,g=M==="loop",i=o.useCallback(e=>{const r=Math.round(e/n)*n;if(g){const d=t===360?360:t+n;y(F(r,d))}else y(H(r,0,t))},[g,n,t]);o.useEffect(()=>{const e=P.current;if(!e)return;const r=d=>{d.preventDefault();const m=d.deltaY<0?n:-n;i(h.current+m)};return e.addEventListener("wheel",r,{passive:!1}),()=>e.removeEventListener("wheel",r)},[i,n]);const W=(e,r,d)=>{const m=P.current;if(!m)return;const w=m.getBoundingClientRect(),L=w.left+w.width/2,N=w.top+w.height/2,D=e-L,z=r-N;if(D*D+z*z<100)return;const ce=Math.atan2(z,D)*180/Math.PI,x=F(ce-$,360),k=h.current;if(t===270){if(x>270){g?i(x>=315?0:270):k>=180?i(270):k<=90?i(0):i(x>=315?0:270);return}if(d&&!g){if(k>=240&&x<=60){i(270);return}if(k<=30&&x>=210){i(0);return}}}if(t===360&&!g&&d){if(k>270&&x<90){i(360);return}if(k<90&&x>270){i(0);return}}i(x)},ae=e=>{e.button!==0&&e.pointerType==="mouse"||j.current===null&&(j.current=e.pointerId,e.currentTarget.focus(),e.currentTarget.setPointerCapture(e.pointerId),X(!0),W(e.clientX,e.clientY,!1))},re=e=>{j.current===e.pointerId&&W(e.clientX,e.clientY,!0)},q=e=>{j.current===e.pointerId&&(j.current=null,X(!1),e.currentTarget.hasPointerCapture(e.pointerId)&&e.currentTarget.releasePointerCapture(e.pointerId))},ne=e=>{const r=n*3;switch(e.key){case"ArrowRight":case"ArrowUp":e.preventDefault(),i(h.current+n);break;case"ArrowLeft":case"ArrowDown":e.preventDefault(),i(h.current-n);break;case"PageUp":e.preventDefault(),i(h.current+r);break;case"PageDown":e.preventDefault(),i(h.current-r);break;case"Home":e.preventDefault(),y(0);break;case"End":e.preventDefault(),y(K);break}},f=(u+28)*2,b=f/2,v=f/2,S=2*Math.PI*u,_=S*(t/360),E=t>0?H(s/t,0,1):0,se=_*E,G=$+s,R=b+u*Math.cos(U(G)),C=v+u*Math.sin(U(G)),A=15,ie=t===360?Math.floor(360/A):Math.floor(t/A)+1,J=u-16,I=(16+E*14).toFixed(1),O=Math.round(E*100),T=t===360?`hsl(${s}, 78%, 48%)`:"#1677ff",oe=t===270?`${I}°C · ${s}°(${O}%) / Thermostat ${I}°C (${s} deg)`:`${s}° 旋转角 · 色相 H=${s}° / Rotation ${s} deg`;return a.jsxs(le,{entryId:l,schema:p,children:[a.jsxs("div",{className:"ad-stage",children:[a.jsxs("div",{className:"ad-card",children:[a.jsxs("div",{ref:P,className:"ad-dial",style:{width:`${f}px`,height:`${f}px`},role:"slider",tabIndex:0,"aria-label":t===270?"恒温弧形拨盘 Thermostat arc dial":"环形角度拨盘 Circular angle dial","aria-valuemin":0,"aria-valuemax":K,"aria-valuenow":s,"aria-valuetext":oe,onPointerDown:ae,onPointerMove:re,onPointerUp:q,onPointerCancel:q,onKeyDown:ne,children:[a.jsxs("svg",{className:"ad-svg",width:f,height:f,viewBox:`0 0 ${f} ${f}`,"aria-hidden":"true",children:[a.jsx("circle",{className:"ad-track",cx:b,cy:v,r:u,strokeDasharray:`${_.toFixed(2)} ${S.toFixed(2)}`,transform:`rotate(${$} ${b} ${v})`}),a.jsx("circle",{className:"ad-fill",cx:b,cy:v,r:u,stroke:T,strokeDasharray:`${Math.max(.5,se).toFixed(2)} ${S.toFixed(2)}`,transform:`rotate(${$} ${b} ${v})`}),Array.from({length:ie},(e,r)=>{const d=r*A,m=U($+d),w=b+J*Math.cos(m),L=v+J*Math.sin(m),N=Math.abs(d-s)<.5,D=d<=s;return a.jsx("circle",{className:`ad-tick${N?" is-pulse":D?" is-passed":""}`,cx:w,cy:L,r:!B&&N?2:1},d)}),a.jsx("circle",{cx:R,cy:C,r:22,fill:"transparent"}),a.jsx("circle",{className:"ad-handle-halo",cx:R,cy:C,r:B?14:Y?20:14,opacity:Y?1:.45}),a.jsx("circle",{className:"ad-handle",cx:R,cy:C,r:8.5,style:{stroke:T}})]}),a.jsxs("div",{className:"ad-center","aria-hidden":"true",children:[a.jsx("strong",{className:"ad-value",children:t===270?`${I}°C`:`${s}°`}),a.jsxs("span",{className:"ad-sub",children:[t===360&&a.jsx("span",{className:"ad-swatch",style:{background:T}}),t===270?`${s}° · ${O}%`:`色相 Hue · ${g?"循环":"限位"}`]})]})]}),t===270&&a.jsxs("div",{className:"ad-endpoints","aria-hidden":"true",children:[a.jsx("span",{children:"16.0°C (0°)"}),a.jsx("span",{children:"30.0°C (270°)"})]})]}),a.jsxs("div",{className:"ad-meta","aria-hidden":"true",children:[a.jsxs("span",{className:"ad-chip",children:["sweep ",t,"°"]}),a.jsxs("span",{className:"ad-chip",children:["r = ",u,"px"]}),a.jsxs("span",{className:"ad-chip",children:["step ",n,"°"]}),a.jsx("span",{className:"ad-chip",children:g?"loop 取模":"clamp 限位"})]})]}),a.jsx("style",{children:pe}),a.jsxs("p",{className:"ad-hint",children:["绕环拖拽 / 滚轮 · 键盘 ←→↑↓ ±",n,"° · PgUp/Dn ±",n*3,"° · Home/End"]})]})}export{ve as default};
