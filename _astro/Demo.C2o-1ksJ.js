import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as j}from"./color.wuk2HjYX.js";import{D as S,d as N}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const T=s=>[{id:"s1",title:s("§1 概览 Overview","§1 Overview"),paras:3},{id:"s2",title:s("§2 参数 Parameters","§2 Parameters"),paras:4},{id:"s3",title:s("§3 交互 Interaction","§3 Interaction"),paras:3},{id:"s4",title:s("§4 敏感度 Sensitivity","§4 Sensitivity"),paras:4}],C=`
.st-wrap { width: 100%; display: flex; flex-direction: column; gap: 12px; }
.st-scroll {
  height: 300px;
  overflow-y: auto;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 12px;
  padding: 12px;
  overscroll-behavior: contain;
}
.st-trap { overflow: hidden; border-radius: 12px; }
.st-section { padding-bottom: 18px; }
.st-head {
  position: sticky;
  top: var(--sticky-top);
  margin: 0 0 8px;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 700;
  border-radius: 8px;
  background: color-mix(in srgb, oklch(0.66 0.13 250) 30%, color-mix(in srgb, Canvas 88%, transparent));
  border: 1px solid color-mix(in srgb, oklch(0.66 0.13 250) 45%, transparent);
  transition: box-shadow 0.2s ease, background-color 0.2s ease;
}
.st-head[data-stuck="true"] {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
  background: color-mix(in srgb, oklch(0.66 0.13 250) 45%, color-mix(in srgb, Canvas 92%, transparent));
}
.st-section p { margin: 0 0 8px; font-size: 12.5px; line-height: 1.6; opacity: 0.75; }
.st-readout {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
  font: 12px/1.5 ui-monospace, Menlo, Consolas, monospace;
}
.st-chip {
  padding: 2px 10px;
  border-radius: 999px;
  font: 11px/1.5 ui-monospace, Menlo, Consolas, monospace;
  transition: background-color 0.25s ease;
}
.st-chip-stuck { background: color-mix(in srgb, oklch(0.68 0.15 160) 30%, transparent); }
.st-chip-free { background: color-mix(in srgb, currentColor 10%, transparent); }
.st-chip-warn { background: color-mix(in srgb, oklch(0.68 0.16 45) 30%, transparent); }
.st-btn {
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 8px;
  padding: 5px 12px;
  font-size: 12px;
  cursor: pointer;
  background: color-mix(in srgb, currentColor 8%, transparent);
  color: inherit;
}
.st-btn:focus-visible { outline: 2px solid oklch(0.62 0.15 250); outline-offset: 2px; }
.st-hint { margin: 0; font-size: 12px; opacity: 0.7; line-height: 1.6; }
@media (prefers-reduced-motion: reduce) {
  .st-head { transition: none; }
  .st-chip { transition: none; }
}
`;function I({entryId:s,schema:u,locale:g}){const e=N(g),m=T(e),a=j(s,u),[c,b]=o.useState(()=>a.get("top")),[n,k]=o.useState(()=>a.get("trap")),[f,v]=o.useState(0),[l,y]=o.useState(!1),p=o.useRef(null),x=o.useRef(null);return o.useEffect(()=>a.subscribe(()=>{b(a.get("top")),k(a.get("trap"))}),[a]),o.useEffect(()=>{const r=p.current;if(!r)return;const i=()=>{v(Math.round(r.scrollTop));const d=x.current;if(!d)return;const h=r.getBoundingClientRect(),w=d.getBoundingClientRect();y(w.top-h.top<=c+1)};return i(),r.addEventListener("scroll",i,{passive:!0}),()=>r.removeEventListener("scroll",i)},[c,n]),t.jsx(S,{entryId:s,schema:u,children:t.jsxs("div",{className:"st-wrap",children:[t.jsx("div",{ref:p,className:"st-scroll",role:"group",tabIndex:0,"aria-label":e("粘性滚动区(可滚动) Sticky scroll area","Sticky scroll area (scrollable)"),children:t.jsx("div",{className:n==="on"?"st-trap":void 0,children:m.map((r,i)=>t.jsxs("section",{className:"st-section",children:[t.jsx("h4",{className:"st-head","data-stuck":i===0&&l&&n==="off"?"true":"false",ref:i===0?x:void 0,children:r.title}),Array.from({length:r.paras},(d,h)=>t.jsx("p",{children:n==="on"?e("陷阱档:祖先 overflow: hidden 劫持了 sticky,标题随内容滚走。Trap mode: an overflow: hidden ancestor hijacks sticky — headers scroll away.","Trap mode: an overflow: hidden ancestor hijacks sticky — headers scroll away."):e("随容器滚动的内容块;当前组的标题在阈值处停留。Scrolling content; the current group's header parks at the threshold.","Scrolling content; the current group's header parks at the threshold.")},h))]},r.id))})}),t.jsxs("div",{className:"st-readout","aria-live":"polite",children:[t.jsxs("span",{children:["top = ",c,"px"]}),t.jsxs("span",{children:["scrollTop = ",f,"px"]}),t.jsx("span",{className:`st-chip ${n==="on"?"st-chip-warn":l?"st-chip-stuck":"st-chip-free"}`,children:n==="on"?e("sticky 失效 · 最近滚动祖先被劫持","sticky broken · nearest scrolling ancestor hijacked"):l?e("已吸顶 stuck(§1 标题停在阈值处)","Stuck (§1 header parked at the threshold)"):e("未吸顶 · 随流滚动","Not stuck · scrolls with the flow")}),t.jsx("button",{type:"button",className:"st-btn",onClick:()=>p.current?.scrollTo({top:0}),children:e("回到顶部 Top","Top")})]}),t.jsx("p",{className:"st-hint",children:n==="on"?e("陷阱原理:sticky 只对『最近滚动祖先』生效——中间任何 overflow 非 visible 的祖先都会成为它认错的滚动容器,吸顶随之失效。这不是兼容性 bug,是结构问题;外层滚动容器仍在滚,标题却跟内容一起走。 Why: sticky answers only to its 'nearest scrolling ancestor' — any intermediate ancestor with non-visible overflow becomes a mistaken scroll container and kills sticking. Not a compatibility bug; a structure problem.","Why: sticky answers only to its 'nearest scrolling ancestor' — any intermediate ancestor with non-visible overflow becomes a mistaken scroll container and kills sticking. Not a compatibility bug; a structure problem."):e("拖动 top 滑杆改变吸顶阈值:0px 贴住容器顶(全局导航方向),20px 留出呼吸位,调大后标题停在更低处、露出更多上一组内容。 Drag the top slider to retune the threshold: 0px hugs the container top (global-nav territory), 20px leaves breathing room, larger values park headers lower.","Drag the top slider to retune the threshold: 0px hugs the container top (global-nav territory), 20px leaves breathing room, larger values park headers lower.")}),t.jsx("style",{children:C})]})})}export{I as default};
