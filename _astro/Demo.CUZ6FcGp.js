import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as S}from"./color.wuk2HjYX.js";import{D as N,d as z}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const E=o=>[{key:"basic",label:o("基本信息 Basic info","Basic info"),body:o(`张小明 · 138****6688 · zhang@example.com
注册于 2024-03 · 实名已认证`,`Alice · 138****6688 · alice@example.com
Registered 2024-03 · identity verified`)},{key:"address",label:o("收货地址 Shipping address","Shipping address"),body:o(`广东省 深圳市 南山区 科技园南区 8 栋 1201
(默认地址,下单页可直接带出)`,`8-1201 Keji Park South, Nanshan, Shenzhen, Guangdong
(default address, pre-filled at checkout)`)},{key:"invoice",label:o("发票开具 Invoice","Invoice"),body:o(`电子普通发票 · 抬头:某某科技有限公司 · 税号 91440300XXXXXXXXXX
(可选区块,默认收起不干扰主流程)`,`General e-invoice · title: Example Tech Co., Ltd. · tax ID 91440300XXXXXXXXXX
(optional section, collapsed by default)`)}],D=`
.cp-stage { width: min(460px, calc(100% - 48px)); }
.cp-group { margin: 0; padding: 0; border-block: 1px solid #f0f0f0; border-radius: 6px; list-style: none; }
.cp-item + .cp-item { border-top: 1px solid #f0f0f0; }   /* colorBorderSecondary */
.cp-head { margin: 0; font-size: 14px; }
.cp-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  padding: 12px 16px;
  border: 0;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}
.cp-btn:focus-visible { outline: 2px solid #1677ff; outline-offset: -2px; }
.cp-stage[data-placement="end"] .cp-btn { flex-direction: row-reverse; justify-content: flex-start; }
.cp-stage[data-placement="end"] .cp-btn .cp-label { flex: 1; }
.cp-arrow {
  flex: none;
  width: 12px;
  font-size: 10px;
  color: var(--text-dim);
  transition: rotate 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.cp-btn[aria-expanded="true"] .cp-arrow { rotate: 90deg; }
.cp-stage[data-collapsible="icon"] .cp-btn { cursor: default; }
.cp-stage[data-collapsible="icon"] .cp-arrow { cursor: pointer; }
.cp-stage[data-collapsible="icon"] .cp-btn .cp-label:hover { color: rgba(0, 0, 0, 0.65); }
.cp-stage[data-collapsible="disabled"] .cp-btn {
  cursor: not-allowed;
  color: rgba(0, 0, 0, 0.25);
}
.cp-body-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.2s cubic-bezier(0.645, 0.045, 0.355, 1); /* motionDurationMid + EaseInOut */
}
.cp-item.is-open .cp-body-wrap { grid-template-rows: 1fr; }
.cp-body-inner { overflow: hidden; }
.cp-body {
  margin: 0;
  padding: 0 16px 12px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text);
  white-space: pre-line;
}
.cp-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-dim);
}
@media (prefers-reduced-motion: reduce) {
  .cp-arrow, .cp-body-wrap { transition: none; }
}
`;function B({entryId:o,schema:d,locale:m}){const b=z(m),n=S(o,d),x=E(b),[f,u]=i.useState(()=>n.get("accordion")),[h,y]=i.useState(()=>n.get("expandIconPlacement")),[s,w]=i.useState(()=>n.get("collapsible")),[X,j]=i.useState(["basic"]);i.useEffect(()=>n.subscribe(()=>{u(n.get("accordion")),y(n.get("expandIconPlacement")),w(n.get("collapsible"))}),[n]);const g=s==="disabled",l=e=>{g||j(a=>a.includes(e)?a.filter(c=>c!==e):f==="on"?[e]:[...a,e])},v=(e,a)=>{if(s!=="icon"){l(a);return}e.target.closest(".cp-arrow")&&l(a)},k=(e,a)=>{(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),l(a))};return t.jsxs(N,{entryId:o,schema:d,children:[t.jsx("div",{className:"cp-stage","data-placement":h,"data-collapsible":s,children:t.jsx("ul",{className:"cp-group",children:x.map(e=>{const a=X.includes(e.key),r=`cp-region-${e.key}`,c=`cp-btn-${e.key}`;return t.jsxs("li",{className:`cp-item${a?" is-open":""}`,children:[t.jsx("h3",{className:"cp-head",children:t.jsxs("button",{type:"button",id:c,className:"cp-btn","aria-expanded":a,"aria-controls":r,"aria-disabled":g||void 0,onClick:p=>v(p,e.key),onKeyDown:p=>k(p,e.key),children:[t.jsx("span",{className:"cp-arrow","aria-hidden":"true",children:"▶"}),t.jsx("span",{className:"cp-label",children:e.label})]})}),t.jsx("div",{id:r,className:"cp-body-wrap",role:"region","aria-labelledby":c,children:t.jsx("div",{className:"cp-body-inner",children:t.jsx("p",{className:"cp-body",children:e.body})})})]},e.key)})})}),t.jsx("style",{children:D}),t.jsx("p",{className:"cp-hint",children:b("键盘 Keyboard:Tab 移动 · Enter/Space 切换 · 面板 role=region 回指标题","Keyboard: Tab to move · Enter/Space to toggle · each panel is role=region labelled by its header")})]})}export{B as default};
