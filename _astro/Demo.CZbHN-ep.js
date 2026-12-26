import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{g as z}from"./color.wuk2HjYX.js";import{D as S}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const P=`
.ms-stage {
  width: min(400px, calc(100% - 40px));
  padding: 20px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--border, rgba(15, 23, 42, 0.12));
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ms-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 500;
  color: rgba(15, 23, 42, 0.78);
  font-variant-numeric: tabular-nums;
}
.ms-track-wrap {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  margin-top: 18px;
}
.ms-rail {
  position: absolute;
  left: 0;
  right: 0;
  height: 4px;
  border-radius: 999px;
  background: rgba(29, 27, 32, 0.16);
  pointer-events: none;
}
/* antd 6.7.2: railBg 0.04 / railHoverBg 0.06 */
.ms-stage[data-spec="antd"] .ms-rail {
  background: rgba(0, 0, 0, 0.04);
}
.ms-stage[data-spec="antd"][data-disabled="false"][data-hover="true"] .ms-rail {
  background: rgba(0, 0, 0, 0.06);
}
.ms-fill {
  position: absolute;
  left: 0;
  height: 4px;
  border-radius: 999px;
  background: var(--ms-primary, #6750a4);
  pointer-events: none;
}
.ms-ticks {
  position: absolute;
  display: flex;
  justify-content: space-between;
  align-items: center;
  pointer-events: none;
}
.ms-stage[data-spec="m3"] .ms-ticks {
  left: 10px;
  right: 10px;
}
.ms-stage[data-spec="antd"] .ms-ticks {
  left: 5px;
  right: 5px;
}
.ms-tick {
  border-radius: 50%;
}
/* M3 v0.192: 2px @ 0.38 (scss:104-116) */
.ms-stage[data-spec="m3"] .ms-tick {
  width: 2px;
  height: 2px;
  background: #1d1b20;
  opacity: 0.38;
}
.ms-stage[data-spec="m3"] .ms-tick[data-passed="true"] {
  background: #fff;
  opacity: 0.38;
}
/* antd 6.7.2: dotSize 8px */
.ms-stage[data-spec="antd"] .ms-tick {
  width: 8px;
  height: 8px;
  background: #fff;
  border: 2px solid #f0f0f0;
  box-sizing: border-box;
}
.ms-stage[data-spec="antd"] .ms-tick[data-passed="true"] {
  border-color: var(--ms-primary, #1677ff);
}
.ms-thumb-anchor {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
/* M3 v0.192: 40px state-layer (hover 8% / pressed & focus 12% extrapolated from md-sys-state) */
.ms-state-layer {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  transform: translate(-50%, -50%) scale(0.8);
  background: var(--ms-primary, #6750a4);
  opacity: 0;
  transition: opacity 150ms ease, transform 150ms ease;
}
.ms-stage[data-spec="m3"][data-disabled="false"][data-hover="true"] .ms-state-layer {
  opacity: 0.08;
  transform: translate(-50%, -50%) scale(1);
}
.ms-stage[data-spec="m3"][data-disabled="false"][data-active="true"] .ms-state-layer,
.ms-stage[data-spec="m3"][data-disabled="false"][data-focus="true"] .ms-state-layer {
  opacity: 0.12;
  transform: translate(-50%, -50%) scale(1);
}
.ms-stage[data-spec="antd"] .ms-state-layer {
  display: none;
}
/* M3 v0.192: 20x20px handle */
.ms-handle {
  position: relative;
  border-radius: 50%;
  box-sizing: border-box;
}
.ms-stage[data-spec="m3"] .ms-handle {
  width: 20px;
  height: 20px;
  background: var(--ms-primary, #6750a4);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
}
/* antd 6.7.2: 10px -> 12px via scale(1.2), halo via ::after opacity: 0.2 (transform/opacity only) */
.ms-stage[data-spec="antd"] .ms-handle {
  width: 10px;
  height: 10px;
  background: #fff;
  border: 2px solid var(--ms-primary, #1677ff);
  transition: transform 0.2s ease;
}
.ms-stage[data-spec="antd"] .ms-handle::after {
  content: "";
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  background: var(--ms-primary, #1677ff);
  opacity: 0;
  transition: opacity 0.2s ease;
  z-index: -1;
}
.ms-stage[data-spec="antd"][data-disabled="false"][data-hover="true"] .ms-handle,
.ms-stage[data-spec="antd"][data-disabled="false"][data-active="true"] .ms-handle,
.ms-stage[data-spec="antd"][data-disabled="false"][data-focus="true"] .ms-handle {
  transform: scale(1.2);
}
.ms-stage[data-spec="antd"][data-disabled="false"][data-active="true"] .ms-handle::after,
.ms-stage[data-spec="antd"][data-disabled="false"][data-focus="true"] .ms-handle::after {
  opacity: 0.2;
}
/* M3 v0.192: 28px value label (scss:66-69) */
.ms-label {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 10px);
  transform: translateX(-50%) scale(0.85);
  height: 28px;
  min-width: 28px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--ms-primary, #6750a4);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  display: grid;
  place-items: center;
  font-variant-numeric: tabular-nums;
  opacity: 0;
  transition: opacity 150ms ease, transform 150ms ease;
}
.ms-stage[data-spec="antd"] .ms-label {
  background: rgba(0, 0, 0, 0.85);
  border-radius: 6px;
}
/* M3: 仅按压或键盘聚焦展开气泡; antd: 悬停/按压/聚焦均展开 */
.ms-stage[data-spec="m3"][data-disabled="false"][data-active="true"] .ms-label,
.ms-stage[data-spec="m3"][data-disabled="false"][data-focus="true"] .ms-label,
.ms-stage[data-spec="antd"][data-disabled="false"][data-hover="true"] .ms-label,
.ms-stage[data-spec="antd"][data-disabled="false"][data-active="true"] .ms-label,
.ms-stage[data-spec="antd"][data-disabled="false"][data-focus="true"] .ms-label {
  opacity: 1;
  transform: translateX(-50%) scale(1);
}
/* M3 v0.192 disabled opacities: active 0.38 / inactive 0.12 / handle 0.38 */
.ms-stage[data-spec="m3"][data-disabled="true"] .ms-fill {
  background: #1d1b20;
  opacity: 0.38;
}
.ms-stage[data-spec="m3"][data-disabled="true"] .ms-rail {
  background: #1d1b20;
  opacity: 0.12;
}
.ms-stage[data-spec="m3"][data-disabled="true"] .ms-handle {
  background: #1d1b20;
  opacity: 0.38;
  box-shadow: none;
}
.ms-stage[data-spec="antd"][data-disabled="true"] .ms-fill {
  background: rgba(0, 0, 0, 0.25);
}
.ms-stage[data-spec="antd"][data-disabled="true"] .ms-handle {
  border-color: rgba(0, 0, 0, 0.25);
}
.ms-range {
  -webkit-appearance: none;
  appearance: none;
  position: relative;
  z-index: 2;
  width: 100%;
  height: 40px;
  margin: 0;
  background: transparent;
  cursor: pointer;
}
.ms-range:disabled {
  cursor: not-allowed;
}
.ms-stage[data-spec="m3"] .ms-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  background: transparent;
}
.ms-stage[data-spec="m3"] .ms-range::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border: 0;
  background: transparent;
}
.ms-stage[data-spec="antd"] .ms-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 10px;
  height: 10px;
  background: transparent;
}
.ms-stage[data-spec="antd"] .ms-range::-moz-range-thumb {
  width: 10px;
  height: 10px;
  border: 0;
  background: transparent;
}
.ms-range:focus-visible {
  outline: 2px solid var(--ms-primary, #6750a4);
  outline-offset: 4px;
  border-radius: 8px;
}
.ms-tokens {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ms-chip {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.06);
  color: rgba(15, 23, 42, 0.76);
  font-variant-numeric: tabular-nums;
}
.ms-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-faint, rgba(148, 163, 184, 0.85));
}
@media (prefers-reduced-motion: reduce) {
  .ms-state-layer,
  .ms-handle,
  .ms-handle::after,
  .ms-label {
    transition: none !important;
  }
}
`;function U({entryId:p,schema:m}){const s=z(p,m),[r,x]=t.useState(()=>s.get("spec")),[c,h]=t.useState(()=>s.get("ticks")),[v,y]=t.useState(()=>s.get("disabled")),[d,o]=t.useState(60),[k,b]=t.useState(!1),[w,n]=t.useState(!1),[j,g]=t.useState(!1);t.useEffect(()=>s.subscribe(()=>{x(s.get("spec")),h(s.get("ticks")),y(s.get("disabled"))}),[s]);const l=v==="on",D=c==="on"?10:1,u=r==="m3"?10:5,f=`calc(${u}px + (100% - ${u*2}px) * ${d/100})`,N=e=>{l||(e.key==="PageUp"?(e.preventDefault(),o(i=>Math.min(100,i+20))):e.key==="PageDown"&&(e.preventDefault(),o(i=>Math.max(0,i-20))))},M=r==="m3"?["track 4px","handle 20px","state-layer 40px","label 28px","tick 2px@0.38"]:["rail 4px","railBg 0.04/0.06","handle 10→12px","dot 8px","motion 0.2s"];return a.jsxs(S,{entryId:p,schema:m,children:[a.jsxs("div",{className:"ms-stage","data-spec":r,"data-disabled":l?"true":"false","data-hover":k?"true":"false","data-active":w?"true":"false","data-focus":j?"true":"false",children:[a.jsxs("div",{className:"ms-head",children:[a.jsx("span",{children:r==="m3"?"Material 3 v0.192":"Ant Design 6.7.2"}),a.jsxs("span",{children:[d,"%"]})]}),a.jsxs("div",{className:"ms-track-wrap",onPointerEnter:()=>b(!0),onPointerLeave:()=>{b(!1),n(!1)},children:[a.jsx("div",{className:"ms-rail"}),a.jsx("div",{className:"ms-fill",style:{width:f}}),c==="on"&&a.jsx("div",{className:"ms-ticks","aria-hidden":"true",children:Array.from({length:11},(e,i)=>a.jsx("span",{className:"ms-tick","data-passed":i*10<=d?"true":"false"},i))}),a.jsxs("div",{className:"ms-thumb-anchor",style:{left:f},"aria-hidden":"true",children:[a.jsx("div",{className:"ms-label",children:d}),a.jsx("div",{className:"ms-state-layer"}),a.jsx("div",{className:"ms-handle"})]}),a.jsx("input",{className:"ms-range",type:"range",min:0,max:100,step:D,value:d,disabled:l,"aria-label":r==="m3"?"Material 3 规格滑杆 / Material 3 spec slider":"Ant Design 规格滑杆 / Ant Design spec slider","aria-valuetext":`${d}%（${r==="m3"?"Material 3 v0.192":"Ant Design 6.7.2"} 规格） / ${d}% (${r} spec)`,onPointerDown:()=>n(!0),onPointerUp:()=>n(!1),onPointerCancel:()=>n(!1),onFocus:()=>g(!0),onBlur:()=>{g(!1),n(!1)},onKeyDown:N,onChange:e=>o(Number(e.target.value))})]}),a.jsx("div",{className:"ms-tokens",children:M.map(e=>a.jsx("span",{className:"ms-chip",children:e},e))})]}),a.jsx("style",{children:P}),a.jsx("p",{className:"ms-hint",children:"键盘 Keyboard: ←/→ 步进 · PageUp/Down ±20 · Home/End 端点"})]})}export{U as default};
