import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as j}from"./color.wuk2HjYX.js";import{D as v,d as z}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const N=l=>[{value:"email",label:l("邮件通知 Email","Email")},{value:"sms",label:l("短信通知 SMS","SMS")},{value:"inapp",label:l("站内信通知 In-app","In-app")}],y=`
.ck-stage { width: min(300px, calc(100% - 48px)); }
.ck-group { border: 1px solid #f0f0f0; border-radius: 8px; padding: 12px 16px 8px; background: #fff; margin: 0; }
/* legend 默认骑在 fieldset 边框上(上半截落在深色舞台上看不见):float:left 让它落回卡片内部 */
.ck-group legend { float: left; font-size: 14px; font-weight: 500; color: rgba(0, 0, 0, 0.88); padding: 0 4px; }
.ck-group::after { content: ""; display: block; clear: both; }
.ck-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 0;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.88);
  cursor: pointer;
  clear: both; /* legend 已浮动,行从其下方起排 */
}
.ck-row input {
  appearance: none;
  width: 16px;
  height: 16px;
  margin: 0;
  flex: none;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.2s cubic-bezier(0.645, 0.045, 0.355, 1), border-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.ck-row input:hover { border-color: #1677ff; }
.ck-row input:focus-visible { outline: 2px solid #1677ff; outline-offset: 1px; }
.ck-row input:checked, .ck-row input:indeterminate { background: #1677ff; border-color: #1677ff; }
.ck-row input:checked::after {
  content: "";
  width: 8px;
  height: 4px;
  border-left: 2px solid #fff;
  border-bottom: 2px solid #fff;
  transform: rotate(-45deg) translate(0, -1px);
}
.ck-row input:indeterminate::after {
  content: "";
  width: 8px;
  height: 2px;
  background: #fff;
}
.ck-group[data-disabled="on"] { opacity: 0.45; }
.ck-group[data-disabled="on"] .ck-row { cursor: not-allowed; }
/* 读数行在白色 fieldset 之内:字色写死深灰、不随站点主题(原先 AntD 的 rgba(0,0,0,.45) 在白底上只有 3.5:1;axe color-contrast,V25) */
.ck-state { margin: 10px 0 0; font-size: 12px; color: #5b6472; font-variant-numeric: tabular-nums; }
.ck-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-dim);
}
@media (prefers-reduced-motion: reduce) {
  .ck-row input { transition: none; }
}
`;function M({entryId:l,schema:u,locale:m}){const i=z(m),n=N(i),a=j(l,u),[x,h]=s.useState(()=>a.get("disabled")),[r,p]=s.useState(()=>new Set),f=s.useRef(null);s.useEffect(()=>a.subscribe(()=>{h(a.get("disabled"));const e=a.get("selectAll");p(o=>{const g=e==="on",w=o.size===n.length;return g===w?o:g?new Set(n.map(S=>S.value)):new Set})}),[a]);const c=r.size===n.length,d=r.size>0&&!c;s.useEffect(()=>{f.current&&(f.current.indeterminate=d)},[d]);const b=()=>{const e=new Set(c?[]:n.map(o=>o.value));p(e),a.set("selectAll",e.size===n.length?"on":"off")},k=e=>{const o=new Set(r);o.has(e)?o.delete(e):o.add(e),p(o),a.set("selectAll",o.size===n.length?"on":"off")};return t.jsxs(v,{entryId:l,schema:u,children:[t.jsx("div",{className:"ck-stage",children:t.jsxs("fieldset",{className:"ck-group","data-disabled":x,disabled:x==="on",children:[t.jsx("legend",{children:i("通知方式 Notification channels","Notification channels")}),t.jsxs("label",{className:"ck-row",children:[t.jsx("input",{ref:f,type:"checkbox",checked:c,"aria-checked":d?"mixed":void 0,onChange:b}),t.jsx("span",{children:i("全选 Select all","Select all")})]}),n.map(e=>t.jsxs("label",{className:"ck-row",children:[t.jsx("input",{type:"checkbox",checked:r.has(e.value),onChange:()=>k(e.value)}),t.jsx("span",{children:e.label})]},e.value)),t.jsxs("p",{className:"ck-state","aria-live":"polite",children:["aria-checked = ",d?i('"mixed" (半选 indeterminate)','"mixed" (indeterminate)'):c?'"true" (on)':'"false" (off)',i(" · 已选 selected "," · Selected "),r.size,"/",n.length]})]})}),t.jsx("style",{children:y}),t.jsx("p",{className:"ck-hint",children:i("键盘 Keyboard:Space 切换 Toggle · 半选时点全选 = 补齐 Select-all completes","Keyboard: Space toggles · clicking Select all while indeterminate completes the set")})]})}export{M as default};
