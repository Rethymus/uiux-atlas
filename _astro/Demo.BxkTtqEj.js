import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{D as W,d as Z}from"./DemoStage.Dx5wmvI7.js";import{g as _}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const O=`
.jt-card {
  width: min(440px, calc(100% - 32px));
  padding: 20px 22px 18px;
  border-radius: 14px;
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg, #ffffff);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 12px;
  --jt-thumb-w: 26px;
}
.jt-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.jt-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text, #16181d);
}
.jt-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.jt-readout {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 14px;
  font-weight: 600;
  color: var(--accent, #1a69d2);
  font-variant-numeric: tabular-nums;
}
.jt-flick-btn {
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg-elev, #f6f7fb);
  color: var(--text, #16181d);
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  min-height: 28px;
}
.jt-flick-btn:hover {
  border-color: #1677ff;
  color: var(--accent, #1a69d2);
}
.jt-flick-btn:focus-visible {
  outline: 2px solid #1677ff;
  outline-offset: 2px;
}

/* 彩色纹理底带: 让 glass 激活态的 backdrop-filter 模糊近似清晰可见 */
.jt-backdrop {
  position: relative;
  padding: 12px 14px;
  border-radius: 12px;
  background:
    repeating-linear-gradient(
      115deg,
      rgba(22, 119, 255, 0.14) 0 14px,
      rgba(139, 92, 246, 0.14) 14px 28px,
      rgba(14, 165, 233, 0.12) 28px 42px
    ),
    var(--bg-elev, #f3f5fa);
  border: 1px solid color-mix(in srgb, var(--border, #d9d9d9) 80%, transparent);
}
.jt-shell {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  border-radius: 10px;
}

.jt-track {
  position: relative;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
  overflow: hidden;
  pointer-events: none;
}
.jt-fill {
  width: calc(var(--jt-thumb-w) / 2 + (100% - var(--jt-thumb-w)) * var(--val, 0.56));
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #1677ff, #38bdf8);
}

/* 目标形变包络虚线轮廓: 静止与减动效下也能直观预览 maxStretch 的面积守恒边界 */
.jt-envelope {
  position: absolute;
  top: 50%;
  left: calc(var(--jt-thumb-w) / 2 + (100% - var(--jt-thumb-w)) * var(--val, 0.56));
  width: calc(var(--jt-thumb-w) * (1 + var(--jt-stretch-max, 0.15)));
  height: calc(var(--jt-thumb-w) / (1 + var(--jt-stretch-max, 0.15)));
  border-radius: 999px;
  border: 1.5px dashed color-mix(in srgb, var(--accent, #1677ff) 55%, transparent);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

/* 视觉形变层: GPU transform-only scale(sx, sy), pointer-events: none */
.jt-thumb {
  position: absolute;
  top: 50%;
  left: calc(var(--jt-thumb-w) / 2 + (100% - var(--jt-thumb-w)) * var(--val, 0.56));
  width: var(--jt-thumb-w);
  height: var(--jt-thumb-w);
  border-radius: 999px;
  pointer-events: none;
  transform: translate(-50%, -50%) scale(var(--sx, 1), var(--sy, 1));
  will-change: transform;
  background: #ffffff;
  border: 2px solid #1677ff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}
.jt-shell[data-surface="solid"] .jt-thumb {
  background: #1677ff;
  border-color: #ffffff;
}
.jt-shell[data-surface="solid"][data-active="true"] .jt-thumb {
  background: #0958d9;
  box-shadow: 0 0 0 6px rgba(22, 119, 255, 0.2), 0 3px 10px rgba(0, 0, 0, 0.24);
}
/* Apple HIG Liquid Glass 激活语义的 Web 模糊+高光近似(非原生透镜折射) */
.jt-shell[data-surface="glass"][data-active="true"] .jt-thumb {
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(8px) saturate(1.8);
  -webkit-backdrop-filter: blur(8px) saturate(1.8);
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  box-shadow:
    inset 0 1px 2px rgba(255, 255, 255, 0.85),
    0 6px 18px rgba(15, 23, 42, 0.24);
}

/* 原生 range 透明伪元素方案(不用 opacity: 0, 强制高对比模式与无 :has() 下原生焦点环照常可见)
   特异性 (.jt-shell input[type="range"].jt-range = 0,3,1) 压过 global.css:3400-3486 */
.jt-shell input[type="range"].jt-range {
  -webkit-appearance: none;
  appearance: none;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 44px;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: grab;
}
.jt-shell input[type="range"].jt-range:active {
  cursor: grabbing;
}
.jt-shell input[type="range"].jt-range:focus {
  outline: none;
}
.jt-shell input[type="range"].jt-range:focus-visible {
  outline: 2px solid #1677ff;
  outline-offset: 4px;
  border-radius: 10px;
}
.jt-shell input[type="range"].jt-range::-webkit-slider-runnable-track {
  height: 6px;
  background: transparent;
  border: 0;
}
.jt-shell input[type="range"].jt-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: var(--jt-thumb-w);
  height: var(--jt-thumb-w);
  margin-top: calc((var(--jt-thumb-w) - 6px) / -2);
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
  transition: none;
}
.jt-shell input[type="range"].jt-range:hover::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range:active::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range:focus-visible::-webkit-slider-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range::-moz-range-track {
  height: 6px;
  background: transparent;
  border: 0;
}
.jt-shell input[type="range"].jt-range::-moz-range-progress {
  height: 6px;
  background: transparent;
  border: 0;
}
.jt-shell input[type="range"].jt-range::-moz-range-thumb {
  width: var(--jt-thumb-w);
  height: var(--jt-thumb-w);
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
  transition: none;
}
.jt-shell input[type="range"].jt-range:hover::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range:active::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}
.jt-shell input[type="range"].jt-range:focus-visible::-moz-range-thumb {
  background: transparent;
  border: 0;
  box-shadow: none;
  transform: none;
}

.jt-metrics {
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
.jt-metrics code {
  font-family: inherit;
  color: var(--text, #16181d);
}
.jt-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-dim, #5e6678);
}

/* 禁用脚本环境真降级: 隐藏视觉替身层, 还原原生 range 控件 */
@media (scripting: none) {
  .jt-track,
  .jt-envelope,
  .jt-thumb {
    display: none;
  }
  .jt-shell input[type="range"].jt-range {
    -webkit-appearance: auto;
    appearance: auto;
    accent-color: #1677ff;
  }
  .jt-shell input[type="range"].jt-range::-webkit-slider-runnable-track {
    all: revert;
  }
  .jt-shell input[type="range"].jt-range::-webkit-slider-thumb {
    all: revert;
  }
  .jt-shell input[type="range"].jt-range::-moz-range-track {
    all: revert;
  }
  .jt-shell input[type="range"].jt-range::-moz-range-thumb {
    all: revert;
  }
}

/* prefers-reduced-motion: 特异性 (0,4,0) 严格匹配上方 [data-surface][data-active] 规则,
   确保 glass/solid 两档在 RM 下均可靠退回高对比纯色变色 */
@media (prefers-reduced-motion: reduce) {
  .jt-thumb {
    transition: none;
    transform: translate(-50%, -50%) scale(1, 1);
  }
  .jt-shell[data-surface][data-active="true"] .jt-thumb {
    background: #0958d9;
    border: 2px solid #ffffff;
    box-shadow: 0 0 0 4px rgba(22, 119, 255, 0.25);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
`,Q=.004;function se({entryId:T,schema:z,locale:$}){const p=Z($),o=_(T,z),[j,P]=r.useState(()=>o.get("maxStretch")),[v,L]=r.useState(()=>o.get("stiffness")),[w,C]=r.useState(()=>o.get("damping")),[U,G]=r.useState(()=>o.get("surface")),[c,D]=r.useState(56),[M,R]=r.useState(!1),[b,q]=r.useState(!1),y=r.useRef(null),S=r.useRef(null),s=r.useRef({stretch:0,velocity:0,target:0,rafId:0,lastTime:0,lastMoveTime:0,lastVal:56,dragging:!1}),i=r.useRef({maxStretch:j,stiffness:v,damping:w,reducedMotion:b});i.current={maxStretch:j,stiffness:v,damping:w,reducedMotion:b},r.useEffect(()=>o.subscribe(()=>{P(o.get("maxStretch")),L(o.get("stiffness")),C(o.get("damping")),G(o.get("surface"))}),[o]),r.useEffect(()=>{if(typeof window>"u"||!window.matchMedia)return;const e=window.matchMedia("(prefers-reduced-motion: reduce)"),a=()=>q(e.matches);return a(),e.addEventListener("change",a),()=>e.removeEventListener("change",a)},[]);const l=r.useCallback(e=>{const n=1+i.current.maxStretch*1.25,h=Math.max(.75,1/n),u=Math.min(n,Math.max(h,1+e)),f=1/u;y.current&&(y.current.style.setProperty("--sx",u.toFixed(4)),y.current.style.setProperty("--sy",f.toFixed(4))),S.current&&(S.current.textContent=`${u.toFixed(2)}×${f.toFixed(2)}`)},[]),x=r.useCallback(()=>{const e=s.current;if(i.current.reducedMotion){e.stretch=0,e.velocity=0,e.target=0,l(0);return}if(e.rafId)return;e.lastTime=performance.now();const a=n=>{const{stiffness:h,damping:u,maxStretch:f,reducedMotion:m}=i.current;if(m){e.rafId=0,e.stretch=0,e.velocity=0,l(0);return}e.dragging&&n-e.lastMoveTime>90&&(e.target=f*.3);let g=Math.min((n-e.lastTime)/1e3,.032);for(e.lastTime=n;g>0;){const N=Math.min(g,Q),K=-h*(e.stretch-e.target)-u*e.velocity;e.velocity+=K*N,e.stretch+=e.velocity*N,g-=N}const k=f*1.25;if(e.stretch>k?(e.stretch=k,e.velocity>0&&(e.velocity=0)):e.stretch<-k&&(e.stretch=-k,e.velocity<0&&(e.velocity=0)),l(e.stretch),!e.dragging&&Math.abs(e.stretch-e.target)<5e-4&&Math.abs(e.velocity)<5e-4){e.stretch=e.target,e.velocity=0,e.rafId=0,l(e.target);return}e.rafId=requestAnimationFrame(a)};e.rafId=requestAnimationFrame(a)},[l]);r.useEffect(()=>{const e=s.current;b&&e.rafId&&(cancelAnimationFrame(e.rafId),e.rafId=0,e.stretch=0,e.velocity=0,l(0))},[b,l]),r.useEffect(()=>()=>{s.current.rafId&&cancelAnimationFrame(s.current.rafId)},[]),r.useEffect(()=>{if(!M)return;const e=()=>{R(!1),s.current.dragging=!1,s.current.target=0,x()};return window.addEventListener("pointerup",e),window.addEventListener("pointercancel",e),()=>{window.removeEventListener("pointerup",e),window.removeEventListener("pointercancel",e)}},[M,x]);const F=(e,a=!1)=>{const n=s.current,h=performance.now(),u=Math.max(h-n.lastMoveTime,8),f=Math.abs(e-n.lastVal)/u;if(n.lastVal=e,n.lastMoveTime=h,!i.current.reducedMotion){const m=i.current.maxStretch;if(a){const g=Math.max(m*8,1);n.target=0,n.velocity=Math.min(g,n.velocity+m*4)}else{const g=n.dragging?m*.32:0;n.target=Math.min(m,g+f*.65)}x()}D(e)},V=e=>{e.key==="PageUp"?(e.preventDefault(),F(Math.min(100,c+10),!0)):e.key==="PageDown"?(e.preventDefault(),F(Math.max(0,c-10),!0)):(e.key==="ArrowLeft"||e.key==="ArrowDown"||e.key==="ArrowRight"||e.key==="ArrowUp"||e.key==="Home"||e.key==="End")&&(s.current.dragging=!1)},H=()=>{const e=c>55?24:82,a=s.current;a.dragging=!1,a.lastVal=e,D(e),i.current.reducedMotion||(a.stretch=i.current.maxStretch,a.velocity=0,a.target=0,l(a.stretch),x())},d=w/(2*Math.sqrt(v)),I=d<.7?"欠阻尼回弹":d<.98?"轻过冲":"临界/过阻尼",E=d<.7?"Underdamped bounce":d<.98?"Gentle overshoot":"Critical / overdamped",A=p(I,E),J=p(`回弹强度 ${c}%（${A}，ζ=${d.toFixed(2)}） / Intensity ${c}% (${E}, ζ=${d.toFixed(2)})`,`Intensity ${c}% (${A}, ζ=${d.toFixed(2)})`),B={"--val":c/100};return t.jsxs(W,{entryId:T,schema:z,children:[t.jsxs("div",{className:"jt-card",children:[t.jsxs("div",{className:"jt-head",children:[t.jsx("label",{className:"jt-label",htmlFor:"jt-demo-range",children:p("果冻拇指 Jelly Thumb","Jelly Thumb")}),t.jsxs("div",{className:"jt-actions",children:[t.jsxs("span",{className:"jt-readout","aria-hidden":"true",children:[c,"%"]}),t.jsx("button",{type:"button",className:"jt-flick-btn",onClick:H,children:p("快拖弹跳测试 Flick","Flick")})]})]}),t.jsx("div",{className:"jt-backdrop",children:t.jsxs("div",{className:"jt-shell","data-surface":U,"data-active":M?"true":"false",style:B,children:[t.jsx("div",{className:"jt-track","aria-hidden":"true",children:t.jsx("div",{className:"jt-fill"})}),t.jsx("span",{className:"jt-envelope","aria-hidden":"true"}),t.jsx("span",{ref:y,className:"jt-thumb","aria-hidden":"true"}),t.jsx("input",{id:"jt-demo-range",className:"jt-range",type:"range",min:0,max:100,step:1,value:c,"aria-valuetext":J,onPointerDown:()=>{R(!0);const e=s.current;e.dragging=!0,e.lastMoveTime=performance.now(),i.current.reducedMotion||(e.target=i.current.maxStretch*.32,x())},onChange:e=>F(Number(e.target.value),!s.current.dragging),onKeyDown:V})]})}),t.jsxs("div",{className:"jt-metrics","aria-hidden":"true",children:[t.jsxs("span",{children:["ζ = ",t.jsx("code",{children:d.toFixed(2)})," (",p(I,E),")"]}),t.jsxs("span",{children:["cap: ",t.jsxs("code",{children:[(1+j).toFixed(2),"×",(1/(1+j)).toFixed(2)]})]}),t.jsxs("span",{children:["scale: ",t.jsx("code",{ref:S,children:"1.00×1.00"})]}),t.jsxs("span",{children:["k/c: ",t.jsxs("code",{children:[v,"/",w]})]}),b&&t.jsx("span",{children:p("RM: 变色降级","RM: color-only fallback")})]})]}),t.jsx("style",{children:O}),t.jsx("p",{className:"jt-hint",children:p("快拖或点 Flick 观察弹簧回弹 · APG: ←/→ ±1 · PageUp/Down ±10 · Home/End 端点","Drag fast or press Flick to see the spring settle · APG: ←/→ ±1 · PageUp/Down ±10 · Home/End ends")})]})}export{se as default};
