import{j as p}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as y}from"./color.wuk2HjYX.js";import{D as S,d as k}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const E=e=>[{id:"save",label:e("保存 Save","Save"),tip:e("保存到草稿箱 Saves to drafts · ⌘S","Saves to drafts · ⌘S")},{id:"share",label:e("分享 Share","Share"),tip:e("生成只读链接 Creates a read-only link","Creates a read-only link")},{id:"del",label:e("删除 Delete","Delete"),tip:e("移入回收站 Moves to trash · 不可恢复 Irreversible","Moves to trash · Irreversible")}],j=`
.ttp-page {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
}
.ttp-row { display: flex; gap: 14px; }
.ttp-wrap { position: relative; display: inline-flex; }
.ttp-btn {
  border: 1px solid #d9d9d9; border-radius: 6px; padding: 7px 14px;
  font-size: 13px; cursor: pointer; background: #fff; color: rgba(0, 0, 0, 0.88);
}
.ttp-btn:hover, .ttp-btn:focus-visible { color: #1677ff; border-color: #1677ff; }
.ttp-pop {
  position: absolute; z-index: 40;
  padding: 6px 10px; border-radius: 4px;
  font-size: 12px; line-height: 1.5; white-space: nowrap;
  opacity: 0; visibility: hidden; pointer-events: none;
  transition: opacity 0.1s cubic-bezier(0.215, 0.61, 0.355, 1), visibility 0s linear 0.1s;
}
.ttp-pop.is-shown {
  opacity: 1; visibility: visible;
  transition: opacity 0.1s cubic-bezier(0.215, 0.61, 0.355, 1);
}
.ttp-pop[data-theme="dark"] { background: rgba(0, 0, 0, 0.85); color: #fff; }
.ttp-pop[data-theme="light"] {
  background: #fff; color: rgba(0, 0, 0, 0.88); border: 1px solid #d9d9d9;
  box-shadow: 0 1px 2px 0 rgba(0,0,0,.05), 0 1px 6px -1px rgba(0,0,0,.03), 0 2px 4px 0 rgba(0,0,0,.03);
}
.ttp-pop[data-placement="top"] { bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%); }
.ttp-pop[data-placement="bottom"] { top: calc(100% + 8px); left: 50%; transform: translateX(-50%); }
.ttp-pop[data-placement="left"] { right: calc(100% + 8px); top: 50%; transform: translateY(-50%); }
.ttp-pop[data-placement="right"] { left: calc(100% + 8px); top: 50%; transform: translateY(-50%); }
/* 箭头:45° 旋转小方块,background:inherit 随主题;浅色主题隐藏埋入侧描边防斜线 */
.ttp-pop[data-arrow="on"]::after {
  content: ""; position: absolute; width: 8px; height: 8px;
  transform: rotate(45deg); background: inherit;
}
.ttp-pop[data-arrow="on"][data-theme="light"]::after { border: 1px solid #d9d9d9; }
.ttp-pop[data-placement="top"][data-arrow="on"]::after { bottom: -4px; left: calc(50% - 4px); }
.ttp-pop[data-placement="top"][data-arrow="on"][data-theme="light"]::after { border-top: 0; border-left: 0; }
.ttp-pop[data-placement="bottom"][data-arrow="on"]::after { top: -4px; left: calc(50% - 4px); }
.ttp-pop[data-placement="bottom"][data-arrow="on"][data-theme="light"]::after { border-bottom: 0; border-right: 0; }
.ttp-pop[data-placement="left"][data-arrow="on"]::after { right: -4px; top: calc(50% - 4px); }
.ttp-pop[data-placement="left"][data-arrow="on"][data-theme="light"]::after { border-bottom: 0; border-left: 0; }
.ttp-pop[data-placement="right"][data-arrow="on"]::after { left: -4px; top: calc(50% - 4px); }
.ttp-pop[data-placement="right"][data-arrow="on"][data-theme="light"]::after { border-top: 0; border-right: 0; }
.ttp-hint { margin: 0; font-size: 12px; color: var(--text-faint); }
@media (prefers-reduced-motion: reduce) {
  .ttp-pop { transition: none; }
}
`;function L({entryId:e,schema:i,locale:m}){const s=k(m),o=y(e,i),f=E(s),[b,h]=a.useState(()=>o.get("placement")),[u,x]=a.useState(()=>o.get("theme")),[g,w]=a.useState(()=>o.get("arrow")==="on"),[l,d]=a.useState(null),r=a.useRef(null);a.useEffect(()=>o.subscribe(()=>{h(o.get("placement")),x(o.get("theme")),w(o.get("arrow")==="on")}),[o]);const c=a.useCallback(t=>{r.current!==null&&window.clearTimeout(r.current),r.current=window.setTimeout(()=>d(t),100)},[]),n=a.useCallback(()=>{r.current!==null&&(window.clearTimeout(r.current),r.current=null),d(null)},[]);return a.useEffect(()=>{const t=v=>{v.key==="Escape"&&n()};return window.addEventListener("keydown",t),()=>{window.removeEventListener("keydown",t),r.current!==null&&window.clearTimeout(r.current)}},[n]),p.jsxs(S,{entryId:e,schema:i,children:[p.jsxs("div",{className:"ttp-page",children:[p.jsx("div",{className:"ttp-row",children:f.map(t=>p.jsxs("span",{className:"ttp-wrap",children:[p.jsx("button",{type:"button",className:"ttp-btn","aria-describedby":l===t.id?`ttp-${t.id}`:void 0,onMouseEnter:()=>c(t.id),onMouseLeave:n,onFocus:()=>c(t.id),onBlur:n,children:t.label}),p.jsx("span",{id:`ttp-${t.id}`,role:"tooltip",className:l===t.id?"ttp-pop is-shown":"ttp-pop","data-placement":b,"data-theme":u,"data-arrow":g?"on":"off",children:t.tip})]},t.id))}),p.jsx("p",{className:"ttp-hint",children:s("hover 或 Tab 聚焦出提示,Esc 隐藏 · Hover or Tab to reveal, Esc hides","Hover or Tab to reveal, Esc hides")})]}),p.jsx("style",{children:j})]})}export{L as default};
