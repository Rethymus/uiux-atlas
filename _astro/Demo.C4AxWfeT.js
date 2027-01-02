import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as v}from"./color.wuk2HjYX.js";import{D as S,d as C}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const N=`
.af-wrap { width: 100%; display: flex; flex-direction: column; gap: 12px; }
.af-playground { width: 100%; overflow-x: auto; padding: 2px; }
.af-slot { width: var(--af-width); max-width: 100%; }
.af-grid,
.af-ruler {
  display: grid;
  gap: var(--af-gap);
}
.af-grid[data-mode="auto-fill"] { grid-template-columns: repeat(auto-fill, minmax(var(--af-min), 1fr)); }
.af-grid[data-mode="auto-fit"] { grid-template-columns: repeat(auto-fit, minmax(var(--af-min), 1fr)); }
.af-card {
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 6%, transparent);
  padding: 10px 12px;
  min-height: 74px;
  animation: af-in 0.35s ease-out both;
}
.af-card b { display: block; font-size: 13px; margin: 0 0 4px; }
.af-card span { font-size: 12px; line-height: 1.5; opacity: 0.72; }
.af-ruler { margin-top: 2px; }
.af-cell {
  border-radius: 6px;
  padding: 4px 6px;
  font: 11px/1.4 ui-monospace, Menlo, Consolas, monospace;
  text-align: center;
  background: color-mix(in srgb, oklch(0.66 0.13 250) 22%, transparent);
  border: 1px dashed color-mix(in srgb, oklch(0.66 0.13 250) 55%, transparent);
  white-space: nowrap;
}
.af-cell[data-collapsed="true"] {
  background: transparent;
  border-style: dotted;
  opacity: 0.75; /* V26:0.55 在浅色舞台上 3.47:1 */
}
.af-readout {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
  font: 12px/1.5 ui-monospace, Menlo, Consolas, monospace;
}
.af-chip {
  padding: 2px 10px;
  border-radius: 999px;
  font: 11px/1.5 ui-monospace, Menlo, Consolas, monospace;
  transition: background-color 0.25s ease;
}
.af-chip-fit { background: color-mix(in srgb, oklch(0.68 0.15 160) 30%, transparent); }
.af-chip-fill { background: color-mix(in srgb, oklch(0.68 0.14 75) 30%, transparent); }
.af-hint { margin: 0; font-size: 12px; opacity: 0.7; line-height: 1.6; }
@keyframes af-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .af-card { animation: none; }
  .af-chip { transition: none; }
}
`;function W({entryId:d,schema:f,locale:x}){const e=C(x),a=v(d,f),[r,g]=s.useState(()=>a.get("mode")),[n,k]=s.useState(()=>a.get("itemCount")),[m,b]=s.useState(()=>a.get("width")),[u,y]=s.useState(()=>a.get("minTrack")),[l,w]=s.useState(()=>a.get("gap"));s.useEffect(()=>a.subscribe(()=>{g(a.get("mode")),k(a.get("itemCount")),b(a.get("width")),y(a.get("minTrack")),w(a.get("gap"))}),[a]);const i=Math.max(1,Math.floor((m+l)/(u+l))),c=Math.min(i,n),p=r==="auto-fit"?Math.max(0,i-c):0;return t.jsx(S,{entryId:d,schema:f,children:t.jsxs("div",{className:"af-wrap",children:[t.jsx("div",{className:"af-playground",children:t.jsxs("div",{className:"af-slot",children:[t.jsx("div",{className:"af-grid","data-mode":r,children:Array.from({length:n},(j,o)=>t.jsxs("div",{className:"af-card",children:[t.jsx("b",{children:e(`卡片 ${String(o+1).padStart(2,"0")}`,`Card ${String(o+1).padStart(2,"0")}`)}),t.jsx("span",{children:e("minmax(var(--af-min), 1fr) 轨道 · fluid track","minmax(var(--af-min), 1fr) fluid track")})]},o))}),t.jsx("div",{className:"af-ruler",style:{gridTemplateColumns:`repeat(${i}, minmax(0, 1fr))`},"aria-hidden":"true",children:Array.from({length:i},(j,o)=>{const h=o>=c;return t.jsx("div",{className:"af-cell","data-collapsed":h&&r==="auto-fit"?"true":"false",children:h&&r==="auto-fit"?e("回收 0px","gone 0px"):"1fr"},o)})})]})}),t.jsxs("div",{className:"af-readout","aria-live":"polite",children:[t.jsxs("span",{children:["width = ",m,"px"]}),t.jsxs("span",{children:["min = ",u,"px"]}),t.jsxs("span",{children:["gap = ",l,"px"]}),t.jsx("span",{children:e(`轨道数 = ${i}(计算值)`,`Tracks = ${i} (computed)`)}),t.jsx("span",{children:e(`条目 = ${n}`,`Items = ${n}`)}),t.jsx("span",{className:`af-chip ${r==="auto-fit"?"af-chip-fit":"af-chip-fill"}`,children:r==="auto-fit"?e(`auto-fit · 回收 ${p} 条空轨道`,`auto-fit · ${p} empty track(s) collapsed`):e("auto-fill · 保留空轨道","auto-fill · empty tracks kept")})]}),t.jsx("p",{className:"af-hint",children:r==="auto-fit"&&p>0?e("auto-fit 把没有条目的轨道回收为 0px,剩余轨道拉伸填满——这正是它和 auto-fill 的全部区别。 auto-fit collapses item-less tracks to 0px and stretches the rest — the entire difference from auto-fill.","auto-fit collapses item-less tracks to 0px and stretches the rest — the entire difference from auto-fill."):r==="auto-fill"&&c<i?e("auto-fill 保留空轨道(空置但占位)——需要轨道位置稳定时选它。 auto-fill keeps empty tracks (vacant but in place) — pick it when track positions must stay stable.","auto-fill keeps empty tracks (vacant but in place) — pick it when track positions must stay stable."):e("条目数 ≥ 轨道数时两个关键字渲染结果相同;把条目数调到小于轨道数即可看到差异。 With items ≥ tracks both keywords render identically; drop the item count below the track count to see the split.","With items ≥ tracks both keywords render identically; drop the item count below the track count to see the split.")}),t.jsx("style",{children:N})]})})}export{W as default};
