import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{D as j,d as k}from"./DemoStage.Dx5wmvI7.js";import{g as w}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const z=`
.im-scene {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 12px;
}
.im-row { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
.im-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  border: 1px solid rgba(15, 23, 42, 0.14);
  border-radius: 14px;
  background: #ffffff;
  padding: 14px 18px 10px;
  cursor: pointer;
  color: rgba(15, 23, 42, 0.85);
}
.im-card:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
.im-card[data-armed="false"] { opacity: 0.45; }
.im-card em { font-style: normal; font-size: 12px; color: rgba(0, 0, 0, 0.55); }

/* dash:常驻全绘(dashoffset 0),hover/focus/点击重放 1→0 */
.im-dash path { stroke-dasharray: 1; stroke-dashoffset: 0; }
.im-card[data-armed="true"]:hover .im-dash path,
.im-card[data-armed="true"]:focus-visible .im-dash path,
.im-card[data-play="dash"] .im-dash path {
  animation: im-draw var(--im-duration, 200ms) var(--im-easing, cubic-bezier(0.2, 0, 1, 1));
}
@keyframes im-draw {
  from { stroke-dashoffset: 1; }
}

/* rotate:≤90°,hover 进、离开回 */
.im-rot { transition: transform var(--im-duration, 200ms) var(--im-easing, cubic-bezier(0.2, 0, 1, 1)); }
.im-card[data-armed="true"]:hover .im-rot,
.im-card[data-armed="true"]:focus-visible .im-rot,
.im-card[data-play="rotate"] .im-rot { transform: rotate(90deg); }

/* fill:stroke 常驻可见,hover 点亮 fill-opacity(FILL 轴的 SVG 等效) */
.im-fill {
  fill: currentColor;
  fill-opacity: 0;
  transition: fill-opacity var(--im-duration, 200ms) var(--im-easing, cubic-bezier(0.2, 0, 1, 1));
}
.im-card[data-armed="true"]:hover .im-fill,
.im-card[data-armed="true"]:focus-visible .im-fill,
.im-card[data-play="fill"] .im-fill { fill-opacity: 1; }

/* 模拟 reduced-motion:与系统偏好同一待遇——动画禁用,终态直达 */
.im-scene[data-reduced="on"] .im-dash path { animation: none !important; }
.im-scene[data-reduced="on"] .im-rot,
.im-scene[data-reduced="on"] .im-fill { transition: none !important; }
/* 真实的系统偏好降级(MDN) */
@media (prefers-reduced-motion: reduce) {
  .im-dash path { animation: none !important; }
  .im-rot,
  .im-fill { transition: none !important; }
}

.im-reduced {
  border: 1px solid rgba(15, 23, 42, 0.18);
  background: #ffffff;
  border-radius: 999px;
  padding: 5px 14px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(0, 0, 0, 0.65);
}
.im-reduced[aria-pressed="true"] { background: rgba(15, 23, 42, 0.88); color: #ffffff; border-color: transparent; }
.im-readout {
  font-family: var(--font-mono, monospace);
  font-size: 12px;
  color: var(--text-dim);
  text-align: center;
}
.im-warn { color: #c2410c; }
.im-note {
  max-width: 470px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-dim);
  text-align: center;
}
`,S={plus:e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"12",cy:"12",r:"8.25",pathLength:1}),e.jsx("path",{d:"M12 8.5v7M8.5 12h7",pathLength:1})]}),rotate:e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M20 12a8 8 0 1 1-8-8c2.2 0 4.3.9 5.7 2.3L20 8.5"}),e.jsx("path",{d:"M20 3.5v5h-5"})]}),heart:e.jsx("path",{d:"M12 19.6C8.5 17 4.6 13.7 4.6 10.2c0-2.6 1.9-4.7 4.3-4.7 1.3 0 2.5.6 3.1 1.6.6-1 1.8-1.6 3.1-1.6 2.4 0 4.3 2.1 4.3 4.7 0 3.5-3.9 6.8-7.4 9.4z"})},M=[{id:"dash",zh:"描边绘制",en:"draw-in",art:"plus"},{id:"rotate",zh:"旋转 90°",en:"rotate",art:"rotate"},{id:"fill",zh:"填充点亮",en:"fill",art:"heart"}];function $({entryId:n,schema:m,locale:u}){const r=k(u),a=w(n,m),[c,p]=i.useState(()=>a.get("effect")),[d,h]=i.useState(()=>a.get("duration")),[s,x]=i.useState(()=>a.get("easing")),[l,g]=i.useState(!1),[b,f]=i.useState(null),o=i.useRef(null);i.useEffect(()=>a.subscribe(()=>{p(a.get("effect")),h(a.get("duration")),x(a.get("easing"))}),[a]),i.useEffect(()=>()=>{o.current&&clearTimeout(o.current)},[]);const v=t=>{o.current&&clearTimeout(o.current),f(t),o.current=setTimeout(()=>f(null),d+60)},y=`cubic-bezier(${s[0]}, ${s[1]}, ${s[2]}, ${s[3]})`;return e.jsx(j,{entryId:n,schema:m,children:e.jsxs("div",{className:"im-scene","data-reduced":l?"on":"off",children:[e.jsx("div",{className:"im-row",children:M.map(t=>e.jsxs("button",{type:"button",className:"im-card","data-armed":c===t.id,"data-play":b===t.id?t.id:void 0,onClick:()=>v(t.id),"aria-label":r(`触发${r(t.zh,t.en)}动效`,`Trigger ${r(t.zh,t.en)} effect`),children:[e.jsx("svg",{className:t.id==="dash"?"im-dash":t.id==="rotate"?"im-rot":"im-fill",viewBox:"0 0 24 24",width:40,height:40,fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:S[t.art]}),e.jsx("em",{children:r(t.zh,t.en)})]},t.id))}),e.jsxs("div",{className:"im-readout","aria-live":"polite",children:["effect=",c," · duration=",d,"ms · easing=",y,d>250?e.jsx("span",{className:"im-warn",children:r(" · 已进入 medium 转场档,hover 显迟钝(M3 钦定 150–200ms)"," · in the medium transition range — hover feels sluggish (M3: 150–200ms)")}):r(" · M3 钦定 hover 区间 150–200ms"," · M3 hover sweet spot: 150–200ms")]}),e.jsx("button",{type:"button",className:"im-reduced","aria-pressed":l,onClick:()=>g(t=>!t),children:r("模拟 prefers-reduced-motion","Simulate prefers-reduced-motion")}),e.jsx("p",{className:"im-note",children:r("hover 或聚焦武装卡即触发;触屏点卡片触发同一动效。开启模拟开关后动画禁用、hover 直切终态——状态反馈保留、运动取消(MDN 降级策略)。卡上图形均为自绘示意。 Hover or focus the armed card to play; touch users click. With the simulate switch on, motion disables and hover snaps to the end state — feedback kept, motion dropped.","Hover or focus the armed card to play; touch users click. With the simulate switch on, motion disables and hover snaps to the end state — feedback kept, motion dropped.")}),e.jsx("style",{children:z})]})})}export{$ as default};
