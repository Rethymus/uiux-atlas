import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as z}from"./color.wuk2HjYX.js";import{b as R}from"./platform-capabilities.B_ZGtmfQ.js";import{D as C}from"./DemoStage.C_NDLoeZ.js";import"./shareLink.m3Dz0cQV.js";const A=`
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
`;function H({entryId:m,schema:g}){const o=z(m,g),[i,j]=n.useState(()=>o.get("steps")),[f,N]=n.useState(()=>o.get("vibrateMs")),[x,M]=n.useState(()=>o.get("sound")),[r,b]=n.useState(5),[v,S]=n.useState(0),[c,T]=n.useState(!1),[D,k]=n.useState("待触发 Ready"),d=n.useRef(null),l=typeof navigator<"u"&&typeof navigator.vibrate=="function";n.useEffect(()=>o.subscribe(()=>{const t=o.get("steps");j(t),N(o.get("vibrateMs")),M(o.get("sound")),b(e=>Math.max(1,Math.min(e,t)))}),[o]),n.useEffect(()=>{if(typeof window>"u")return;const t=window.matchMedia("(prefers-reduced-motion: reduce)"),e=()=>T(t.matches);return e(),t.addEventListener("change",e),()=>{t.removeEventListener("change",e),d.current&&(d.current.close(),d.current=null)}},[]);const E=()=>{try{const t=R();if(!t)return;d.current||(d.current=new t);const e=d.current;e.state==="suspended"&&e.resume();const s=e.createOscillator(),p=e.createGain();s.type="triangle",s.frequency.setValueAtTime(920,e.currentTime),p.gain.setValueAtTime(.08,e.currentTime),p.gain.exponentialRampToValueAtTime(.001,e.currentTime+.012),s.connect(p),p.connect(e.destination),s.start(),s.stop(e.currentTime+.012)}catch{}},u=t=>{if(t===r)return;if(b(t),c){k("L3 减动效静态高亮 / Reduced-motion static");return}S(s=>s+1);let e=!1;if(l)try{e=navigator.vibrate(f)}catch{e=!1}x==="on"&&E(),k(e?`L1 硬件振动 ${f}ms + 视觉脉冲`:"L2 视觉脉冲 80ms（无硬件振动）")},$=t=>{t.key==="PageUp"?(t.preventDefault(),u(Math.min(i,r+2))):t.key==="PageDown"&&(t.preventDefault(),u(Math.max(1,r-2)))},w=i>1?(r-1)/(i-1):0,h=Math.round(w*100),y=`calc(10px + (100% - 20px) * ${w})`;return a.jsxs(C,{entryId:m,schema:g,children:[a.jsxs("div",{className:"hc-stage",children:[a.jsxs("div",{className:"hc-header",children:[a.jsxs("span",{className:"hc-readout",children:["档位 ",r," / ",i,"（",h,"%）"]}),a.jsxs("div",{className:"hc-badges",children:[a.jsxs("span",{className:"hc-badge","data-active":l&&!c?"true":"false",children:["vibrate: ",l?"API 有":"降级"]}),a.jsxs("span",{className:"hc-badge","data-active":c?"false":"true",children:["pulse: ",c?"关":"80ms"]}),a.jsxs("span",{className:"hc-badge","data-active":c?"true":"false",children:["RM: ",c?"开":"关"]})]})]}),a.jsxs("div",{className:"hc-track-wrap",children:[a.jsx("div",{className:"hc-rail"}),a.jsx("div",{className:"hc-fill",style:{width:y}}),a.jsx("div",{className:`hc-thumb-vis${v>0?" is-pulsing":""}`,style:{left:y},"aria-hidden":"true"},v),a.jsx("input",{className:"hc-range",type:"range",min:1,max:i,step:1,value:r,"aria-label":"触觉档位滑杆 Haptic detent slider","aria-valuetext":`第 ${r} 档，共 ${i} 档（${h}%） / Step ${r} of ${i} (${h}%)`,onKeyDown:$,onChange:t=>u(Number(t.target.value))})]}),i<=10?a.jsx("div",{className:"hc-ticks","aria-hidden":"true",children:Array.from({length:i},(t,e)=>{const s=e+1;return a.jsx("span",{className:"hc-tick","data-passed":s<r?"true":"false","data-current":s===r?"true":"false"},s)})}):a.jsx("p",{className:"hc-ticks-note",children:">10 档自动隐藏刻度（WinUI 阈值） / Ticks auto-hidden above 10 steps"}),a.jsxs("p",{className:"hc-log","aria-live":"polite",children:["当前通道 Channel: ",D,x==="on"?" · 12ms click":""]})]}),a.jsx("style",{children:A}),a.jsx("p",{className:"hc-hint",children:"键盘 Keyboard: ←/→ 切档 · PageUp/Down ±2 · Home/End 端点"})]})}export{H as default};
