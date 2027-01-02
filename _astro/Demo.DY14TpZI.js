import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as N}from"./color.wuk2HjYX.js";import{D,d as T}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const S=`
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
`;function P({entryId:f,schema:h,locale:w}){const t=T(w),r=N(f,h),[k,y]=n.useState(()=>r.get("placement")),[o,v]=n.useState(()=>r.get("mask")==="on"),[m,j]=n.useState(()=>r.get("thickness")),[a,g]=n.useState(!1),u=n.useRef(null),d=n.useRef(null);n.useEffect(()=>r.subscribe(()=>{y(r.get("placement")),v(r.get("mask")==="on"),j(r.get("thickness"))}),[r]),n.useEffect(()=>{a&&d.current?.focus()},[a]);const l=()=>{g(!1),u.current?.focus()},E=s=>{if(!a)return;if(s.key==="Escape"){s.stopPropagation(),l();return}if(s.key!=="Tab"||!o)return;const c=d.current;if(!c)return;const i=Array.from(c.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(z=>!z.hasAttribute("disabled"));if(i.length===0){s.preventDefault();return}const x=i[0],b=i[i.length-1],p=document.activeElement;s.shiftKey&&(p===x||p===c)?(s.preventDefault(),b.focus()):!s.shiftKey&&p===b&&(s.preventDefault(),x.focus())};return e.jsxs(D,{entryId:f,schema:h,children:[e.jsxs("div",{className:"drw-page",children:[e.jsx("button",{ref:u,type:"button",className:"drw-trigger",onClick:()=>g(!0),children:t("打开抽屉 Open drawer","Open drawer")}),e.jsxs("p",{className:"drw-hint",children:[t(`Esc 关闭 · 厚度 ${m}px`,`Esc to close · thickness ${m}px`)," · ",o?t("带遮罩(模态)","masked (modal)"):t("无遮罩(页面仍可交互)","no mask (page stays interactive)")," ·"," ",o?"masked (modal)":"no mask (page stays interactive)"]})]}),o&&e.jsx("div",{className:a?"drw-mask is-open":"drw-mask",onClick:l,"aria-hidden":"true"}),e.jsxs("div",{ref:d,className:a?"drw-panel is-open":"drw-panel","data-placement":k,role:"dialog","aria-modal":o?"true":"false","aria-labelledby":"drw-title","aria-hidden":!a,inert:!a,tabIndex:a?-1:void 0,onKeyDown:E,children:[e.jsxs("div",{className:"drw-head",children:[e.jsx("h3",{id:"drw-title",children:t("编辑详情 Edit details","Edit details")}),e.jsx("button",{type:"button",className:"drw-x","aria-label":t("关闭 Close","Close"),onClick:l,children:"×"})]}),e.jsxs("div",{className:"drw-body",children:[e.jsxs("p",{children:[t("抽屉在不离开当前页的前提下承载子任务:","The drawer hosts subtasks in place:"),e.jsx("strong",{children:"placement"}),t(" 决定滑入边缘,"," picks the edge,"),e.jsx("strong",{children:"thickness"}),t(" 在左右抽屉上是宽度、上下抽屉上是高度。 The drawer hosts subtasks in place: "," is width for left/right and height for top/bottom. The drawer hosts subtasks in place: "),e.jsx("strong",{children:"placement"})," picks the edge, while",e.jsx("strong",{children:" thickness"})," is width for left/right and height for top/bottom."]}),e.jsxs("p",{children:[o?t("遮罩开启时为模态:Tab 困焦在面板内。","With mask: modal — Tab focus stays trapped in the panel."):t("遮罩关闭时为非模态:可以边看抽屉边操作页面。","Without mask: non-modal — keep interacting with the page while the drawer is open.")," ",o?"Modal: focus is trapped inside.":"Non-modal: interact with the page freely."]})]})]}),e.jsx("style",{children:S})]})}export{P as default};
