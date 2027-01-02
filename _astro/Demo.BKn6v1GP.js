import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{D as w,d as z}from"./DemoStage.Dx5wmvI7.js";import{g as N}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const E=`
.demo-stage { --modal-width: 480px; }
.mdl-page {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
}
.mdl-trigger {
  border: 1px solid transparent; border-radius: 6px; padding: 8px 18px;
  font-size: 13px; cursor: pointer; background: #1677ff; color: #fff;
}
.mdl-trigger:hover { background: #4096ff; }
.mdl-hint { margin: 0; font-size: 12px; color: var(--text-faint); }
.mdl-overlay {
  position: absolute; inset: 0; z-index: 30;
  background: rgba(0, 0, 0, 0.45); /* antd colorBgMask */
  display: flex; justify-content: center; align-items: flex-start;
  padding: 56px 16px 24px;
  animation: mdl-fade 0.2s cubic-bezier(0.215, 0.61, 0.355, 1) both;
}
.mdl-overlay[data-centered="on"] { align-items: center; }
.mdl-dialog {
  width: var(--modal-width); max-width: 100%;
  background: #fff; border-radius: 8px; /* antd borderRadiusLG */
  box-shadow: 0 6px 16px 0 rgba(0,0,0,.08), 0 3px 6px -4px rgba(0,0,0,.12), 0 9px 28px 8px rgba(0,0,0,.05);
  padding: 20px 24px;
  animation: mdl-zoom 0.2s cubic-bezier(0.215, 0.61, 0.355, 1) both;
  outline: none;
}
.mdl-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.mdl-head h3 { margin: 0; font-size: 16px; font-weight: 600; color: rgba(0, 0, 0, 0.88); }
.mdl-x {
  border: 0; background: transparent; padding: 2px 6px; cursor: pointer;
  font-size: 18px; line-height: 1; color: rgba(0, 0, 0, 0.45);
}
.mdl-x:hover { color: rgba(0, 0, 0, 0.88); }
.mdl-body { margin: 12px 0 20px; font-size: 13px; line-height: 1.7; color: rgba(0, 0, 0, 0.65); }
.mdl-foot { display: flex; justify-content: flex-end; gap: 10px; }
.mdl-btn { border: 1px solid transparent; border-radius: 6px; padding: 6px 16px; font-size: 13px; cursor: pointer; }
.mdl-btn-ghost { background: #fff; border-color: #d9d9d9; color: rgba(0, 0, 0, 0.88); }
.mdl-btn-ghost:hover { color: #1677ff; border-color: #1677ff; }
.mdl-btn-primary { background: #1677ff; color: #fff; }
.mdl-btn-primary:hover { background: #4096ff; }
@keyframes mdl-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes mdl-zoom {
  from { opacity: 0; transform: scale(0.96) translateY(-6px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  .mdl-overlay, .mdl-dialog { animation: none; }
}
`;function A({entryId:p,schema:m,locale:h}){const o=z(h),n=N(p,m),[l,y]=r.useState(()=>n.get("maskClosable")==="on"),[k,v]=r.useState(()=>n.get("centered")==="on"),[i,u]=r.useState(!1),b=r.useRef(null),d=r.useRef(null);r.useEffect(()=>n.subscribe(()=>{y(n.get("maskClosable")==="on"),v(n.get("centered")==="on")}),[n]),r.useEffect(()=>{i&&d.current?.focus()},[i]);const a=()=>{u(!1),b.current?.focus()},j=t=>{if(t.key==="Escape"){t.stopPropagation(),a();return}if(t.key!=="Tab")return;const c=d.current;if(!c)return;const s=Array.from(c.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(D=>!D.hasAttribute("disabled"));if(s.length===0){t.preventDefault();return}const x=s[0],g=s[s.length-1],f=document.activeElement;t.shiftKey&&(f===x||f===c)?(t.preventDefault(),g.focus()):!t.shiftKey&&f===g&&(t.preventDefault(),x.focus())},C=t=>{t.target===t.currentTarget&&l&&a()};return e.jsxs(w,{entryId:p,schema:m,children:[e.jsxs("div",{className:"mdl-page",children:[e.jsx("button",{ref:b,type:"button",className:"mdl-trigger",onClick:()=>u(!0),children:o("打开对话框 Open dialog","Open dialog")}),e.jsx("p",{className:"mdl-hint",children:o(`Esc 关闭 · ${l?"点遮罩可关闭":"点遮罩不关闭"} · Mask click ${l?"closes":"ignored"}`,`Esc to close · Mask click ${l?"closes":"ignored"}`)})]}),i&&e.jsx("div",{className:"mdl-overlay","data-centered":k?"on":"off",onClick:C,onKeyDown:j,children:e.jsxs("div",{ref:d,className:"mdl-dialog",role:"dialog","aria-modal":"true","aria-labelledby":"mdl-title",tabIndex:-1,children:[e.jsxs("div",{className:"mdl-head",children:[e.jsx("h3",{id:"mdl-title",children:o("删除草稿 Delete draft","Delete draft")}),e.jsx("button",{type:"button",className:"mdl-x","aria-label":o("关闭 Close","Close"),onClick:a,children:"×"})]}),e.jsx("p",{className:"mdl-body",children:o("删除后不可恢复。模态打开期间外部内容被遮罩隔离,Tab 循环困在框内。 This action cannot be undone; focus is trapped inside while open.","This action cannot be undone; focus is trapped inside while open.")}),e.jsxs("div",{className:"mdl-foot",children:[e.jsx("button",{type:"button",className:"mdl-btn mdl-btn-ghost",onClick:a,children:o("取消 Cancel","Cancel")}),e.jsx("button",{type:"button",className:"mdl-btn mdl-btn-primary",onClick:a,children:o("删除 Delete","Delete")})]})]})}),e.jsx("style",{children:E})]})}export{A as default};
