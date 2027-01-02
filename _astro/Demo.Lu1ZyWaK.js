import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{D,d as C}from"./DemoStage.Dx5wmvI7.js";import{g as N}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const R=`
.demo-stage {
  --ft-size: 48px;
  --ft-distance: 160px;
}
.ft-hint {
  position: absolute;
  /* 从「起点」按钮右侧起排(left 20 + 宽 95 + 13):说明有三行,原先从 left 12 起排时头一行半被按钮盖住(V26 目检) */
  left: 128px;
  bottom: 10px;
  max-width: 40%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
.ft-field {
  position: absolute;
  inset: 0;
}
.ft-start {
  position: absolute;
  left: 20px;
  bottom: 48px;
  padding: 12px 18px;
  border: 1px solid currentColor;
  border-radius: 12px;
  background: oklch(0.55 0.12 250);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}
.ft-target {
  position: absolute;
  left: calc(20px + 150px + var(--ft-distance));
  bottom: 96px;
  width: var(--ft-size);
  height: var(--ft-size);
  border: 2px solid oklch(0.45 0.15 150);
  border-radius: 14px;
  background: oklch(0.75 0.15 150);
  color: oklch(0.25 0.05 150);
  font-size: 12px;
  cursor: pointer;
  transition: border-radius 0.15s ease;
}
.ft-target[data-running="true"] {
  animation: ft-pulse 1.2s ease-in-out infinite;
}
.ft-panel {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 190px;
  display: grid;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  font-size: 12px;
}
.ft-panel dt { color: var(--text-dim); }
.ft-panel dd { margin: 0 0 4px; font-weight: 650; font-variant-numeric: tabular-nums; }
.ft-log {
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
  font-size: 11px;
  opacity: 0.75;
  font-variant-numeric: tabular-nums;
}
.ft-miss {
  position: absolute;
  left: calc(20px + 150px + var(--ft-distance) + var(--ft-size) / 2);
  bottom: calc(96px + var(--ft-size) / 2);
  translate: -50% 0;
  font-size: 11px;
  color: oklch(0.55 0.2 25);
  opacity: 0;
  pointer-events: none;
}
.ft-field[data-phase="aiming"] .ft-miss[data-flash="true"] { animation: ft-flash 0.5s ease-out; }
@keyframes ft-pulse {
  0%, 100% { box-shadow: 0 0 0 0 oklch(0.75 0.15 150 / 0.55); }
  50% { box-shadow: 0 0 0 8px oklch(0.75 0.15 150 / 0); }
}
@keyframes ft-flash { from { opacity: 1; } to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .ft-target[data-running="true"] { animation: none; }
  .ft-field[data-phase="aiming"] .ft-miss[data-flash="true"] { animation: none; opacity: 1; }
}
@media (max-width: 900px) {
  /* V31 窄屏:统计与说明入文档流(说明恢复显示、面板恢复 12px 字号),底部预留 150px 游戏带;
     起点/目标/MISS 仍绝对定位在舞台下部(机制是空间距离,不能改流),目标横坐标用 min() 钳进
     舞台右缘——distance 参数不变、ID 读数仍按参数值,只是视觉落点受钳(报告修法即「钳进舞台」)。
     V32:整块从 ≤480 扩到整个单栏档(≤900)——481–900 原先仍是桌面的绝对定位,而单栏档舞台只有 320 高:
     size 拉满(96px)时目标顶进右上角的统计面板(768 档实测叠印),distance 拉满时目标伸出舞台 */
  .ft-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 10px; padding: 12px 4px 150px; }
  .ft-panel { position: static; width: auto; font-size: 12px; }
  .ft-hint { position: static; max-width: none; }
  .ft-target { left: min(calc(20px + 150px + var(--ft-distance)), calc(100% - var(--ft-size) - 4px)); }
  .ft-miss { left: min(calc(20px + 150px + var(--ft-distance) + var(--ft-size) / 2), calc(100% - var(--ft-size) / 2 - 4px)); }
}
`;function V({entryId:o,schema:r,locale:g}){const s=C(g),c=N(o,r),[a,l]=i.useState("idle"),[d,b]=i.useState(null),[p,z]=i.useState([]),[j,k]=i.useState(0),[v,f]=i.useState(!1),x=i.useRef(0),m=i.useRef([]);i.useEffect(()=>()=>{m.current.forEach(e=>window.clearTimeout(e))},[]);const h=c.get("size"),u=c.get("distance"),S=Math.log2(2*u/h),w=()=>{x.current=performance.now(),l("aiming")},y=()=>{if(a!=="aiming")return;const e=performance.now()-x.current;b(e),z(n=>[{size:h,distance:u,ms:e},...n].slice(0,4)),l("idle")},M=()=>{if(a!=="aiming")return;k(n=>n+1),f(!0);const e=window.setTimeout(()=>f(!1),500);m.current.push(e)};return t.jsxs(D,{entryId:o,schema:r,children:[t.jsxs("div",{className:"ft-field","data-phase":a,onClick:M,children:[t.jsx("button",{type:"button",className:"ft-start",onClick:e=>{e.stopPropagation(),w()},children:a==="aiming"?s("移动!Go!","Go!"):s("起点 Start","Start")}),t.jsxs("button",{type:"button",className:"ft-target","data-running":a==="aiming",onClick:e=>{e.stopPropagation(),y()},children:[s("目标","Target"),t.jsx("br",{}),"Target"]}),t.jsx("span",{className:"ft-miss","data-flash":v,children:"MISS ✕"}),t.jsxs("dl",{className:"ft-panel",onClick:e=>e.stopPropagation(),children:[t.jsx("dt",{children:s("上次耗时 Last","Last")}),t.jsx("dd",{children:d==null?"—":`${Math.round(d)} ms`}),t.jsx("dt",{children:s("难度指数 ID = log₂(2D/W)","ID = log₂(2D/W)")}),t.jsxs("dd",{children:[S.toFixed(2)," bit"]}),t.jsx("dt",{children:s("脱靶 Misses","Misses")}),t.jsx("dd",{children:j}),p.length>0&&t.jsxs(t.Fragment,{children:[t.jsx("dt",{children:s("最近成绩 Recent","Recent")}),t.jsx("ul",{className:"ft-log",children:p.map((e,n)=>t.jsxs("li",{children:[e.size,"px @",e.distance,"px → ",Math.round(e.ms),"ms"]},n))})]})]}),t.jsx("p",{className:"ft-hint",children:s("点击起点后尽快命中目标;把 size 调小、distance 调大,感受耗时与脱靶如何上升。 Click Start, then hit the target. Shrink size and stretch distance to feel time and misses climb.","Click Start, then hit the target. Shrink size and stretch distance to feel time and misses climb.")})]}),t.jsx("style",{children:R})]})}export{V as default};
