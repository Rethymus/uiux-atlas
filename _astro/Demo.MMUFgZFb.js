import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as y}from"./color.wuk2HjYX.js";import{D as j,d as w}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const v=t=>({success:{title:t("已保存 Saved","Saved"),body:t("更改已写入服务器 Changes written to the server.","Changes written to the server.")},info:{title:t("提示 Note","Note"),body:t("警告提示驻留文档流,不自动消失。Alerts stay in the flow and never auto-dismiss.","Alerts stay in the flow and never auto-dismiss.")},warning:{title:t("注意 Attention","Attention"),body:t("存储空间将于 7 天后耗尽 Storage runs out in 7 days.","Storage runs out in 7 days.")},error:{title:t("失败 Failed","Failed"),body:t("同步失败,请检查网络后重试 Sync failed; check the network.","Sync failed; check the network.")}});function k({kind:t}){const l={width:15,height:15,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1.5,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0};let n;return t==="success"?n=e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"8",cy:"8",r:"6.5"}),e.jsx("path",{d:"M5 8.2l2 2 4-4.4"})]}):t==="info"?n=e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"8",cy:"8",r:"6.5"}),e.jsx("path",{d:"M8 7.4v3.6"}),e.jsx("path",{d:"M8 5v.05",strokeWidth:2})]}):t==="warning"?n=e.jsxs(e.Fragment,{children:[e.jsx("path",{d:"M8 1.8L15 14H1z"}),e.jsx("path",{d:"M8 6v3.2"}),e.jsx("path",{d:"M8 11.4v.05",strokeWidth:2})]}):n=e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"8",cy:"8",r:"6.5"}),e.jsx("path",{d:"M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8"})]}),e.jsx("svg",{...l,children:n})}const S=`
.alc-page { position: absolute; inset: 0; }
.alc-top {
  position: absolute; top: 0; left: 0; right: 0; z-index: 5;
  display: flex; justify-content: center;
}
.alc-top .alc-alert { width: 100%; }
.alc-top .alc-reshow { margin: 8px 16px; }
.alc-content {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; gap: 10px; justify-content: center;
  padding: 24px 28px;
}
.alc-page[data-banner="on"] .alc-content {
  justify-content: flex-start;
  padding-top: 76px; /* 通栏让位 */
}
.alc-alert {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 10px 14px; border-radius: 8px; border: 1px solid;
  background: color-mix(in srgb, var(--alc-c) 10%, #fff);
  border-color: color-mix(in srgb, var(--alc-c) 40%, #fff);
  font-size: 13px; line-height: 1.6; color: rgba(0, 0, 0, 0.88);
  animation: alc-in 0.15s ease-out both;
}
.alc-alert.is-banner { border-radius: 0; border-top: 0; border-left: 0; border-right: 0; padding: 9px 16px; }
.alc-alert[data-type="success"] { --alc-c: #52c41a; }
.alc-alert[data-type="info"] { --alc-c: #1677ff; }
.alc-alert[data-type="warning"] { --alc-c: #faad14; }
.alc-alert[data-type="error"] { --alc-c: #ff4d4f; }
.alc-icon { color: var(--alc-c); flex: none; margin-top: 2px; display: inline-flex; }
.alc-text { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.alc-text strong { font-weight: 600; }
.alc-text span { color: rgba(0, 0, 0, 0.65); }
.alc-x {
  border: 0; background: transparent; cursor: pointer;
  font-size: 16px; line-height: 1; color: rgba(0, 0, 0, 0.45); padding: 2px 4px;
}
.alc-x:hover { color: rgba(0, 0, 0, 0.88); }
.alc-reshow {
  align-self: flex-start;
  border: 1px dashed #d9d9d9; border-radius: 6px; padding: 5px 12px;
  font-size: 12px; cursor: pointer; background: transparent; color: rgba(0, 0, 0, 0.65);
}
.alc-reshow:hover { color: #1677ff; border-color: #1677ff; }
.alc-h { margin: 0; font-size: 15px; font-weight: 600; color: var(--text); }
.alc-p { margin: 0; font-size: 13px; line-height: 1.7; color: var(--text); max-width: 420px; }
@keyframes alc-in { from { opacity: 0; translate: 0 -4px; } to { opacity: 1; translate: 0 0; } }
@media (prefers-reduced-motion: reduce) {
  .alc-alert { animation: none; }
}
`;function I({entryId:t,schema:l,locale:n}){const o=w(n),i=v(o),a=y(t,l),[c,x]=r.useState(()=>a.get("type")),[h,f]=r.useState(()=>a.get("closable")==="on"),[g,u]=r.useState(()=>a.get("showIcon")==="on"),[s,m]=r.useState(()=>a.get("banner")==="on"),[b,d]=r.useState(!1);r.useEffect(()=>a.subscribe(()=>{x(a.get("type")),f(a.get("closable")==="on"),u(a.get("showIcon")==="on"),m(a.get("banner")==="on")}),[a]);const p=b?e.jsx("button",{type:"button",className:"alc-reshow",onClick:()=>d(!1),children:o("重新显示 Show again","Show again")}):e.jsxs("div",{className:s?"alc-alert is-banner":"alc-alert",role:"alert","data-type":c,children:[g&&e.jsx("span",{className:"alc-icon",children:e.jsx(k,{kind:c})}),e.jsxs("div",{className:"alc-text",children:[e.jsx("strong",{children:i[c].title}),e.jsx("span",{children:i[c].body})]}),h&&e.jsx("button",{type:"button",className:"alc-x","aria-label":o("关闭 Close","Close"),onClick:()=>d(!0),children:"×"})]});return e.jsxs(j,{entryId:t,schema:l,children:[e.jsxs("div",{className:"alc-page","data-banner":s?"on":"off",children:[e.jsx("div",{className:"alc-top",children:s&&p}),e.jsxs("div",{className:"alc-content",children:[!s&&p,e.jsx("h3",{className:"alc-h",children:o("页面内容 Page content","Page content")}),e.jsxs("p",{className:"alc-p",children:[o("警告提示是文档流内的驻留警示块:role=alert 播报、不夺焦点、默认不消失。 An alert is a persistent in-flow block: role=alert announced, focus untouched, never auto-dismissed.","An alert is a persistent in-flow block: role=alert announced, focus untouched, never auto-dismissed."),s?o(" banner 模式为通栏无圆角(antd 下 type/showIcon 默认翻转为 warning/true)。"," banner mode renders full-width with no rounded corners (antd flips type/showIcon defaults to warning/true)."):""]})]})]}),e.jsx("style",{children:S})]})}export{I as default};
