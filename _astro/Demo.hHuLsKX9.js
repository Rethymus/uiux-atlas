import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as x}from"./index.DLkBFFtG.js";import{g as N}from"./color.wuk2HjYX.js";import{D as F,d as A}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const E=[3,4,6,5,4,5,4,3],S=`
.pe-field { position: absolute; inset: 0; }
.pe-chart {
  position: absolute;
  left: 50%;
  top: 46%;
  translate: -50% -50%;
  width: min(380px, calc(100% - 200px));
}
.pe-curve {
  fill: none;
  stroke: oklch(0.55 0.13 250);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: d 0.3s ease;
}
.pe-area { fill: oklch(0.55 0.13 250 / 0.12); }
.pe-dot { fill: oklch(0.55 0.13 250); }
.pe-dot-peak { fill: oklch(0.62 0.16 300); }
.pe-dot-end { fill: oklch(0.62 0.16 145); }
.pe-label { font-size: 11px; fill: var(--text-dim); }
.pe-bars {
  position: absolute;
  left: 12px;
  bottom: 12px;
  width: min(320px, calc(100% - 220px));
  font-size: 12px;
}
.pe-bar-row { display: grid; grid-template-columns: 110px 1fr 34px; gap: 8px; align-items: center; margin-top: 6px; }
.pe-bar { height: 12px; border-radius: 6px; background: oklch(0.9 0.01 250); overflow: hidden; }
.pe-bar > i {
  display: block;
  height: 100%;
  border-radius: 6px;
  transition: width 0.3s ease;
}
.pe-bar-avg > i { background: oklch(0.65 0.08 250); }
.pe-bar-peakend > i { background: oklch(0.62 0.15 145); }
.pe-presets {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 158px;
  display: grid;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  font-size: 12px;
}
.pe-presets button {
  border: 1px solid oklch(0.5 0 0 / 0.35);
  border-radius: 8px;
  padding: 5px 8px;
  background: color-mix(in srgb, var(--surface-2) 85%, transparent);
  font-size: 12px;
  cursor: pointer;
  text-align: left;
}
.pe-note {
  position: absolute;
  left: 12px;
  top: 36px;
  max-width: 34%;
  font-size: 11px;
  line-height: 1.5;
  opacity: 0.65;
}
@media (max-width: 480px) {
  /* V31 窄屏:改纵向文档流——说明、曲线、峰终对比条、预设按钮各占一段;预设与说明恢复,
     对比条不再被 calc(100%-220px) 挤成约 26px 宽、与折线穿插 */
  .pe-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 4px; }
  .pe-note { position: static; max-width: none; }
  .pe-chart { position: static; translate: none; width: 100%; }
  .pe-bars { position: static; width: 100%; }
  .pe-presets { position: static; width: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .pe-curve, .pe-bar > i { transition: none; }
}
`;function J({entryId:u,schema:b,locale:k}){const a=A(k),o=N(u,b),[p,j]=x.useState(()=>o.get("peak")),[d,y]=x.useState(()=>o.get("ending"));x.useEffect(()=>o.subscribe(()=>{j(o.get("peak")),y(o.get("ending"))}),[o]);const h=t=>{t==="smooth"&&(o.set("peak",5),o.set("ending",4)),t==="finale"&&(o.set("peak",6),o.set("ending",9)),t==="cliff"&&(o.set("peak",8),o.set("ending",2)),o.set("preset",t==="custom"?"custom":t)},m=x.useMemo(()=>E.map((t,s)=>s===2?p:s===7?d:t),[p,d]),g=380,r=190,i=26,n=m.map((t,s)=>{const w=i+s*(g-2*i)/7,$=r-i-(t-1)/9*(r-2*i);return{x:w,y:$,v:t}}),f=n.map((t,s)=>`${s===0?"M":"L"}${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" "),v=`${f} L${n[7].x.toFixed(1)},${r-i} L${n[0].x.toFixed(1)},${r-i} Z`,l=m.reduce((t,s)=>t+s,0)/m.length,c=(p+d)/2;return e.jsx(F,{entryId:u,schema:b,children:e.jsxs("div",{className:"pe-field",children:[e.jsx("p",{className:"pe-note",children:a("一段 8 时刻的旅程:拖动右侧参数改「峰值」与「结尾」,看记忆预测与全程平均的分道扬镳。 An 8-moment journey: drag the params and watch memory diverge from the average.","An 8-moment journey: drag the params and watch memory diverge from the average.")}),e.jsxs("svg",{className:"pe-chart",viewBox:`0 0 ${g} ${r}`,role:"img","aria-label":a(`体验曲线:峰值 ${p} 级,结尾 ${d} 级,全程平均 ${l.toFixed(1)},峰终预测 ${c.toFixed(1)}`,`Journey curve: peak ${p}, ending ${d}, average ${l.toFixed(1)}, peak-end forecast ${c.toFixed(1)}`),children:[e.jsx("line",{x1:i,y1:r-i,x2:g-i,y2:r-i,stroke:"oklch(0.5 0 0 / 0.3)"}),e.jsx("path",{className:"pe-area",d:v}),e.jsx("path",{className:"pe-curve",d:f}),n.map((t,s)=>e.jsx("circle",{className:s===2?"pe-dot pe-dot-peak":s===7?"pe-dot pe-dot-end":"pe-dot",cx:t.x,cy:t.y,r:s===2||s===7?6:3},s)),e.jsxs("text",{className:"pe-label",x:n[2].x,y:n[2].y-12,textAnchor:"middle",children:[a("峰 ","Peak "),p]}),e.jsxs("text",{className:"pe-label",x:n[7].x-8,y:n[7].y-12,textAnchor:"end",children:[a("终 ","End "),d]})]}),e.jsxs("div",{className:"pe-bars",children:[e.jsxs("div",{className:"pe-bar-row",children:[e.jsx("span",{children:a("全程平均 Average","Average")}),e.jsx("span",{className:"pe-bar pe-bar-avg",children:e.jsx("i",{style:{width:`${l*10}%`}})}),e.jsx("b",{children:l.toFixed(1)})]}),e.jsxs("div",{className:"pe-bar-row",children:[e.jsx("span",{children:a("峰终预测 (峰+终)/2","Peak-end (peak+end)/2")}),e.jsx("span",{className:"pe-bar pe-bar-peakend",children:e.jsx("i",{style:{width:`${c*10}%`}})}),e.jsx("b",{children:c.toFixed(1)})]}),e.jsx("p",{style:{margin:"8px 0 0",fontSize:11,opacity:.65},children:a("记忆由峰与终主导(Kahneman 1993);(峰+终)/2 为教科书化简。 Memory rides on peak & end (Kahneman 1993); (peak+end)/2 is a textbook simplification.","Memory rides on peak & end (Kahneman 1993); (peak+end)/2 is a textbook simplification.")})]}),e.jsxs("div",{className:"pe-presets",role:"group","aria-label":a("旅程预设 Journey presets","Journey presets"),children:[e.jsx("strong",{children:a("预设 Presets","Presets")}),e.jsx("button",{type:"button",onClick:()=>h("cliff"),children:a("烂尾 Botched (8/2)","Botched (8/2)")}),e.jsx("button",{type:"button",onClick:()=>h("smooth"),children:a("平顺 Smooth (5/4)","Smooth (5/4)")}),e.jsx("button",{type:"button",onClick:()=>h("finale"),children:a("惊喜收尾 Finale (6/9)","Finale (6/9)")})]}),e.jsx("style",{children:S})]})})}export{J as default};
