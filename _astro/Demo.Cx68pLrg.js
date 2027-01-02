import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as C}from"./color.wuk2HjYX.js";import{b as L}from"./platform-capabilities.B_ZGtmfQ.js";import{D as A,d as K}from"./DemoStage.Dx5wmvI7.js";import"./shareLink.m3Dz0cQV.js";const P=`
.hc-stage {
  width: min(400px, calc(100% - 40px));
  padding: 20px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--border, rgba(15, 23, 42, 0.12));
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.hc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.hc-readout {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}
.hc-badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.hc-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  color: rgba(15, 23, 42, 0.72);
  font-variant-numeric: tabular-nums;
}
.hc-badge[data-active="true"] {
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
}
.hc-track-wrap {
  position: relative;
  min-height: 32px;
  display: flex;
  align-items: center;
}
.hc-rail {
  position: absolute;
  left: 0;
  right: 0;
  height: 4px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.16);
  pointer-events: none;
}
.hc-fill {
  position: absolute;
  left: 0;
  height: 4px;
  border-radius: 999px;
  background: #2563eb;
  pointer-events: none;
}
.hc-ticks {
  position: relative;
  margin-top: -6px;
  padding: 0 10px;
  height: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  pointer-events: none;
}
.hc-tick {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.25);
  transition: transform 100ms ease, background-color 100ms ease;
}
.hc-tick[data-passed="true"] {
  background: rgba(37, 99, 235, 0.48);
}
.hc-tick[data-current="true"] {
  background: #2563eb;
  transform: scale(1.6);
}
.hc-ticks-note {
  margin: -6px 0 0;
  font-size: 11px;
  color: rgba(15, 23, 42, 0.54);
}
.hc-thumb-vis {
  position: absolute;
  top: 50%;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #2563eb;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.28);
  transform: translate(-50%, -50%) scale(1);
  pointer-events: none;
}
@keyframes hc-pop {
  0% { transform: translate(-50%, -50%) scale(1); }
  45% { transform: translate(-50%, -50%) scale(var(--hc-pulse-scale, 1.08)); }
  100% { transform: translate(-50%, -50%) scale(1); }
}
.hc-thumb-vis.is-pulsing {
  animation: hc-pop 80ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.hc-range {
  -webkit-appearance: none;
  appearance: none;
  position: relative;
  z-index: 2;
  width: 100%;
  height: 32px;
  margin: 0;
  background: transparent;
  cursor: pointer;
}
.hc-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: transparent;
}
.hc-range::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 50%;
  background: transparent;
}
.hc-range:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 4px;
  border-radius: 8px;
}
.hc-log {
  margin: 0;
  font-size: 12px;
  color: rgba(15, 23, 42, 0.64);
  font-variant-numeric: tabular-nums;
}
.hc-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-faint, rgba(148, 163, 184, 0.85));
}
@media (prefers-reduced-motion: reduce) {
  .hc-thumb-vis.is-pulsing {
    animation: none !important;
  }
  .hc-tick {
    transition: none;
  }
}
`;function G({entryId:f,schema:b,locale:N}){const s=K(N),c=C(f,b),[n,S]=o.useState(()=>c.get("steps")),[h,T]=o.useState(()=>c.get("vibrateMs")),[x,M]=o.useState(()=>c.get("sound")),[r,v]=o.useState(5),[k,D]=o.useState(0),[d,E]=o.useState(!1),[w,y]=o.useState(s("待触发 Ready","Ready")),p=o.useRef(null),m=typeof navigator<"u"&&typeof navigator.vibrate=="function";o.useEffect(()=>c.subscribe(()=>{const t=c.get("steps");S(t),T(c.get("vibrateMs")),M(c.get("sound")),v(e=>Math.max(1,Math.min(e,t)))}),[c]),o.useEffect(()=>{if(typeof window>"u")return;const t=window.matchMedia("(prefers-reduced-motion: reduce)"),e=()=>E(t.matches);return e(),t.addEventListener("change",e),()=>{t.removeEventListener("change",e),p.current&&(p.current.close(),p.current=null)}},[]);const R=()=>{try{const t=L();if(!t)return;p.current||(p.current=new t);const e=p.current;e.state==="suspended"&&e.resume();const i=e.createOscillator(),u=e.createGain();i.type="triangle",i.frequency.setValueAtTime(920,e.currentTime),u.gain.setValueAtTime(.08,e.currentTime),u.gain.exponentialRampToValueAtTime(.001,e.currentTime+.012),i.connect(u),u.connect(e.destination),i.start(),i.stop(e.currentTime+.012)}catch{}},g=t=>{if(t===r)return;if(v(t),d){y(s("L3 减动效静态高亮 / Reduced-motion static","Reduced-motion static"));return}D(i=>i+1);let e=!1;if(m)try{e=navigator.vibrate(h)}catch{e=!1}x==="on"&&R(),y(e?s(`L1 硬件振动 ${h}ms + 视觉脉冲`,`L1 hardware vibration ${h}ms + visual pulse`):s("L2 视觉脉冲 80ms（无硬件振动）","L2 visual pulse 80ms (no hardware vibration)"))},z=t=>{t.key==="PageUp"?(t.preventDefault(),g(Math.min(n,r+2))):t.key==="PageDown"&&(t.preventDefault(),g(Math.max(1,r-2)))},j=n>1?(r-1)/(n-1):0,l=Math.round(j*100),$=`calc(10px + (100% - 20px) * ${j})`;return a.jsxs(A,{entryId:f,schema:b,children:[a.jsxs("div",{className:"hc-stage",children:[a.jsxs("div",{className:"hc-header",children:[a.jsx("span",{className:"hc-readout",children:s(`档位 ${r} / ${n}（${l}%）`,`Step ${r} / ${n} (${l}%)`)}),a.jsxs("div",{className:"hc-badges",children:[a.jsxs("span",{className:"hc-badge","data-active":m&&!d?"true":"false",children:["vibrate: ",m?s("API 有","available"):s("降级","fallback")]}),a.jsxs("span",{className:"hc-badge","data-active":d?"false":"true",children:["pulse: ",d?s("关","Off"):"80ms"]}),a.jsxs("span",{className:"hc-badge","data-active":d?"true":"false",children:["RM: ",d?s("开","On"):s("关","Off")]})]})]}),a.jsxs("div",{className:"hc-track-wrap",children:[a.jsx("div",{className:"hc-rail"}),a.jsx("div",{className:"hc-fill",style:{width:$}}),a.jsx("div",{className:`hc-thumb-vis${k>0?" is-pulsing":""}`,style:{left:$},"aria-hidden":"true"},k),a.jsx("input",{className:"hc-range",type:"range",min:1,max:n,step:1,value:r,"aria-label":s("触觉档位滑杆 Haptic detent slider","Haptic detent slider"),"aria-valuetext":s(`第 ${r} 档，共 ${n} 档（${l}%） / Step ${r} of ${n} (${l}%)`,`Step ${r} of ${n} (${l}%)`),onKeyDown:z,onChange:t=>g(Number(t.target.value))})]}),n<=10?a.jsx("div",{className:"hc-ticks","aria-hidden":"true",children:Array.from({length:n},(t,e)=>{const i=e+1;return a.jsx("span",{className:"hc-tick","data-passed":i<r?"true":"false","data-current":i===r?"true":"false"},i)})}):a.jsx("p",{className:"hc-ticks-note",children:s(">10 档自动隐藏刻度（WinUI 阈值） / Ticks auto-hidden above 10 steps","Ticks auto-hidden above 10 steps")}),a.jsxs("p",{className:"hc-log","aria-live":"polite",children:[s(`当前通道 Channel: ${w}`,`Channel: ${w}`),x==="on"?" · 12ms click":""]})]}),a.jsx("style",{children:P}),a.jsx("p",{className:"hc-hint",children:s("键盘 Keyboard: ←/→ 切档 · PageUp/Down ±2 · Home/End 端点","Keyboard: ←/→ step · PageUp/Down ±2 · Home/End ends")})]})}export{G as default};
