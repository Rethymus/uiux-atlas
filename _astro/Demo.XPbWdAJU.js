import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as l}from"./index.DLkBFFtG.js";import{g as Z}from"./color.wuk2HjYX.js";import{D as K}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const T=`
.ts-card {
  width: min(450px, calc(100% - 32px));
  padding: 20px 22px 18px;
  border-radius: 14px;
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg, #ffffff);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 10px;
  --ts-thumb: 20px;
}
.ts-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.ts-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text, #16181d);
}
.ts-readout {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 13px;
  font-weight: 600;
  color: var(--accent, #1a69d2);
  font-variant-numeric: tabular-nums;
}
.ts-shell {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  border-radius: 10px;
}

/* 统一坐标系: 轨道与分段容器左右内缩半拇指(10px),
   使 0%..100% 与拇指圆心行程 calc(10px + (100% - 20px) * ratio) 逐像素重合 */
.ts-rail {
  position: relative;
  width: calc(100% - var(--ts-thumb));
  margin: 0 calc(var(--ts-thumb) / 2);
  height: 4px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
  pointer-events: none;
}
.ts-fill {
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(var(--val, 0.6) * 100%);
  border-radius: 999px;
  background: #1677ff;
  transition: width 0.12s ease;
}
/* Material 3 _md-comp-slider.scss:104-116: active/inactive 刻度不透明度均为 0.38, 尺寸 2px */
.ts-tick {
  position: absolute;
  top: 50%;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: var(--text, #16181d);
  opacity: 0.38;
  transform: translate(-50%, -50%);
}
.ts-tick[data-passed="true"] {
  background: #ffffff;
  opacity: 0.38;
}
/* AntD dotSize 8px 语义: marks 非等距模式强调每个合法标尺圆点 */
.ts-shell[data-snap-mode="marks"] .ts-tick {
  width: 8px;
  height: 8px;
  opacity: 1;
  background: var(--bg, #ffffff);
  border: 2px solid color-mix(in srgb, var(--text, #000) 24%, transparent);
}
.ts-shell[data-snap-mode="marks"] .ts-tick[data-passed="true"] {
  border-color: #1677ff;
  background: var(--bg, #ffffff);
  opacity: 1;
}

/* segmented 变体: 与拇指行程同左右边界; 列宽按相邻档跨度动态传 fr(marks 非等距精确对齐) */
.ts-segments {
  width: calc(100% - var(--ts-thumb));
  margin: 0 calc(var(--ts-thumb) / 2);
  height: 8px;
  display: grid;
  gap: 3px;
  pointer-events: none;
}
.ts-seg {
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
  transition: background-color 0.12s ease;
}
.ts-seg[data-active="true"] {
  background: #1677ff;
}

/* 视觉拇指双层分离: 外层保持稳定 DOM 身份负责 left 平滑过渡, 内层用双 keyframes 交替触发脉冲 */
.ts-thumb {
  position: absolute;
  top: 50%;
  left: calc(var(--ts-thumb) / 2 + (100% - var(--ts-thumb)) * var(--val, 0.6));
  width: var(--ts-thumb);
  height: var(--ts-thumb);
  transform: translate(-50%, -50%);
  pointer-events: none;
  transition: left 0.12s ease;
}
.ts-thumb-core {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #1677ff;
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28);
  transition: box-shadow 0.15s ease;
}
.ts-thumb-core[data-pulse="a"] {
  animation: ts-snap-pulse-a 80ms ease-out;
}
.ts-thumb-core[data-pulse="b"] {
  animation: ts-snap-pulse-b 80ms ease-out;
}
@keyframes ts-snap-pulse-a {
  0% { transform: scale(1); }
  45% { transform: scale(var(--ts-pulse-scale, 1.08)); }
  100% { transform: scale(1); }
}
@keyframes ts-snap-pulse-b {
  0% { transform: scale(1); }
  45% { transform: scale(var(--ts-pulse-scale, 1.08)); }
  100% { transform: scale(1); }
}

/* 原生 range 透明伪元素方案: 特异性 (0,3,1) 压过 global.css:3400-3486,
   避免 margin:-6px 上移命中区且无需 opacity:0 即可保留原生焦点环与高对比模式 */
.ts-shell input[type="range"].ts-range {
  -webkit-appearance: none;
  appearance: none;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 44px;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}
.ts-shell input[type="range"].ts-range:focus {
  outline: none;
}
.ts-shell input[type="range"].ts-range:focus-visible {
  outline: 2px solid #1677ff;
  outline-offset: 4px;
  border-radius: 10px;
}
.ts-shell input[type="range"].ts-range::-webkit-slider-runnable-track {
  height: 4px;
  background: transparent;
  border: 0;
}
.ts-shell input[type="range"].ts-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: var(--ts-thumb);
  height: var(--ts-thumb);
  margin-top: calc((var(--ts-thumb) - 4px) / -2);
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
  transition: none;
}
.ts-shell input[type="range"].ts-range:hover::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range:active::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range:focus-visible::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range::-moz-range-track {
  height: 4px;
  background: transparent;
  border: 0;
}
.ts-shell input[type="range"].ts-range::-moz-range-progress {
  height: 4px;
  background: transparent;
  border: 0;
}
.ts-shell input[type="range"].ts-range::-moz-range-thumb {
  width: var(--ts-thumb);
  height: var(--ts-thumb);
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
  transition: none;
}
.ts-shell input[type="range"].ts-range:hover::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range:active::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.ts-shell input[type="range"].ts-range:focus-visible::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}

.ts-marks-row {
  position: relative;
  height: 20px;
  margin-top: -4px;
}
.ts-mark-btn {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  padding: 2px 4px;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--text-dim, #5e6678);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}
.ts-mark-btn[data-current="true"] {
  color: var(--accent, #1a69d2);
  font-weight: 700;
}

.ts-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  padding-top: 8px;
  border-top: 1px dashed var(--border, #e5e7eb);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--text-dim, #5e6678);
  font-variant-numeric: tabular-nums;
}
.ts-metrics code {
  font-family: inherit;
  color: var(--text, #16181d);
}
.ts-warn {
  color: var(--text, #16181d);
  background: rgba(245, 158, 11, 0.22);
  padding: 0 6px;
  border-radius: 4px;
  font-weight: 600;
}
.ts-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-dim, #5e6678);
}

/* 禁用脚本环境真降级: 隐藏自定义装饰层, 还原原生 range 视觉 */
@media (scripting: none) {
  .ts-rail,
  .ts-segments,
  .ts-thumb {
    display: none;
  }
  .ts-shell input[type="range"].ts-range {
    -webkit-appearance: auto;
    appearance: auto;
    accent-color: #1677ff;
  }
  .ts-shell input[type="range"].ts-range::-webkit-slider-runnable-track {
    all: revert;
  }
  .ts-shell input[type="range"].ts-range::-webkit-slider-thumb {
    all: revert;
  }
  .ts-shell input[type="range"].ts-range::-moz-range-track {
    all: revert;
  }
  .ts-shell input[type="range"].ts-range::-moz-range-thumb {
    all: revert;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ts-fill,
  .ts-seg,
  .ts-thumb,
  .ts-thumb-core {
    transition: none;
  }
  .ts-thumb-core[data-pulse="a"],
  .ts-thumb-core[data-pulse="b"] {
    animation: none;
    box-shadow: 0 0 0 4px rgba(22, 119, 255, 0.28);
  }
}
`,F=[{value:0,shortLabel:"仅音频",displayZh:"仅音频 (0%)",zh:"仅音频（0% · 第 1 / 5 档）",en:"Audio only (0%, stop 1 of 5)"},{value:15,shortLabel:"省流",displayZh:"省流 360p (15%)",zh:"省流 360p（15% · 第 2 / 5 档）",en:"Saver 360p (15%, stop 2 of 5)"},{value:35,shortLabel:"标清",displayZh:"标清 720p (35%)",zh:"标清 720p（35% · 第 3 / 5 档）",en:"Standard 720p (35%, stop 3 of 5)"},{value:65,shortLabel:"高清",displayZh:"高清 1080p (65%)",zh:"高清 1080p（65% · 第 4 / 5 档）",en:"HD 1080p (65%, stop 4 of 5)"},{value:100,shortLabel:"无损",displayZh:"无损 4K (100%)",zh:"无损 4K（100% · 第 5 / 5 档）",en:"Lossless 4K (100%, stop 5 of 5)"}];function H(h){const o=Math.max(2,Math.round(h)),r=[];for(let n=0;n<o;n+=1){const m=n===o-1?100:Number((100*n/(o-1)).toFixed(1)),p=Math.round(m);r.push({value:m,shortLabel:`${p}%`,displayZh:`第 ${n+1}/${o} 档 (${p}%)`,zh:`第 ${n+1} / ${o} 档 · ${p}%`,en:`Stop ${n+1} of ${o} (${p}%)`})}return r}function X({entryId:h,schema:o}){const r=Z(h,o),[n,m]=l.useState(()=>r.get("steps")),[p,w]=l.useState(()=>r.get("ticks")),[g,j]=l.useState(()=>r.get("variant")),[c,z]=l.useState(()=>r.get("snapMode")),[N,S]=l.useState(3),[M,D]=l.useState("idle"),f=l.useRef(null);l.useEffect(()=>r.subscribe(()=>{m(r.get("steps")),w(r.get("ticks")),j(r.get("variant")),z(r.get("snapMode"))}),[r]);const s=l.useMemo(()=>c==="marks"?F:H(n),[c,n]),i=Math.min(s.length-1,Math.max(0,N)),u=s[i],$=u.value/100,x=p==="show"||p==="auto"&&s.length<=10,d=t=>{const a=Math.min(s.length-1,Math.max(0,t));a!==i&&(S(a),D(b=>b==="a"?"b":"a"))},L=t=>{let a=0,b=1/0;s.forEach((P,R)=>{const y=Math.abs(P.value-t);y<b&&(b=y,a=R)}),d(a)},A=t=>{t.key==="ArrowRight"||t.key==="ArrowUp"?(t.preventDefault(),d(i+1)):t.key==="ArrowLeft"||t.key==="ArrowDown"?(t.preventDefault(),d(i-1)):t.key==="PageUp"?(t.preventDefault(),d(i+2)):t.key==="PageDown"?(t.preventDefault(),d(i-2)):t.key==="Home"?(t.preventDefault(),d(0)):t.key==="End"&&(t.preventDefault(),d(s.length-1))},U=s.slice(1).map((t,a)=>`${Number((t.value-s[a].value).toFixed(2))}fr`).join(" "),v=Math.max(1,s.length-1),k=c==="dots"?100%v===0?100/v:"any":1,C={"--val":$},E=`${u.zh} / ${u.en}`,I=c==="marks"||s.length<=7;return e.jsxs(K,{entryId:h,schema:o,children:[e.jsxs("div",{className:"ts-card",children:[e.jsxs("div",{className:"ts-head",children:[e.jsx("label",{className:"ts-label",htmlFor:"ts-demo-range",children:c==="marks"?"清晰度标尺 Quality Marks":"离散档位 Discrete Steps"}),e.jsx("span",{className:"ts-readout","aria-hidden":"true",children:u.displayZh})]}),e.jsxs("div",{className:"ts-shell","data-variant":g,"data-snap-mode":c,style:C,children:[g==="segmented"?e.jsx("div",{className:"ts-segments",style:{gridTemplateColumns:U},"aria-hidden":"true",children:s.slice(1).map((t,a)=>e.jsx("span",{className:"ts-seg","data-active":a<i?"true":"false"},a))}):e.jsxs("div",{className:"ts-rail","aria-hidden":"true",children:[e.jsx("div",{className:"ts-fill"}),x&&s.map((t,a)=>e.jsx("span",{className:"ts-tick","data-passed":a<=i?"true":"false",style:{left:`${t.value}%`}},a))]}),e.jsx("span",{className:"ts-thumb","aria-hidden":"true",children:e.jsx("span",{className:"ts-thumb-core","data-pulse":M})}),e.jsx("input",{ref:f,id:"ts-demo-range",className:"ts-range",type:"range",min:0,max:100,step:k,value:u.value,"aria-valuetext":E,onChange:t=>L(Number(t.target.value)),onKeyDown:A})]}),I&&e.jsx("div",{className:"ts-marks-row","aria-hidden":"true",children:s.map((t,a)=>e.jsx("span",{className:"ts-mark-btn","data-current":a===i?"true":"false",style:{left:`calc(10px + (100% - 20px) * ${t.value/100})`},onClick:()=>{d(a),f.current?.focus()},children:t.shortLabel},a))}),e.jsxs("div",{className:"ts-metrics","aria-hidden":"true",children:[e.jsxs("span",{children:["stops: ",e.jsx("code",{children:s.length})," (max=",e.jsx("code",{children:"100%"}),")"]}),e.jsxs("span",{children:["step: ",e.jsx("code",{children:k})]}),e.jsxs("span",{children:["ticks: ",e.jsx("code",{children:x?"visible":"hidden"}),p==="auto"?s.length<=10?" (WinUI ≤10)":" (WinUI >10)":""]}),c==="dots"&&n<4&&e.jsx("span",{className:"ts-warn",children:"WinUI: <4 档建议改用 Radio"})]})]}),e.jsx("style",{children:T}),e.jsx("p",{className:"ts-hint",children:"APG 键位: ←/↓ 上一档 · →/↑ 下一档 · PageUp/Down ±2 档 · Home/End 首末档"})]})}export{X as default};
