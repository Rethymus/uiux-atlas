import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as p}from"./index.DLkBFFtG.js";import{g as P}from"./color.wuk2HjYX.js";import{D as H,d as L}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const o=-48,v=6,z=6,C=[6,0,-6,-18,-32,-48],j=[{id:"vocal",zh:"人声",en:"Vocal",initial:-6},{id:"synth",zh:"合成器",en:"Synth",initial:-12},{id:"drums",zh:"鼓组",en:"Drums",initial:-3}],_=`
.vf-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: min(440px, calc(100% - 32px));
}
.vf-console {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 20px;
  padding: 20px 24px 18px;
  background: var(--surface, #161b23);
  border: 1px solid var(--border-strong, #3a434f);
  border-radius: 14px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
}
.vf-channel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}
.vf-ch-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--text, #e9edf3);
}
.vf-body {
  display: flex;
  align-items: center;
  gap: 6px;
}
.vf-body[data-scale="left"] {
  flex-direction: row-reverse;
}
.vf-slot {
  position: relative;
  width: 44px;
  height: var(--vf-length, 180px);
  display: flex;
  justify-content: center;
  align-items: center;
}
/* 28×28 等轴伪拇指: 上下各外扩 14px 使可拖中心精确落于 [0, L], 消除两端 14px 追踪错位 */
.vf-input {
  position: absolute;
  left: 0;
  right: 0;
  top: -14px;
  width: 100%;
  height: calc(100% + 28px);
  margin: 0;
  writing-mode: var(--vf-writing-mode, vertical-lr);
  direction: rtl;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  touch-action: none;
  cursor: ns-resize;
  z-index: 4;
}
.vf-slot[data-polarity="bottom-max"] .vf-input {
  direction: ltr;
}
.vf-input:focus {
  outline: none;
}
.vf-input::-webkit-slider-runnable-track {
  background: transparent;
}
.vf-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 28px;
  height: 28px;
  background: transparent;
}
.vf-input::-moz-range-track {
  background: transparent;
}
.vf-input::-moz-range-thumb {
  width: 28px;
  height: 28px;
  border: 0;
  background: transparent;
}
.vf-rail {
  position: relative;
  width: var(--vf-track-w, 4px);
  height: 100%;
  border-radius: 999px;
  background: var(--fill-3, rgba(233, 237, 243, 0.16));
  overflow: hidden;
  pointer-events: none;
  z-index: 1;
}
.vf-zero-tick {
  position: absolute;
  left: 50%;
  width: 16px;
  height: 1px;
  transform: translateX(-50%);
  background: var(--border-strong, #3a434f);
  pointer-events: none;
  z-index: 1;
}
.vf-fill {
  position: absolute;
  left: 0;
  right: 0;
  border-radius: 999px;
  background: #1677ff;
  transition: background-color 0.2s ease;
}
.vf-fill[data-zone="warn"] {
  background: #f59e0b;
}
.vf-fill[data-zone="clip"] {
  background: #ef4444;
}
.vf-cap {
  position: absolute;
  left: 50%;
  width: 28px;
  height: 16px;
  border-radius: 4px;
  background: linear-gradient(to bottom, #ffffff, #cbd5e1);
  border: 1px solid rgba(15, 23, 42, 0.4);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  z-index: 3;
  translate: -50% 50%;
  scale: 1;
  transition: scale 0.15s ease, border-color 0.2s ease;
}
.vf-slot[data-polarity="bottom-max"] .vf-cap {
  translate: -50% -50%;
}
.vf-cap::after {
  content: "";
  position: absolute;
  left: 5px;
  right: 5px;
  top: 50%;
  height: 2px;
  transform: translateY(-50%);
  border-radius: 1px;
  background: #1677ff;
}
.vf-cap[data-zone="warn"]::after {
  background: #f59e0b;
}
.vf-cap[data-zone="clip"]::after {
  background: #ef4444;
}
.vf-input:active ~ .vf-cap {
  scale: 1.07;
  border-color: var(--accent, #6db2ff);
}
.vf-input:focus-visible ~ .vf-cap {
  outline: 2px solid var(--accent, #6db2ff);
  outline-offset: 3px;
}
.vf-scale {
  position: relative;
  height: var(--vf-length, 180px);
  width: 28px;
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  color: var(--text-faint, #8b96a3);
  pointer-events: none;
}
.vf-mark {
  position: absolute;
  left: 0;
  right: 0;
  line-height: 1;
  white-space: nowrap;
}
.vf-body[data-scale="left"] .vf-mark {
  text-align: right;
}
.vf-mark.is-zero {
  font-weight: 700;
  color: var(--text, #e9edf3);
}
.vf-db {
  min-width: 56px;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--surface-2, #1d232d);
  border: 1px solid var(--border, #2b323d);
  color: var(--text, #e9edf3);
}
.vf-db[data-zone="warn"] {
  background: color-mix(in srgb, var(--warn, #ffb86b) 18%, transparent);
  border-color: color-mix(in srgb, var(--warn, #ffb86b) 42%, transparent);
  color: var(--warn, #ffb86b);
}
.vf-db[data-zone="clip"] {
  background: color-mix(in srgb, var(--danger, #ff6165) 18%, transparent);
  border-color: color-mix(in srgb, var(--danger, #ff6165) 42%, transparent);
  color: var(--danger, #ff6165);
}
.vf-status-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-dim, #a7b1bd);
}
.vf-pill {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-2, #1d232d);
  border: 1px solid var(--border, #2b323d);
}
.vf-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-faint, #8b96a3);
}
@media (prefers-reduced-motion: reduce) {
  .vf-fill,
  .vf-cap {
    transition: none;
  }
  .vf-input:active ~ .vf-cap {
    scale: 1;
  }
}
`;function T(a,i,x){return Math.max(i,Math.min(x,a))}function U(a){return a>=4?"clip":a>0?"warn":"normal"}function y(a){return a<=o?"-∞ dB":a>0?`+${a} dB`:`${a} dB`}function K(a,i){return a<=o?i("静音 Mute","Mute"):a>=4?i("削波警示 Clip risk","Clip risk"):a>0?i("过载余量 Headroom","Headroom"):i("标准工作电平 Nominal","Nominal")}function O({entryId:a,schema:i,locale:x}){const c=L(x),s=P(a,i),[m,N]=p.useState(()=>String(s.get("direction"))),[h,D]=p.useState(()=>String(s.get("showScale"))),[S,$]=p.useState(()=>String(s.get("writingMode"))),[M,E]=p.useState(()=>Object.fromEntries(j.map(e=>[e.id,e.initial])));p.useEffect(()=>s.subscribe(()=>{N(String(s.get("direction"))),D(String(s.get("showScale"))),$(String(s.get("writingMode")))}),[s]);const f=m==="top-max",u=v-o,w=(0-o)/u*100,d=(e,r)=>{E(n=>({...n,[e]:T(Math.round(r),o,v)}))},A=(e,r)=>n=>{switch(n.key){case"ArrowUp":case"ArrowRight":n.preventDefault(),d(e,r+1);break;case"ArrowDown":case"ArrowLeft":n.preventDefault(),d(e,r-1);break;case"PageUp":n.preventDefault(),d(e,r+z);break;case"PageDown":n.preventDefault(),d(e,r-z);break;case"Home":n.preventDefault(),d(e,o);break;case"End":n.preventDefault(),d(e,v);break}};return t.jsxs(H,{entryId:a,schema:i,children:[t.jsxs("div",{className:"vf-stage",children:[t.jsx("div",{className:"vf-console",role:"group","aria-label":c("调音台垂直推子组 Mixer vertical faders","Mixer vertical faders"),children:j.map(e=>{const r=M[e.id]??e.initial,n=(r-o)/u*100,b=U(r),g=`vf-${a.replace(/[^a-zA-Z0-9_-]/g,"-")}-${e.id}`;return t.jsxs("div",{className:"vf-channel",children:[t.jsx("label",{className:"vf-ch-name",htmlFor:g,children:c(`${e.zh} ${e.en}`,e.en)}),t.jsxs("div",{className:"vf-body","data-scale":h,children:[t.jsxs("div",{className:"vf-slot","data-polarity":m,children:[t.jsx("input",{id:g,type:"range",className:"vf-input",min:o,max:v,step:1,value:r,"aria-orientation":"vertical","aria-valuetext":`${y(r)} · ${K(r,c)}`,onChange:l=>d(e.id,Number(l.target.value)),onKeyDown:A(e.id,r)}),t.jsx("div",{className:"vf-zero-tick",style:f?{bottom:`${w}%`}:{top:`${w}%`},"aria-hidden":"true"}),t.jsx("div",{className:"vf-rail","aria-hidden":"true",children:t.jsx("div",{className:"vf-fill","data-zone":b,style:f?{bottom:0,height:`${n}%`}:{top:0,height:`${n}%`}})}),t.jsx("div",{className:"vf-cap","data-zone":b,style:f?{bottom:`${n}%`}:{top:`${n}%`},"aria-hidden":"true"})]}),h!=="off"&&t.jsx("div",{className:"vf-scale","aria-hidden":"true",children:C.map(l=>{const k=(l-o)/u*100,B=l>0?`+${l}`:`${l}`;return t.jsx("span",{className:`vf-mark${l===0?" is-zero":""}`,style:f?{bottom:`${k}%`,transform:"translateY(50%)"}:{top:`${k}%`,transform:"translateY(-50%)"},children:B},l)})})]}),t.jsx("output",{className:"vf-db","data-zone":b,htmlFor:g,children:y(r)})]},e.id)})}),t.jsxs("div",{className:"vf-status-bar","aria-hidden":"true",children:[t.jsxs("span",{className:"vf-pill",children:["writing-mode: ",S]}),t.jsxs("span",{className:"vf-pill",children:["direction: ",f?c("rtl (顶大底小)","rtl (top max)"):c("ltr (顶小底大)","ltr (bottom max)")]}),t.jsx("span",{className:"vf-pill",children:'aria-orientation="vertical"'})]})]}),t.jsx("style",{children:_}),t.jsx("p",{className:"vf-hint",children:c("上下拖推子 · 键盘 Tab 切换通道 · ↑↓←→ ±1 dB · PgUp/Dn ±6 dB · Home/End","Drag faders up/down · Tab switches channels · ↑↓←→ ±1 dB · PgUp/Dn ±6 dB · Home/End")})]})}export{O as default};
