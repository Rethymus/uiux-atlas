import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{D as B,d as H}from"./DemoStage.Dx5wmvI7.js";import{g as C}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const L=`
.tvb-card {
  width: min(440px, calc(100% - 32px));
  padding: 22px 24px 20px;
  border-radius: 14px;
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg, #ffffff);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 10px;
  --tvb-thumb: 20px;
  --tvb-track: 4px;
}
.tvb-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.tvb-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text, #16181d);
}
.tvb-sub {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
  color: var(--text-dim, #5e6678);
  font-variant-numeric: tabular-nums;
}
/* 上下留足 38px 余量, 保证 placement="bottom" 且 bubbleHeight=36px 时不压分割线 */
.tvb-rail-wrap {
  position: relative;
  margin: 38px 0 38px;
  display: flex;
  align-items: center;
}
/* 气泡: Ana Tudor 半拇指补偿公式 left = thumb/2 + (100% - thumb) * --val */
.tvb-bubble {
  position: absolute;
  left: calc(var(--tvb-thumb) / 2 + (100% - var(--tvb-thumb)) * var(--val, 0.5));
  height: var(--tvb-bubble-h, 28px);
  min-width: 44px;
  padding: 0 10px;
  border-radius: 999px;
  /* 白字在 #1677ff 上对比度仅 4.10:1(<4.5:1 AA), 压暗 18% 至 #1262d1 达 5.69:1 */
  background: color-mix(in srgb, var(--tvb-accent, #1677ff) 82%, #000000);
  color: #ffffff;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.16);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
  z-index: 2;
}
.tvb-card[data-placement="top"] .tvb-bubble {
  bottom: calc(100% + 2px);
  transform: translate(-50%, 6px) scale(0.86);
  transform-origin: center bottom;
}
.tvb-card[data-placement="top"] .tvb-bubble[data-open="true"] {
  opacity: 1;
  transform: translate(-50%, 0) scale(1);
}
.tvb-card[data-placement="bottom"] .tvb-bubble {
  top: calc(100% + 2px);
  transform: translate(-50%, -6px) scale(0.86);
  transform-origin: center top;
}
.tvb-card[data-placement="bottom"] .tvb-bubble[data-open="true"] {
  opacity: 1;
  transform: translate(-50%, 0) scale(1);
}

/* clip-path 尖角: 按 placement 翻转朝向 */
.tvb-bubble::after {
  content: "";
  position: absolute;
  left: 50%;
  translate: -50% 0;
  width: 10px;
  height: 6px;
  background: color-mix(in srgb, var(--tvb-accent, #1677ff) 82%, #000000);
}
.tvb-card[data-placement="top"] .tvb-bubble::after {
  top: calc(100% - 1px);
  clip-path: polygon(50% 100%, 0 0, 100% 0);
}
.tvb-card[data-placement="bottom"] .tvb-bubble::after {
  bottom: calc(100% - 1px);
  clip-path: polygon(50% 0, 0 100%, 100% 100%);
}

/* 特异性 (.tvb-card input[type="range"].tvb-range = 0,3,1) 压过 global.css:3400-3486 */
.tvb-card input[type="range"].tvb-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 44px;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  accent-color: var(--tvb-accent, #1677ff);
}
.tvb-card input[type="range"].tvb-range:focus {
  outline: none;
}
.tvb-card input[type="range"].tvb-range:focus-visible {
  outline: 2px solid var(--tvb-accent, #1677ff);
  outline-offset: 4px;
  border-radius: 8px;
}

/* WebKit / Blink 轨道与 20px 拇指(与 Firefox 独立分块; 显式清除 global.css 缩放/边框继承) */
.tvb-card input[type="range"].tvb-range::-webkit-slider-runnable-track {
  height: var(--tvb-track);
  border-radius: 999px;
  background:
    linear-gradient(var(--tvb-accent, #1677ff) 0 0) 0 / calc(var(--val, 0.5) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.tvb-card input[type="range"].tvb-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  box-sizing: border-box;
  width: var(--tvb-thumb);
  height: var(--tvb-thumb);
  border-radius: 50%;
  background: var(--tvb-accent, #1677ff);
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  margin-top: calc((var(--tvb-thumb) - var(--tvb-track)) / -2);
  transform: none;
  transition: box-shadow 0.2s ease;
}
.tvb-card input[type="range"].tvb-range:hover::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 8px color-mix(in srgb, var(--tvb-accent, #1677ff) 16%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.3);
}
.tvb-card input[type="range"].tvb-range:active::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 10px color-mix(in srgb, var(--tvb-accent, #1677ff) 20%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.32);
}
.tvb-card input[type="range"].tvb-range:focus-visible::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
}

/* Firefox 独立分块(含 hover / active / focus-visible 全覆写) */
.tvb-card input[type="range"].tvb-range::-moz-range-track {
  height: var(--tvb-track);
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.tvb-card input[type="range"].tvb-range::-moz-range-progress {
  height: var(--tvb-track);
  border-radius: 999px;
  background: var(--tvb-accent, #1677ff);
}
.tvb-card input[type="range"].tvb-range::-moz-range-thumb {
  box-sizing: border-box;
  width: var(--tvb-thumb);
  height: var(--tvb-thumb);
  border-radius: 50%;
  background: var(--tvb-accent, #1677ff);
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  transform: none;
  transition: box-shadow 0.2s ease;
}
.tvb-card input[type="range"].tvb-range:hover::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 8px color-mix(in srgb, var(--tvb-accent, #1677ff) 16%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.3);
}
.tvb-card input[type="range"].tvb-range:active::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 10px color-mix(in srgb, var(--tvb-accent, #1677ff) 20%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.32);
}
.tvb-card input[type="range"].tvb-range:focus-visible::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
}

.tvb-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px 12px;
  padding-top: 8px;
  border-top: 1px dashed var(--border, #e5e7eb);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--text-dim, #5e6678);
  font-variant-numeric: tabular-nums;
}
.tvb-meta code {
  font-family: inherit;
  color: var(--text, #16181d);
}
.tvb-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-dim, #5e6678);
}

/* prefers-reduced-motion: 气泡不消失, 仅关闭缩放/淡入过渡(同特异性靠后覆写) */
@media (prefers-reduced-motion: reduce) {
  .tvb-bubble {
    transition: none;
  }
  .tvb-card[data-placement="top"] .tvb-bubble,
  .tvb-card[data-placement="bottom"] .tvb-bubble {
    transform: translate(-50%, 0) scale(1);
  }
  .tvb-card input[type="range"].tvb-range::-webkit-slider-thumb {
    transition: none;
  }
  .tvb-card input[type="range"].tvb-range::-moz-range-thumb {
    transition: none;
  }
}
`,K=n=>({time:{label:n("播放进度 Playback Time","Playback Time"),min:0,max:180,step:1,pageStep:15,formatShort:t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`,formatSample:t=>n(`${Math.floor(t/60)}分${t%60}秒（共 3分00秒）`,`${Math.floor(t/60)}m ${t%60}s of 3m 00s`),formatAria:t=>n(`${Math.floor(t/60)}分${t%60}秒（共 3分00秒） / ${Math.floor(t/60)}m ${t%60}s of 3m 00s`,`${Math.floor(t/60)}m ${t%60}s of 3m 00s`)},percent:{label:n("屏幕亮度 Brightness","Brightness"),min:0,max:100,step:1,pageStep:10,formatShort:t=>`${t}%`,formatSample:t=>n(`亮度 ${t}%`,`Brightness ${t}%`),formatAria:t=>n(`亮度 ${t}% / Brightness ${t}%`,`Brightness ${t}%`)},temp:{label:n("空调目标温度 Target Temp","Target Temp"),min:16,max:30,step:.5,pageStep:2,formatShort:t=>`${t.toFixed(1)}°C`,formatSample:t=>n(`目标温度 ${t.toFixed(1)} 摄氏度`,`Target ${t.toFixed(1)} degrees Celsius`),formatAria:t=>n(`目标温度 ${t.toFixed(1)} 摄氏度 / Target ${t.toFixed(1)} degrees Celsius`,`Target ${t.toFixed(1)} degrees Celsius`)}});function q({entryId:n,schema:t,locale:h}){const m=H(h),o=C(n,t),f=K(m),[v,w]=i.useState(()=>o.get("visibility")),[y,k]=i.useState(()=>o.get("bubbleHeight")),[S,j]=i.useState(()=>o.get("placement")),[$,F]=i.useState(()=>o.get("format")),[z,T]=i.useState(.5),[l,p]=i.useState(!1),[P,g]=i.useState(!1),[D,c]=i.useState(!1);i.useEffect(()=>o.subscribe(()=>{w(o.get("visibility")),k(o.get("bubbleHeight")),j(o.get("placement")),F(o.get("format"))}),[o]),i.useEffect(()=>{if(!l)return;const r=()=>p(!1);return window.addEventListener("pointerup",r),window.addEventListener("pointercancel",r),()=>{window.removeEventListener("pointerup",r),window.removeEventListener("pointercancel",r)}},[l]);const e=f[$]??f.time,E=e.min+Math.round((e.max-e.min)*z/e.step)*e.step,s=Math.min(e.max,Math.max(e.min,Number(E.toFixed(2)))),u=(s-e.min)/(e.max-e.min),x=v==="always"||l||D||v==="hover"&&P,d=r=>{const b=Math.min(e.max,Math.max(e.min,r));T((b-e.min)/(e.max-e.min))},M=r=>{let b=!1;try{b=r.currentTarget.matches(":focus-visible")}catch{b=!1}c(b)},N=r=>{c(!0),r.key==="PageUp"?(r.preventDefault(),d(s+e.pageStep)):r.key==="PageDown"&&(r.preventDefault(),d(s-e.pageStep))},A={"--val":u};return a.jsxs(B,{entryId:n,schema:t,children:[a.jsxs("div",{className:"tvb-card","data-placement":S,children:[a.jsxs("div",{className:"tvb-head",children:[a.jsx("label",{className:"tvb-label",htmlFor:"tvb-demo-range",children:e.label}),a.jsxs("span",{className:"tvb-sub","aria-hidden":"true",children:[e.formatShort(e.min)," – ",e.formatShort(e.max)]})]}),a.jsxs("div",{className:"tvb-rail-wrap",style:A,onPointerEnter:()=>g(!0),onPointerLeave:()=>g(!1),children:[a.jsx("output",{className:"tvb-bubble",htmlFor:"tvb-demo-range","data-open":x?"true":"false","aria-hidden":"true",children:e.formatShort(s)}),a.jsx("input",{id:"tvb-demo-range",className:"tvb-range",type:"range",min:e.min,max:e.max,step:e.step,value:s,"aria-valuetext":e.formatAria(s),onChange:r=>d(Number(r.target.value)),onPointerDown:()=>{p(!0),c(!1)},onPointerUp:()=>p(!1),onPointerCancel:()=>p(!1),onFocus:M,onBlur:()=>c(!1),onKeyDown:N})]}),a.jsxs("div",{className:"tvb-meta","aria-hidden":"true",children:[a.jsxs("span",{children:["aria-valuetext: ",a.jsx("code",{children:e.formatSample(s)})]}),a.jsxs("span",{children:["h: ",a.jsxs("code",{children:[y,"px"]})]}),a.jsxs("span",{children:["--val: ",a.jsx("code",{children:u.toFixed(2)})]}),a.jsxs("span",{children:["bubble: ",a.jsx("code",{children:x?"open":"idle"})]})]})]}),a.jsx("style",{children:L}),a.jsx("p",{className:"tvb-hint",children:m("按住拖或 Tab 聚焦出气泡 · APG: ←/→ 步进 · PageUp/Down 大步 · Home/End 端点","Drag or Tab to show the bubble · APG: ←/→ steps · PageUp/Down pages · Home/End ends")})]})}export{q as default};
