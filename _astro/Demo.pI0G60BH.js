import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{D as P,d as $}from"./DemoStage.Dx5wmvI7.js";import{g as A}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const E=`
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
`;function T({entryId:m,schema:c,locale:h}){const n=$(h),t=A(m,c),[d,v]=r.useState(()=>t.get("spec")),[g,y]=r.useState(()=>t.get("ticks")),[k,w]=r.useState(()=>t.get("disabled")),[e,l]=r.useState(60),[j,b]=r.useState(!1),[D,o]=r.useState(!1),[N,u]=r.useState(!1);r.useEffect(()=>t.subscribe(()=>{v(t.get("spec")),y(t.get("ticks")),w(t.get("disabled"))}),[t]);const p=k==="on",M=g==="on"?10:1,f=d==="m3"?10:5,x=`calc(${f}px + (100% - ${f*2}px) * ${e/100})`,z=s=>{p||(s.key==="PageUp"?(s.preventDefault(),l(i=>Math.min(100,i+20))):s.key==="PageDown"&&(s.preventDefault(),l(i=>Math.max(0,i-20))))},S=d==="m3"?["track 4px","handle 20px","state-layer 40px","label 28px","tick 2px@0.38"]:["rail 4px","railBg 0.04/0.06","handle 10→12px","dot 8px","motion 0.2s"];return a.jsxs(P,{entryId:m,schema:c,children:[a.jsxs("div",{className:"ms-stage","data-spec":d,"data-disabled":p?"true":"false","data-hover":j?"true":"false","data-active":D?"true":"false","data-focus":N?"true":"false",children:[a.jsxs("div",{className:"ms-head",children:[a.jsx("span",{children:d==="m3"?"Material 3 v0.192":"Ant Design 6.7.2"}),a.jsxs("span",{children:[e,"%"]})]}),a.jsxs("div",{className:"ms-track-wrap",onPointerEnter:()=>b(!0),onPointerLeave:()=>{b(!1),o(!1)},children:[a.jsx("div",{className:"ms-rail"}),a.jsx("div",{className:"ms-fill",style:{width:x}}),g==="on"&&a.jsx("div",{className:"ms-ticks","aria-hidden":"true",children:Array.from({length:11},(s,i)=>a.jsx("span",{className:"ms-tick","data-passed":i*10<=e?"true":"false"},i))}),a.jsxs("div",{className:"ms-thumb-anchor",style:{left:x},"aria-hidden":"true",children:[a.jsx("div",{className:"ms-label",children:e}),a.jsx("div",{className:"ms-state-layer"}),a.jsx("div",{className:"ms-handle"})]}),a.jsx("input",{className:"ms-range",type:"range",min:0,max:100,step:M,value:e,disabled:p,"aria-label":d==="m3"?n("Material 3 规格滑杆 / Material 3 spec slider","Material 3 spec slider"):n("Ant Design 规格滑杆 / Ant Design spec slider","Ant Design spec slider"),"aria-valuetext":d==="m3"?n(`${e}%（Material 3 v0.192 规格） / ${e}% (m3 spec)`,`${e}% (Material 3 v0.192 spec)`):n(`${e}%（Ant Design 6.7.2 规格） / ${e}% (antd spec)`,`${e}% (Ant Design 6.7.2 spec)`),onPointerDown:()=>o(!0),onPointerUp:()=>o(!1),onPointerCancel:()=>o(!1),onFocus:()=>u(!0),onBlur:()=>{u(!1),o(!1)},onKeyDown:z,onChange:s=>l(Number(s.target.value))})]}),a.jsx("div",{className:"ms-tokens",children:S.map(s=>a.jsx("span",{className:"ms-chip",children:s},s))})]}),a.jsx("style",{children:E}),a.jsx("p",{className:"ms-hint",children:n("键盘 Keyboard: ←/→ 步进 · PageUp/Down ±20 · Home/End 端点","Keyboard: ←/→ step · PageUp/Down ±20 · Home/End endpoints")})]})}export{T as default};
