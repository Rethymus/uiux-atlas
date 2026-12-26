import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as M}from"./color.wuk2HjYX.js";import{D as T}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const Z=`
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
`,x={time:{labelZh:"播放进度",labelEn:"Playback Time",min:0,max:180,step:1,pageStep:15,formatShort:e=>`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`,formatAriaZh:e=>`${Math.floor(e/60)}分${e%60}秒（共 3分00秒）`,formatAria:e=>`${Math.floor(e/60)}分${e%60}秒（共 3分00秒） / ${Math.floor(e/60)}m ${e%60}s of 3m 00s`},percent:{labelZh:"屏幕亮度",labelEn:"Brightness",min:0,max:100,step:1,pageStep:10,formatShort:e=>`${e}%`,formatAriaZh:e=>`亮度 ${e}%`,formatAria:e=>`亮度 ${e}% / Brightness ${e}%`},temp:{labelZh:"空调目标温度",labelEn:"Target Temp",min:16,max:30,step:.5,pageStep:2,formatShort:e=>`${e.toFixed(1)}°C`,formatAriaZh:e=>`目标温度 ${e.toFixed(1)} 摄氏度`,formatAria:e=>`目标温度 ${e.toFixed(1)} 摄氏度 / Target ${e.toFixed(1)} degrees Celsius`}};function U({entryId:e,schema:d}){const n=M(e,d),[f,g]=o.useState(()=>n.get("visibility")),[h,y]=o.useState(()=>n.get("bubbleHeight")),[w,k]=o.useState(()=>n.get("placement")),[S,j]=o.useState(()=>n.get("format")),[z,F]=o.useState(.5),[c,s]=o.useState(!1),[$,m]=o.useState(!1),[E,p]=o.useState(!1);o.useEffect(()=>n.subscribe(()=>{g(n.get("visibility")),y(n.get("bubbleHeight")),k(n.get("placement")),j(n.get("format"))}),[n]),o.useEffect(()=>{if(!c)return;const r=()=>s(!1);return window.addEventListener("pointerup",r),window.addEventListener("pointercancel",r),()=>{window.removeEventListener("pointerup",r),window.removeEventListener("pointercancel",r)}},[c]);const t=x[S]??x.time,A=t.min+Math.round((t.max-t.min)*z/t.step)*t.step,i=Math.min(t.max,Math.max(t.min,Number(A.toFixed(2)))),v=(i-t.min)/(t.max-t.min),u=f==="always"||c||E||f==="hover"&&$,l=r=>{const b=Math.min(t.max,Math.max(t.min,r));F((b-t.min)/(t.max-t.min))},N=r=>{let b=!1;try{b=r.currentTarget.matches(":focus-visible")}catch{b=!1}p(b)},P=r=>{p(!0),r.key==="PageUp"?(r.preventDefault(),l(i+t.pageStep)):r.key==="PageDown"&&(r.preventDefault(),l(i-t.pageStep))},D={"--val":v};return a.jsxs(T,{entryId:e,schema:d,children:[a.jsxs("div",{className:"tvb-card","data-placement":w,children:[a.jsxs("div",{className:"tvb-head",children:[a.jsxs("label",{className:"tvb-label",htmlFor:"tvb-demo-range",children:[t.labelZh," ",t.labelEn]}),a.jsxs("span",{className:"tvb-sub","aria-hidden":"true",children:[t.formatShort(t.min)," – ",t.formatShort(t.max)]})]}),a.jsxs("div",{className:"tvb-rail-wrap",style:D,onPointerEnter:()=>m(!0),onPointerLeave:()=>m(!1),children:[a.jsx("output",{className:"tvb-bubble",htmlFor:"tvb-demo-range","data-open":u?"true":"false","aria-hidden":"true",children:t.formatShort(i)}),a.jsx("input",{id:"tvb-demo-range",className:"tvb-range",type:"range",min:t.min,max:t.max,step:t.step,value:i,"aria-valuetext":t.formatAria(i),onChange:r=>l(Number(r.target.value)),onPointerDown:()=>{s(!0),p(!1)},onPointerUp:()=>s(!1),onPointerCancel:()=>s(!1),onFocus:N,onBlur:()=>p(!1),onKeyDown:P})]}),a.jsxs("div",{className:"tvb-meta","aria-hidden":"true",children:[a.jsxs("span",{children:["aria-valuetext: ",a.jsx("code",{children:t.formatAriaZh(i)})]}),a.jsxs("span",{children:["h: ",a.jsxs("code",{children:[h,"px"]})]}),a.jsxs("span",{children:["--val: ",a.jsx("code",{children:v.toFixed(2)})]}),a.jsxs("span",{children:["bubble: ",a.jsx("code",{children:u?"open":"idle"})]})]})]}),a.jsx("style",{children:Z}),a.jsx("p",{className:"tvb-hint",children:"按住拖或 Tab 聚焦出气泡 · APG: ←/→ 步进 · PageUp/Down 大步 · Home/End 端点"})]})}export{U as default};
