import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as z}from"./color.wuk2HjYX.js";import{D as E}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const N=`
.demo-stage { --drawer-thickness: 378px; }
.drw-page {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
}
.drw-trigger {
  border: 1px solid #d9d9d9; border-radius: 6px; padding: 8px 18px;
  font-size: 13px; cursor: pointer; background: #fff; color: rgba(0, 0, 0, 0.88);
}
.drw-trigger:hover { color: #1677ff; border-color: #1677ff; }
.drw-hint { margin: 0; font-size: 12px; color: var(--text-faint); }
.drw-mask {
  position: absolute; inset: 0; z-index: 30;
  background: rgba(0, 0, 0, 0.45); /* antd colorBgMask */
  opacity: 0; pointer-events: none;
  transition: opacity 0.2s cubic-bezier(0.215, 0.61, 0.355, 1);
}
.drw-mask.is-open { opacity: 1; pointer-events: auto; }
.drw-panel {
  position: absolute; z-index: 31;
  background: #fff;
  box-shadow: 0 6px 16px 0 rgba(0,0,0,.08), 0 3px 6px -4px rgba(0,0,0,.12), 0 9px 28px 8px rgba(0,0,0,.05);
  display: flex; flex-direction: column;
  transition: transform 0.3s cubic-bezier(0.215, 0.61, 0.355, 1);
  outline: none;
}
.drw-panel[data-placement="right"] { top: 0; right: 0; bottom: 0; width: var(--drawer-thickness); transform: translateX(100%); }
.drw-panel[data-placement="left"] { top: 0; left: 0; bottom: 0; width: var(--drawer-thickness); transform: translateX(-100%); }
.drw-panel[data-placement="top"] { left: 0; right: 0; top: 0; height: var(--drawer-thickness); transform: translateY(-100%); }
.drw-panel[data-placement="bottom"] { left: 0; right: 0; bottom: 0; height: var(--drawer-thickness); transform: translateY(100%); }
.drw-panel[data-placement="right"].is-open,
.drw-panel[data-placement="left"].is-open,
.drw-panel[data-placement="top"].is-open,
.drw-panel[data-placement="bottom"].is-open { transform: translate(0, 0); }
.drw-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 20px; border-bottom: 1px solid #f0f0f0; }
.drw-head h3 { margin: 0; font-size: 15px; font-weight: 600; color: rgba(0, 0, 0, 0.88); }
.drw-x { border: 0; background: transparent; padding: 2px 6px; cursor: pointer; font-size: 17px; line-height: 1; color: rgba(0, 0, 0, 0.45); }
.drw-x:hover { color: rgba(0, 0, 0, 0.88); }
.drw-body { flex: 1; overflow: auto; padding: 16px 20px; font-size: 13px; line-height: 1.7; color: rgba(0, 0, 0, 0.65); }
.drw-body strong { color: rgba(0, 0, 0, 0.88); }
@media (prefers-reduced-motion: reduce) {
  .drw-panel { transition: none; }
  .drw-mask { transition: none; }
}
`;function A({entryId:p,schema:f}){const t=z(p,f),[x,b]=n.useState(()=>t.get("placement")),[s,w]=n.useState(()=>t.get("mask")==="on"),[k,y]=n.useState(()=>t.get("thickness")),[r,m]=n.useState(!1),h=n.useRef(null),i=n.useRef(null);n.useEffect(()=>t.subscribe(()=>{b(t.get("placement")),w(t.get("mask")==="on"),y(t.get("thickness"))}),[t]),n.useEffect(()=>{r&&i.current?.focus()},[r]);const d=()=>{m(!1),h.current?.focus()},v=a=>{if(!r)return;if(a.key==="Escape"){a.stopPropagation(),d();return}if(a.key!=="Tab"||!s)return;const l=i.current;if(!l)return;const o=Array.from(l.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(j=>!j.hasAttribute("disabled"));if(o.length===0){a.preventDefault();return}const g=o[0],u=o[o.length-1],c=document.activeElement;a.shiftKey&&(c===g||c===l)?(a.preventDefault(),u.focus()):!a.shiftKey&&c===u&&(a.preventDefault(),g.focus())};return e.jsxs(E,{entryId:p,schema:f,children:[e.jsxs("div",{className:"drw-page",children:[e.jsx("button",{ref:h,type:"button",className:"drw-trigger",onClick:()=>m(!0),children:"打开抽屉 Open drawer"}),e.jsxs("p",{className:"drw-hint",children:["Esc 关闭 · 厚度 ",k,"px · ",s?"带遮罩(模态)":"无遮罩(页面仍可交互)"," ·"," ",s?"masked (modal)":"no mask (page stays interactive)"]})]}),s&&e.jsx("div",{className:r?"drw-mask is-open":"drw-mask",onClick:d,"aria-hidden":"true"}),e.jsxs("div",{ref:i,className:r?"drw-panel is-open":"drw-panel","data-placement":x,role:"dialog","aria-modal":s?"true":"false","aria-labelledby":"drw-title","aria-hidden":!r,inert:!r,tabIndex:r?-1:void 0,onKeyDown:v,children:[e.jsxs("div",{className:"drw-head",children:[e.jsx("h3",{id:"drw-title",children:"编辑详情 Edit details"}),e.jsx("button",{type:"button",className:"drw-x","aria-label":"关闭 Close",onClick:d,children:"×"})]}),e.jsxs("div",{className:"drw-body",children:[e.jsxs("p",{children:["抽屉在不离开当前页的前提下承载子任务:",e.jsx("strong",{children:"placement"})," 决定滑入边缘,",e.jsx("strong",{children:"thickness"})," 在左右抽屉上是宽度、上下抽屉上是高度。 The drawer hosts subtasks in place: ",e.jsx("strong",{children:"placement"})," picks the edge, while",e.jsx("strong",{children:" thickness"})," is width for left/right and height for top/bottom."]}),e.jsxs("p",{children:[s?"遮罩开启时为模态:Tab 困焦在面板内。":"遮罩关闭时为非模态:可以边看抽屉边操作页面。"," ",s?"Modal: focus is trapped inside.":"Non-modal: interact with the page freely."]})]})]}),e.jsx("style",{children:N})]})}export{A as default};
