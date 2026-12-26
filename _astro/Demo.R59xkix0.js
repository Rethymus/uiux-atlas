import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as d}from"./index.DLkBFFtG.js";import{g as E}from"./color.wuk2HjYX.js";import{D as B}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const o=-48,p=6,w=6,L=[6,0,-6,-18,-32,-48],k=[{id:"vocal",zh:"人声",en:"Vocal",initial:-6},{id:"synth",zh:"合成器",en:"Synth",initial:-12},{id:"drums",zh:"鼓组",en:"Drums",initial:-3}],P=`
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
`;function _(a,f,i){return Math.max(f,Math.min(i,a))}function C(a){return a>=4?"clip":a>0?"warn":"normal"}function z(a){return a<=o?"-∞ dB":a>0?`+${a} dB`:`${a} dB`}function H(a){return a<=o?"静音 Mute":a>=4?"削波警示 Clip risk":a>0?"过载余量 Headroom":"标准工作电平 Nominal"}function X({entryId:a,schema:f}){const i=E(a,f),[b,j]=d.useState(()=>String(i.get("direction"))),[g,y]=d.useState(()=>String(i.get("showScale"))),[N,S]=d.useState(()=>String(i.get("writingMode"))),[D,$]=d.useState(()=>Object.fromEntries(k.map(t=>[t.id,t.initial])));d.useEffect(()=>i.subscribe(()=>{j(String(i.get("direction"))),y(String(i.get("showScale"))),S(String(i.get("writingMode")))}),[i]);const c=b==="top-max",v=p-o,m=(0-o)/v*100,l=(t,r)=>{$(n=>({...n,[t]:_(Math.round(r),o,p)}))},M=(t,r)=>n=>{switch(n.key){case"ArrowUp":case"ArrowRight":n.preventDefault(),l(t,r+1);break;case"ArrowDown":case"ArrowLeft":n.preventDefault(),l(t,r-1);break;case"PageUp":n.preventDefault(),l(t,r+w);break;case"PageDown":n.preventDefault(),l(t,r-w);break;case"Home":n.preventDefault(),l(t,o);break;case"End":n.preventDefault(),l(t,p);break}};return e.jsxs(B,{entryId:a,schema:f,children:[e.jsxs("div",{className:"vf-stage",children:[e.jsx("div",{className:"vf-console",role:"group","aria-label":"调音台垂直推子组 Mixer vertical faders",children:k.map(t=>{const r=D[t.id]??t.initial,n=(r-o)/v*100,x=C(r),u=`vf-${a.replace(/[^a-zA-Z0-9_-]/g,"-")}-${t.id}`;return e.jsxs("div",{className:"vf-channel",children:[e.jsxs("label",{className:"vf-ch-name",htmlFor:u,children:[t.zh," ",t.en]}),e.jsxs("div",{className:"vf-body","data-scale":g,children:[e.jsxs("div",{className:"vf-slot","data-polarity":b,children:[e.jsx("input",{id:u,type:"range",className:"vf-input",min:o,max:p,step:1,value:r,"aria-orientation":"vertical","aria-valuetext":`${z(r)} · ${H(r)}`,onChange:s=>l(t.id,Number(s.target.value)),onKeyDown:M(t.id,r)}),e.jsx("div",{className:"vf-zero-tick",style:c?{bottom:`${m}%`}:{top:`${m}%`},"aria-hidden":"true"}),e.jsx("div",{className:"vf-rail","aria-hidden":"true",children:e.jsx("div",{className:"vf-fill","data-zone":x,style:c?{bottom:0,height:`${n}%`}:{top:0,height:`${n}%`}})}),e.jsx("div",{className:"vf-cap","data-zone":x,style:c?{bottom:`${n}%`}:{top:`${n}%`},"aria-hidden":"true"})]}),g!=="off"&&e.jsx("div",{className:"vf-scale","aria-hidden":"true",children:L.map(s=>{const h=(s-o)/v*100,A=s>0?`+${s}`:`${s}`;return e.jsx("span",{className:`vf-mark${s===0?" is-zero":""}`,style:c?{bottom:`${h}%`,transform:"translateY(50%)"}:{top:`${h}%`,transform:"translateY(-50%)"},children:A},s)})})]}),e.jsx("output",{className:"vf-db","data-zone":x,htmlFor:u,children:z(r)})]},t.id)})}),e.jsxs("div",{className:"vf-status-bar","aria-hidden":"true",children:[e.jsxs("span",{className:"vf-pill",children:["writing-mode: ",N]}),e.jsxs("span",{className:"vf-pill",children:["direction: ",c?"rtl (顶大底小)":"ltr (顶小底大)"]}),e.jsx("span",{className:"vf-pill",children:'aria-orientation="vertical"'})]})]}),e.jsx("style",{children:P}),e.jsx("p",{className:"vf-hint",children:"上下拖推子 · 键盘 Tab 切换通道 · ↑↓←→ ±1 dB · PgUp/Dn ±6 dB · Home/End"})]})}export{X as default};
