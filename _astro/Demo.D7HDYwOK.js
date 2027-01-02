import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{D as w,d as E}from"./DemoStage.Dx5wmvI7.js";import{g as N}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const $=14,R=30,P=`
.so-stage { position: absolute; inset: 0; }
.so-outer {
  position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain;
  padding: 48px 14px 54px; /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
  scrollbar-width: thin;
}
.so-outer[data-locked="true"] { overflow: hidden; }
.so-page { display: flex; flex-direction: column; gap: 6px; }
.so-row {
  padding: 9px 12px; border-radius: 9px; font-size: 12px; color: var(--text-dim);
  background: color-mix(in srgb, var(--border) 22%, transparent);
}
.so-modal {
  position: absolute; left: 50%; top: 50%; translate: -50% -50%;
  width: min(300px, calc(100% - 32px)); max-height: calc(100% - 90px);
  display: flex; flex-direction: column;
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.32);
  z-index: 5;
}
.so-modal-head {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 12px 8px; font-size: 13px; font-weight: 650;
}
.so-close {
  margin-left: auto; border: 1px solid var(--border); background: var(--surface);
  border-radius: 7px; padding: 3px 9px; font-size: 12px; cursor: pointer; color: var(--text);
}
.so-close:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.so-inner {
  overflow-y: auto; overscroll-behavior: var(--ob-inner, contain);
  padding: 0 8px 8px; scrollbar-width: thin; touch-action: pan-y;
  outline: none;
}
.so-inner:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
.so-item { padding: 7px 8px; border-radius: 7px; font-size: 12px; color: var(--text); border-bottom: 1px solid color-mix(in srgb, var(--border) 40%, transparent); }
.so-bar {
  position: absolute; left: 10px; right: 10px; bottom: 10px; z-index: 6;
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
  padding: 7px 10px; border-radius: 10px;
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  border: 1px solid var(--border);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.so-open {
  border: 1px solid transparent; border-radius: 999px; padding: 4px 14px;
  font-size: 12px; font-weight: 600; cursor: pointer; color: #fff;
  background: linear-gradient(180deg, oklch(0.58 0.16 255), oklch(0.5 0.16 255));
}
.so-open:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.so-tag { padding: 1px 8px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.so-tag[data-hot="true"] { border-color: oklch(0.62 0.2 25); color: oklch(0.62 0.2 25); }
.so-hint { font-size: 11px; color: var(--text-faint); }
@media (max-width: 480px) {
  .so-outer { padding: 30px 10px 64px; }
}
@media (prefers-reduced-motion: reduce) {
  .so-outer, .so-inner { scroll-behavior: auto; }
  .so-bar { -webkit-backdrop-filter: none; backdrop-filter: none; }
}
`;function O({entryId:p,schema:u,locale:h}){const s=E(h),i=N(p,u),x=()=>({innerMode:i.get("innerMode"),lockPage:i.get("lockPage")}),[a,v]=r.useState(x),[t,l]=r.useState(!0),[c,k]=r.useState(0),f=r.useRef(t);f.current=t;const b=r.useRef(null),y=r.useRef(null),g=r.useRef(null),m=r.useRef(null),d=r.useRef(!1);return r.useEffect(()=>i.subscribe(()=>{v(x())}),[i]),r.useEffect(()=>{t?g.current?.focus():m.current?.focus()},[t]),r.useEffect(()=>{const n=b.current;if(!n)return;const o=()=>{f.current&&d.current&&k(j=>j+1)};return n.addEventListener("scroll",o,{passive:!0}),()=>n.removeEventListener("scroll",o)},[]),r.useEffect(()=>{if(!t)return;const n=o=>{o.key==="Escape"&&l(!1)};return document.addEventListener("keydown",n),()=>document.removeEventListener("keydown",n)},[t]),e.jsx(w,{entryId:p,schema:u,children:e.jsxs("div",{className:"so-stage",children:[e.jsx("div",{className:"so-outer",role:"group",tabIndex:0,"aria-label":s("页面滚动区(可滚动) Page scroll area","Page scroll area (scrollable)"),ref:b,"data-locked":a.lockPage==="on"?"true":"false",children:e.jsx("div",{className:"so-page","aria-hidden":"true",children:Array.from({length:$},(n,o)=>e.jsx("div",{className:"so-row",children:s(`背景页面第 ${o+1} 行 · background page row ${o+1}(滚动我试试)`,`Background page row ${o+1} (try scrolling me)`)},o))})}),t&&e.jsxs("div",{className:"so-modal",role:"dialog","aria-modal":"true","aria-label":s("弹层内滚动区 overlay scroller","Overlay scroller"),children:[e.jsxs("div",{className:"so-modal-head",children:[e.jsx("span",{children:s("弹层 · 内层滚动区","Overlay · inner scroller")}),e.jsx("button",{type:"button",className:"so-close",ref:g,onClick:()=>l(!1),children:s("关闭 ✕","Close ✕")})]}),e.jsx("div",{className:"so-inner",ref:y,tabIndex:0,role:"region","aria-label":s(`内层列表 overscroll-behavior: ${a.innerMode}`,`Inner list overscroll-behavior: ${a.innerMode}`),onPointerEnter:()=>{d.current=!0},onPointerLeave:()=>{d.current=!1},children:Array.from({length:R},(n,o)=>e.jsx("div",{className:"so-item",children:s(`条目 ${o+1} · item ${o+1}`,`Item ${o+1}`)},o))})]}),e.jsxs("div",{className:"so-bar",children:[e.jsx("button",{type:"button",className:"so-open",ref:m,"aria-expanded":t,onClick:()=>l(n=>!n),children:t?s("关闭弹层 Close","Close"):s("打开弹层 Open","Open")}),e.jsxs("span",{className:"so-tag",children:["inner: ",a.innerMode]}),e.jsx("span",{className:"so-tag",children:s(`锁背景: ${a.lockPage==="on"?"on":"off"}`,`Lock page: ${a.lockPage==="on"?"on":"off"}`)}),e.jsx("span",{className:"so-tag","data-hot":c>0?"true":"false",children:s(`滚动链穿透 ${c} 次`,`${c} scroll chains`)}),e.jsx("span",{className:"so-hint",children:s(`弹层开着时在内层滚到底:${a.innerMode==="auto"?"会链出滚背景(auto)":"被拦住(contain/none)"} / scroll the inner list to its end: chaining ${a.innerMode==="auto"?"happens (auto)":"is blocked"}.`,`With the overlay open, scroll the inner list to its end: chaining ${a.innerMode==="auto"?"happens (auto)":"is blocked"}.`)})]}),e.jsx("style",{children:P})]})})}export{O as default};
