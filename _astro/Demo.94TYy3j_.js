import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as z}from"./color.wuk2HjYX.js";import{D as j}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const S=`
.sf-card {
  width: min(440px, calc(100% - 32px));
  padding: 20px 22px 18px;
  border-radius: 14px;
  border: 1px solid var(--border, #d9d9d9);
  background: var(--bg, #ffffff);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sf-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.sf-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text, #16181d);
}
.sf-readout {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 14px;
  font-weight: 600;
  color: var(--accent, #1a69d2);
  font-variant-numeric: tabular-nums;
}
.sf-control {
  position: relative;
  display: flex;
  align-items: center;
}

/* 特异性 (.sf-card input[type="range"].sf-range = 0,3,1) 压过 global.css:3400 input[type="range"] (0,1,1) */
.sf-card input[type="range"].sf-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 44px;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  accent-color: var(--sf-fill, #1677ff);
}
.sf-card input[type="range"].sf-range:focus {
  outline: none;
}
.sf-card input[type="range"].sf-range:focus-visible {
  outline: 2px solid var(--sf-fill, #1677ff);
  outline-offset: 4px;
  border-radius: 8px;
}

/* ── 原生 accent-color 对照档: 用 all: revert 彻底还原 UA 原生滑杆, 覆盖 global.css:3408-3483 ── */
.sf-card[data-fill-style="accent"] input[type="range"].sf-range {
  -webkit-appearance: auto;
  appearance: auto;
  height: 44px;
  margin: 0;
  accent-color: var(--sf-fill, #1677ff);
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-webkit-slider-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:hover::-webkit-slider-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:active::-webkit-slider-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:focus-visible::-webkit-slider-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-moz-range-track {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-moz-range-progress {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range::-moz-range-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:hover::-moz-range-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:active::-moz-range-thumb {
  all: revert;
}
.sf-card[data-fill-style="accent"] input[type="range"].sf-range:focus-visible::-moz-range-thumb {
  all: revert;
}

/* ── WebKit / Blink 轨道(与 Firefox 严禁逗号合并; 刻度统一对齐 M3 2px@0.38 不透明度) ── */
.sf-card[data-fill-style="solid"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background:
    linear-gradient(var(--sf-fill, #1677ff) 0 0) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.sf-card[data-fill-style="solid"][data-ticks="on"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  background:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--text, #000) 38%, transparent) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    linear-gradient(var(--sf-fill, #1677ff) 0 0) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}

/* 波形斜纹填充(纯 CSS repeating-linear-gradient + --val 截断, 零动画静态纹理) */
.sf-card[data-fill-style="wave"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background:
    repeating-linear-gradient(
      -55deg,
      var(--sf-fill, #1677ff) 0 6px,
      color-mix(in srgb, var(--sf-fill, #1677ff) 55%, #ffffff) 6px 12px
    ) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.sf-card[data-fill-style="wave"][data-ticks="on"] input[type="range"].sf-range::-webkit-slider-runnable-track {
  background:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--text, #000) 38%, transparent) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    repeating-linear-gradient(
      -55deg,
      var(--sf-fill, #1677ff) 0 6px,
      color-mix(in srgb, var(--sf-fill, #1677ff) 55%, #ffffff) 6px 12px
    ) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}

/* WebKit / Blink 拇指: box-sizing: border-box 防 2px 边框让居中偏移 + 显式覆写 global.css hover/focus */
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  box-sizing: border-box;
  width: var(--sf-thumb, 20px);
  height: var(--sf-thumb, 20px);
  border-radius: 50%;
  background: var(--sf-fill, #1677ff);
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  margin-top: calc((var(--sf-thumb, 20px) - var(--sf-track, 4px)) / -2);
  transform: none;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:hover::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 8px color-mix(in srgb, var(--sf-fill, #1677ff) 16%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.3);
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:active::-webkit-slider-thumb {
  transform: scale(1.08);
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 10px color-mix(in srgb, var(--sf-fill, #1677ff) 20%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.32);
}
/* 独立焦点环只在元素级 :focus-visible 渲染, 显式清除 global.css:3443 继承的拇指缩放与双环 */
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:focus-visible::-webkit-slider-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
}

/* ── Firefox 独立伪元素块(绝不与 WebKit 逗号合并; 补齐 showTicks 与 hover/active/focus-visible) ── */
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-moz-range-track {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background: color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.sf-card:not([data-fill-style="accent"])[data-ticks="on"] input[type="range"].sf-range::-moz-range-track {
  background:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--text, #000) 38%, transparent) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    color-mix(in srgb, var(--text, #000) 14%, transparent);
}
.sf-card[data-fill-style="solid"] input[type="range"].sf-range::-moz-range-progress {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background: var(--sf-fill, #1677ff);
}
.sf-card[data-fill-style="solid"][data-ticks="on"] input[type="range"].sf-range::-moz-range-progress {
  background:
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.38) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    var(--sf-fill, #1677ff);
}
.sf-card[data-fill-style="wave"] input[type="range"].sf-range::-moz-range-progress {
  height: var(--sf-track, 4px);
  border-radius: 999px;
  background: repeating-linear-gradient(
    -55deg,
    var(--sf-fill, #1677ff) 0 6px,
    color-mix(in srgb, var(--sf-fill, #1677ff) 55%, #ffffff) 6px 12px
  );
}
.sf-card[data-fill-style="wave"][data-ticks="on"] input[type="range"].sf-range::-moz-range-progress {
  background:
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.38) 0 2px,
      transparent 2px calc(10% - 0.2px)
    ),
    repeating-linear-gradient(
      -55deg,
      var(--sf-fill, #1677ff) 0 6px,
      color-mix(in srgb, var(--sf-fill, #1677ff) 55%, #ffffff) 6px 12px
    );
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-moz-range-thumb {
  box-sizing: border-box;
  width: var(--sf-thumb, 20px);
  height: var(--sf-thumb, 20px);
  border-radius: 50%;
  background: var(--sf-fill, #1677ff);
  border: 2px solid var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  transform: none;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:hover::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 8px color-mix(in srgb, var(--sf-fill, #1677ff) 16%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.3);
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:active::-moz-range-thumb {
  transform: scale(1.08);
  border-color: var(--bg, #ffffff);
  box-shadow:
    0 0 0 10px color-mix(in srgb, var(--sf-fill, #1677ff) 20%, transparent),
    0 1px 4px rgba(0, 0, 0, 0.32);
}
.sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:focus-visible::-moz-range-thumb {
  transform: none;
  border-color: var(--bg, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
}

.sf-metrics {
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
.sf-metrics code {
  font-family: inherit;
  color: var(--text, #16181d);
}
.sf-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-dim, #5e6678);
}

/* prefers-reduced-motion: 同特异性靠后覆写(MDN 范式), 含 wave+ticks 与 Firefox 进度条 */
@media (prefers-reduced-motion: reduce) {
  .sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-webkit-slider-thumb {
    transition: none;
  }
  .sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:active::-webkit-slider-thumb {
    transform: none;
  }
  .sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range::-moz-range-thumb {
    transition: none;
  }
  .sf-card:not([data-fill-style="accent"]) input[type="range"].sf-range:active::-moz-range-thumb {
    transform: none;
  }
  .sf-card[data-fill-style="wave"] input[type="range"].sf-range::-webkit-slider-runnable-track {
    background:
      linear-gradient(var(--sf-fill, #1677ff) 0 0) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
      color-mix(in srgb, var(--text, #000) 14%, transparent);
  }
  .sf-card[data-fill-style="wave"][data-ticks="on"] input[type="range"].sf-range::-webkit-slider-runnable-track {
    background:
      repeating-linear-gradient(
        90deg,
        color-mix(in srgb, var(--text, #000) 38%, transparent) 0 2px,
        transparent 2px calc(10% - 0.2px)
      ),
      linear-gradient(var(--sf-fill, #1677ff) 0 0) 0 / calc(var(--val, 0.62) * 100%) 100% no-repeat,
      color-mix(in srgb, var(--text, #000) 14%, transparent);
  }
  .sf-card[data-fill-style="wave"] input[type="range"].sf-range::-moz-range-progress {
    background: var(--sf-fill, #1677ff);
  }
  .sf-card[data-fill-style="wave"][data-ticks="on"] input[type="range"].sf-range::-moz-range-progress {
    background:
      repeating-linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.38) 0 2px,
        transparent 2px calc(10% - 0.2px)
      ),
      var(--sf-fill, #1677ff);
  }
}
`;function N(r){return r===0?{zh:"静音",en:"Muted"}:r<=30?{zh:"偏低",en:"Low"}:r<=70?{zh:"中偏高",en:"Medium-high"}:r<100?{zh:"高音量",en:"High"}:{zh:"最大",en:"Maximum"}}function K({entryId:r,schema:o}){const e=z(r,o),[d,g]=s.useState(()=>e.get("trackHeight")),[x,b]=s.useState(()=>e.get("thumbSize")),[c,u]=s.useState(()=>e.get("fillStyle")),[m,v]=s.useState(()=>e.get("showTicks")),[t,i]=s.useState(62);s.useEffect(()=>e.subscribe(()=>{g(e.get("trackHeight")),b(e.get("thumbSize")),u(e.get("fillStyle")),v(e.get("showTicks"))}),[e]);const p=t/100,h=(x-d)/-2,l=N(t),y=`音量 ${t}%（${l.zh}） / Volume ${t}% (${l.en})`,k=n=>{n.key==="PageUp"?(n.preventDefault(),i(f=>Math.min(100,f+10))):n.key==="PageDown"&&(n.preventDefault(),i(f=>Math.max(0,f-10)))},w={"--val":p};return a.jsxs(j,{entryId:r,schema:o,children:[a.jsxs("div",{className:"sf-card","data-fill-style":c,"data-ticks":m,children:[a.jsxs("div",{className:"sf-head",children:[a.jsx("label",{className:"sf-label",htmlFor:"sf-demo-range",children:"输出音量 Output Volume"}),a.jsxs("output",{className:"sf-readout",htmlFor:"sf-demo-range","aria-hidden":"true",children:[t,"% · ",l.zh]})]}),a.jsx("div",{className:"sf-control",children:a.jsx("input",{id:"sf-demo-range",className:"sf-range",type:"range",min:0,max:100,step:1,value:t,"aria-valuetext":y,style:w,onChange:n=>i(Number(n.target.value)),onKeyDown:k})}),a.jsxs("div",{className:"sf-metrics","aria-hidden":"true",children:[a.jsxs("span",{children:["--val: ",a.jsx("code",{children:p.toFixed(2)})]}),a.jsxs("span",{children:["margin-top: ",a.jsxs("code",{children:[h,"px"]})]}),a.jsxs("span",{children:["hit-target: ",a.jsx("code",{children:"44px"})]}),a.jsxs("span",{children:["mode: ",a.jsx("code",{children:c})]})]})]}),a.jsx("style",{children:S}),a.jsx("p",{className:"sf-hint",children:"键盘 APG: ←/↓ -1 · →/↑ +1 · PageUp/Down ±10 · Home/End 端点"})]})}export{K as default};
