import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{D as pe,d as ue}from"./DemoStage.Dx5wmvI7.js";import{g as fe}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const xe=`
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
`;function U(l,p){return(l%p+p)%p}function Y(l,p,E){return Math.max(p,Math.min(E,l))}function X(l){return l*Math.PI/180}function ye({entryId:l,schema:p,locale:E}){const g=ue(E),d=fe(l,p),[t,Z]=o.useState(()=>Number(d.get("sweepAngle"))),[u,ee]=o.useState(()=>Number(d.get("radius"))),[r,te]=o.useState(()=>Number(d.get("stepDeg"))),[N,ae]=o.useState(()=>String(d.get("wrapMode"))),[s,$]=o.useState(135),[B,K]=o.useState(!1),[W,re]=o.useState(!1),S=o.useRef(null),m=o.useRef(s);m.current=s;const j=o.useRef(null);o.useEffect(()=>{if(typeof window>"u"||!window.matchMedia)return;const e=window.matchMedia("(prefers-reduced-motion: reduce)"),n=()=>re(e.matches);return n(),e.addEventListener("change",n),()=>e.removeEventListener("change",n)},[]),o.useEffect(()=>d.subscribe(()=>{Z(Number(d.get("sweepAngle"))),ee(Number(d.get("radius"))),te(Number(d.get("stepDeg"))),ae(String(d.get("wrapMode")))}),[d]);const q=t===360&&N==="loop"?360-r:t;o.useEffect(()=>{$(e=>{const n=Math.round(e/r)*r;return t===360&&N==="loop"?U(n,360):Y(n,0,t)})},[t,r,N]);const D=t===270?135:-90,f=N==="loop",i=o.useCallback(e=>{const n=Math.round(e/r)*r;if(f){const c=t===360?360:t+r;$(U(n,c))}else $(Y(n,0,t))},[f,r,t]);o.useEffect(()=>{const e=S.current;if(!e)return;const n=c=>{c.preventDefault();const b=c.deltaY<0?r:-r;i(m.current+b)};return e.addEventListener("wheel",n,{passive:!1}),()=>e.removeEventListener("wheel",n)},[i,r]);const _=(e,n,c)=>{const b=S.current;if(!b)return;const k=b.getBoundingClientRect(),z=k.left+k.width/2,P=k.top+k.height/2,M=e-z,F=n-P;if(M*M+F*F<100)return;const le=Math.atan2(F,M)*180/Math.PI,h=U(le-D,360),y=m.current;if(t===270){if(h>270){f?i(h>=315?0:270):y>=180?i(270):y<=90?i(0):i(h>=315?0:270);return}if(c&&!f){if(y>=240&&h<=60){i(270);return}if(y<=30&&h>=210){i(0);return}}}if(t===360&&!f&&c){if(y>270&&h<90){i(360);return}if(y<90&&h>270){i(0);return}}i(h)},ne=e=>{e.button!==0&&e.pointerType==="mouse"||j.current===null&&(j.current=e.pointerId,e.currentTarget.focus(),e.currentTarget.setPointerCapture(e.pointerId),K(!0),_(e.clientX,e.clientY,!1))},se=e=>{j.current===e.pointerId&&_(e.clientX,e.clientY,!0)},G=e=>{j.current===e.pointerId&&(j.current=null,K(!1),e.currentTarget.hasPointerCapture(e.pointerId)&&e.currentTarget.releasePointerCapture(e.pointerId))},ie=e=>{const n=r*3;switch(e.key){case"ArrowRight":case"ArrowUp":e.preventDefault(),i(m.current+r);break;case"ArrowLeft":case"ArrowDown":e.preventDefault(),i(m.current-r);break;case"PageUp":e.preventDefault(),i(m.current+n);break;case"PageDown":e.preventDefault(),i(m.current-n);break;case"Home":e.preventDefault(),$(0);break;case"End":e.preventDefault(),$(q);break}},x=(u+28)*2,v=x/2,w=x/2,C=2*Math.PI*u,J=C*(t/360),R=t>0?Y(s/t,0,1):0,oe=J*R,O=D+s,A=v+u*Math.cos(X(O)),I=w+u*Math.sin(X(O)),T=15,ce=t===360?Math.floor(360/T):Math.floor(t/T)+1,Q=u-16,L=(16+R*14).toFixed(1),V=Math.round(R*100),H=t===360?`hsl(${s}, 78%, 48%)`:"#1677ff",de=t===270?`${L}°C · ${s}°(${V}%) / Thermostat ${L}°C (${s} deg)`:g(`${s}° 旋转角 · 色相 H=${s}° / Rotation ${s} deg`,`${s}° rotation · hue H=${s}°`);return a.jsxs(pe,{entryId:l,schema:p,children:[a.jsxs("div",{className:"ad-stage",children:[a.jsxs("div",{className:"ad-card",children:[a.jsxs("div",{ref:S,className:"ad-dial",style:{width:`${x}px`,height:`${x}px`},role:"slider",tabIndex:0,"aria-label":t===270?g("恒温弧形拨盘 Thermostat arc dial","Thermostat arc dial"):g("环形角度拨盘 Circular angle dial","Circular angle dial"),"aria-valuemin":0,"aria-valuemax":q,"aria-valuenow":s,"aria-valuetext":de,onPointerDown:ne,onPointerMove:se,onPointerUp:G,onPointerCancel:G,onKeyDown:ie,children:[a.jsxs("svg",{className:"ad-svg",width:x,height:x,viewBox:`0 0 ${x} ${x}`,"aria-hidden":"true",children:[a.jsx("circle",{className:"ad-track",cx:v,cy:w,r:u,strokeDasharray:`${J.toFixed(2)} ${C.toFixed(2)}`,transform:`rotate(${D} ${v} ${w})`}),a.jsx("circle",{className:"ad-fill",cx:v,cy:w,r:u,stroke:H,strokeDasharray:`${Math.max(.5,oe).toFixed(2)} ${C.toFixed(2)}`,transform:`rotate(${D} ${v} ${w})`}),Array.from({length:ce},(e,n)=>{const c=n*T,b=X(D+c),k=v+Q*Math.cos(b),z=w+Q*Math.sin(b),P=Math.abs(c-s)<.5,M=c<=s;return a.jsx("circle",{className:`ad-tick${P?" is-pulse":M?" is-passed":""}`,cx:k,cy:z,r:!W&&P?2:1},c)}),a.jsx("circle",{cx:A,cy:I,r:22,fill:"transparent"}),a.jsx("circle",{className:"ad-handle-halo",cx:A,cy:I,r:W?14:B?20:14,opacity:B?1:.45}),a.jsx("circle",{className:"ad-handle",cx:A,cy:I,r:8.5,style:{stroke:H}})]}),a.jsxs("div",{className:"ad-center","aria-hidden":"true",children:[a.jsx("strong",{className:"ad-value",children:t===270?`${L}°C`:`${s}°`}),a.jsxs("span",{className:"ad-sub",children:[t===360&&a.jsx("span",{className:"ad-swatch",style:{background:H}}),t===270?`${s}° · ${V}%`:g(`色相 Hue · ${f?"循环":"限位"}`,`Hue · ${f?"loop":"clamped"}`)]})]})]}),t===270&&a.jsxs("div",{className:"ad-endpoints","aria-hidden":"true",children:[a.jsx("span",{children:"16.0°C (0°)"}),a.jsx("span",{children:"30.0°C (270°)"})]})]}),a.jsxs("div",{className:"ad-meta","aria-hidden":"true",children:[a.jsxs("span",{className:"ad-chip",children:["sweep ",t,"°"]}),a.jsxs("span",{className:"ad-chip",children:["r = ",u,"px"]}),a.jsxs("span",{className:"ad-chip",children:["step ",r,"°"]}),a.jsx("span",{className:"ad-chip",children:f?g("loop 取模","loop (wraps)"):g("clamp 限位","clamp (bounded)")})]})]}),a.jsx("style",{children:xe}),a.jsx("p",{className:"ad-hint",children:g(`绕环拖拽 / 滚轮 · 键盘 ←→↑↓ ±${r}° · PgUp/Dn ±${r*3}° · Home/End`,`Drag around the ring / scroll · keys ←→↑↓ ±${r}° · PgUp/Dn ±${r*3}° · Home/End`)})]})}export{ye as default};
