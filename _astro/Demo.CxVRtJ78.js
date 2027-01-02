import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{D as g,d as y}from"./DemoStage.Dx5wmvI7.js";import{g as b}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const h=`
.ov-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 8px 8px 14px; gap: 10px; }
.ov-anchor { margin-bottom: 8px; }
.ov-trigger {
  border: 1px solid transparent; border-radius: 999px; padding: 9px 20px;
  font-size: 13px; font-weight: 600; color: #fff; cursor: pointer;
  background: linear-gradient(180deg, oklch(0.58 0.16 255), oklch(0.5 0.16 255));
}
.ov-trigger:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ov-panel {
  position: absolute; left: 50%; bottom: 96px; translate: -50% 0;
  width: min(320px, calc(100% - 28px));
  padding: 12px 14px; border-radius: 12px;
  background: var(--surface); border: 1px solid var(--border);
  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.3);
  z-index: 5;
  /* 锚点方向 origin:触发钮在下方 → origin 取 bottom(仿 Radix 语义) */
  transform-origin: var(--tf-origin, bottom);
  opacity: 0;
  transform: translateY(var(--overlay-shift, 8px)) scale(var(--overlay-scale, 0.95));
}
.ov-panel[data-open="true"] {
  animation: ov-in var(--overlay-in-ms, 200ms) var(--overlay-ease, cubic-bezier(0.4, 0, 0.2, 1)) both;
}
.ov-panel[data-open="false"] {
  animation: ov-out var(--overlay-out-ms, 150ms) cubic-bezier(0.4, 0, 1, 1) both;
  pointer-events: none;
}
.ov-panel:focus { outline: none; }
.ov-panel h4 { margin: 2px 0 6px; font-size: 14px; }
.ov-panel p { margin: 0 0 8px; font-size: 12px; line-height: 1.6; color: var(--text-dim); }
.ov-item {
  display: block; width: 100%; text-align: left; border: 0; border-radius: 8px;
  padding: 7px 10px; font-size: 13px; color: var(--text); background: transparent; cursor: pointer;
}
.ov-item:hover, .ov-item:focus-visible { background: color-mix(in srgb, var(--border) 45%, transparent); outline: none; }
.ov-state { font-size: 12px; color: var(--text-faint); font-variant-numeric: tabular-nums; }
@keyframes ov-in {
  from { opacity: 0; transform: translateY(var(--overlay-shift, 8px)) scale(var(--overlay-scale, 0.95)); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes ov-out {
  from { opacity: 1; transform: translateY(0) scale(1); }
  to   { opacity: 0; transform: translateY(0) scale(var(--overlay-scale, 0.95)); }
}
@media (prefers-reduced-motion: reduce) {
  /* V25 修:原来三个选择器共用 ov-fade(0 → 1),关闭态在减动效下被填到 opacity 1——
     面板「关着却看得见」(pointer-events: none,点不动)。打开 = 80ms 纯 fade,关闭 = 瞬时消失 */
  .ov-panel[data-open="true"] {
    animation: ov-fade 80ms linear both;
    transform: none; /* 终态:位移 / 缩放取消——基础 transform 是入场起点,不清掉面板会一直停在起点上 */
  }
  .ov-panel[data-open="false"] {
    animation: none;
  }
}
@keyframes ov-fade { from { opacity: 0; } to { opacity: 1; } }
`;function C({entryId:p,schema:d,locale:u}){const o=y(u);b(p,d);const[t,n]=r.useState(!1),[i,x]=r.useState(0),s=r.useRef(null),l=r.useRef(null),v=r.useRef(!1);return r.useEffect(()=>{if(!v.current){v.current=!0;return}t?s.current?.focus():l.current?.focus()},[t]),r.useEffect(()=>{if(!t)return;const a=c=>{const m=c.target;s.current?.contains(m)||l.current?.contains(m)||n(!1)},f=c=>{c.key==="Escape"&&n(!1)};return document.addEventListener("pointerdown",a),document.addEventListener("keydown",f),()=>{document.removeEventListener("pointerdown",a),document.removeEventListener("keydown",f)}},[t]),e.jsx(g,{entryId:p,schema:d,children:e.jsxs("div",{className:"ov-stage",children:[e.jsxs("div",{className:"ov-panel",ref:s,"data-open":t?"true":"false",role:"dialog","aria-label":o("从触发钮弹入的浮层 overlay entering from its trigger","Overlay entering from its trigger"),"aria-hidden":!t,inert:!t,tabIndex:-1,children:[e.jsx("h4",{children:o("浮层 Overlay","Overlay")}),e.jsx("p",{children:o("初态 scale var(--overlay-scale) + 位移 var(--overlay-shift) + fade, origin 取触发钮方向;Esc / 点击外部关闭。","Initial scale var(--overlay-scale) + shift var(--overlay-shift) + fade; origin points at the trigger; Esc / click outside to close.")}),e.jsx("button",{type:"button",className:"ov-item",onClick:()=>n(!1),children:o("条目一(点我关闭)Item one","Item one")}),e.jsx("button",{type:"button",className:"ov-item",onClick:()=>n(!1),children:o("条目二 Item two","Item two")})]}),e.jsx("div",{className:"ov-anchor",children:e.jsx("button",{type:"button",className:"ov-trigger",ref:l,"aria-expanded":t,onClick:()=>{n(a=>!a),x(a=>a+1)},children:t?o("关闭 Close","Close"):o("打开浮层 Open overlay","Open overlay")})}),e.jsx("div",{className:"ov-state","aria-live":"off",children:i>0?o(`打开 ${Math.ceil(i/2)} 次 · 入 --overlay-in-ms / 出 --overlay-out-ms`,`Opened ${Math.ceil(i/2)} times · in --overlay-in-ms / out --overlay-out-ms`):o("点按钮,看浮层从锚点方向弹入 / Click to pop the overlay from its anchor","Click to pop the overlay from its anchor")}),e.jsx("style",{children:h})]})})}export{C as default};
