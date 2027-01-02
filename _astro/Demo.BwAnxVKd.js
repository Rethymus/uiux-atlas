import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as c}from"./index.DLkBFFtG.js";import{g as y}from"./color.wuk2HjYX.js";import{D as j,d as S}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const $=e=>[{title:e("确认订单 Confirm","Confirm"),desc:e("商品与地址","Items & address")},{title:e("支付费用 Pay","Pay"),desc:e("在线支付","Pay online")},{title:e("平台审核 Review","Review"),desc:e("风控审核","Risk review")},{title:e("开始使用 Start","Start"),desc:e("开通服务","Set up service")}],z=`
.st-stage { width: min(560px, calc(100% - 48px)); }
.st-steps {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 0;
  padding: 0;
  list-style: none;
}
.st-stage[data-orientation="vertical"] .st-steps {
  grid-template-columns: 1fr;
  grid-template-rows: repeat(4, auto);
}
.st-item { position: relative; text-align: center; }
.st-stage[data-orientation="vertical"] .st-item {
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 12px;
  text-align: left;
  padding-block: 6px;
}
/* 连接线:每步右侧横线(末步无) */
.st-item:not(:last-child)::after {
  content: "";
  position: absolute;
  top: 16px;                               /* 32px 圆心 */
  left: calc(50% + 22px);
  right: calc(-50% + 22px);
  height: 2px;
  background: #f0f0f0;                     /* colorBorderSecondary */
  transition: background-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.st-item.is-done:not(:last-child)::after { background: #1677ff; }
.st-stage[data-orientation="vertical"] .st-item:not(:last-child)::after {
  top: 34px;
  bottom: -12px;
  left: 15px;
  right: auto;
  width: 2px;
  height: auto;
}
.st-head {
  position: relative;
  z-index: 1;
  display: inline-grid;
  place-items: center;
  width: 32px;                             /* antd 控件高度 32 档 */
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: #fff;
  color: rgba(0, 0, 0, 0.25);              /* TextQuaternary */
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px #d9d9d9;     /* colorBorder */
  transition: background-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1),
              color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1),
              box-shadow 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.st-head:hover { box-shadow: inset 0 0 0 1px #1677ff; color: #1677ff; }
.st-head:focus-visible { outline: 2px solid #1677ff; outline-offset: 2px; }
.st-item.is-done .st-head { background: #1677ff; color: #fff; box-shadow: none; }
.st-item.is-process .st-head { background: #1677ff; color: #fff; box-shadow: none; }
.st-item.is-error .st-head { background: #fff; color: #ff4d4f; box-shadow: inset 0 0 0 1px #ff4d4f; }
.st-glyph { font-size: 13px; line-height: 1; }
.st-glyph.is-pop { animation: st-pop 0.2s cubic-bezier(0.12, 0.4, 0.29, 1.46) both; } /* EaseOutBack */
@keyframes st-pop {
  from { scale: 0.4; opacity: 0; }
  to { scale: 1; opacity: 1; }
}
/* process 步进度环(conic-gradient) */
.st-ring {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  padding: 2px;
  background: conic-gradient(#1677ff var(--st-percent, 50%), #f0f0f0 0);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask-composite: exclude;
  pointer-events: none;
}
.st-label { margin-top: 8px; font-size: 14px; color: var(--text); }
.st-item.is-wait .st-label { color: var(--text-dim); }
.st-item.is-error .st-label { color: #ff4d4f; }
.st-desc { margin-top: 2px; font-size: 12px; color: var(--text-dim); }
.st-state { margin-top: 2px; font-size: 12px; }
.st-item.is-done .st-state { color: light-dark(var(--accent-strong), var(--accent)); }
.st-item.is-process .st-state { color: light-dark(var(--accent-strong), var(--accent)); }
.st-item.is-error .st-state { color: #ff4d4f; }
.st-note { margin: 14px 0 0; font-size: 13px; color: var(--text); }
.st-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-dim);
}
@media (max-width: 532px) {
  .st-steps { grid-template-columns: 1fr; grid-template-rows: repeat(4, auto); }
  .st-item { display: grid; grid-template-columns: auto 1fr; column-gap: 12px; text-align: left; padding-block: 6px; }
  .st-item .st-label { margin-top: 0; }
  .st-item:not(:last-child)::after {
    top: 34px; bottom: -12px; left: 15px; right: auto; width: 2px; height: auto;
  }
}
@media (prefers-reduced-motion: reduce) {
  .st-head, .st-item:not(:last-child)::after { transition: none; }
  .st-glyph.is-pop { animation: none; }
}
`;function O({entryId:e,schema:p,locale:f}){const i=S(f),m=$(i),r=y(e,p),[l,g]=c.useState(()=>r.get("current")),[x,u]=c.useState(()=>r.get("errorAt")),[a,h]=c.useState(()=>r.get("percent")),[b,v]=c.useState(()=>r.get("orientation"));c.useEffect(()=>r.subscribe(()=>{g(r.get("current")),u(r.get("errorAt")),h(r.get("percent")),v(r.get("orientation"))}),[r]);const k=o=>x===String(o)?"error":o<l?"done":o===l?"process":"wait",d={done:i("已完成 Done","Done"),process:i(`进行中 ${a>0?`${a}%`:""}`,`In progress ${a>0?`${a}%`:""}`),wait:i("未开始 Waiting","Waiting"),error:i("出错 Error","Error")};return t.jsxs(j,{entryId:e,schema:p,children:[t.jsxs("div",{className:"st-stage","data-orientation":b,children:[t.jsx("ol",{className:"st-steps","aria-label":i("开通流程 Onboarding steps","Onboarding steps"),children:m.map((o,n)=>{const s=k(n),w=s==="done"?"is-done":s==="process"?"is-process":s==="error"?"is-error":"is-wait";return t.jsxs("li",{className:`st-item ${w}`,"aria-current":s==="process"?"step":void 0,children:[t.jsxs("button",{type:"button",className:"st-head","aria-label":i(`第 ${n+1} 步 ${o.title}:${d[s]}`,`Step ${n+1} ${o.title}: ${d[s]}`),title:o.title,onClick:()=>r.set("current",n),children:[s==="process"&&a>0&&t.jsx("span",{className:"st-ring",style:{"--st-percent":`${a}%`},"aria-hidden":"true"}),t.jsx("span",{className:"st-glyph is-pop","aria-hidden":"true",children:s==="done"?"✓":s==="error"?"✕":n+1},`${s}-${n}`)]}),t.jsxs("div",{className:"st-meta",children:[t.jsx("div",{className:"st-label",children:o.title}),t.jsx("div",{className:"st-desc",children:o.desc}),t.jsx("div",{className:"st-state","aria-hidden":"true",children:d[s]})]})]},o.title)})}),t.jsx("p",{className:"st-note",children:i(`点击步骤头切换当前步 Click a step header to jump · 当前第 ${l+1} 步 / 4`,`Click a step header to jump · Step ${l+1} of 4`)})]}),t.jsx("style",{children:z}),t.jsx("p",{className:"st-hint",children:i("状态推导 Status:i<current 已完成 · =current 进行中 · >current 等待 · errorAt 显式覆盖","State derivation: i<current done · =current in progress · >current waiting · errorAt overrides")})]})}export{O as default};
