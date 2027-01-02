import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as d}from"./index.DLkBFFtG.js";import{g as j}from"./color.wuk2HjYX.js";import{D as $,d as y}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const w=`
.bd-scene { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; }
.bd-hosts { display: flex; align-items: center; gap: 34px; animation: bd-in 0.4s cubic-bezier(0.215, 0.61, 0.355, 1) both; }
.bd-host { position: relative; } /* 徽标定位锚 */
/* 宿主 1:主按钮(antd colorPrimary #1677ff) */
.bd-btn {
  border: 0; border-radius: 6px; padding: 8px 20px; font-size: 14px;
  background: #1677ff; color: #fff; cursor: pointer;
}
.bd-btn:hover { background: #4096ff; } /* antd blue-5 hover 档 */
.bd-btn:focus-visible { outline: 2px solid #1677ff; outline-offset: 2px; }
/* 宿主 2:头像(同 avatar 条目 32px 基准) */
.bd-avatar {
  width: 40px; height: 40px; border-radius: 50%;
  background: oklch(0.85 0.09 265);
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; font-weight: 500; color: rgba(0, 0, 0, 0.88);
}
/* 徽标本体:红色 = antd colorError seed #ff4d4f;offset 经 --bd-offset 注入 translate */
.bd-badge {
  position: absolute; top: 0; right: 0; z-index: 2;
  transform: translate(50%, -50%) translate(var(--bd-offset, 0px), var(--bd-offset, 0px));
  min-width: 20px; height: 20px; padding: 0 5px;
  border-radius: 10px; background: #ff4d4f; color: #fff;
  font-size: 12px; font-weight: 600; line-height: 20px; text-align: center;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 0 0 2px #fff; /* 与宿主分离的白环 */
}
.bd-scene[data-dot="on"] .bd-badge {
  min-width: 0; width: 8px; height: 8px; padding: 0;
  border-radius: 50%; font-size: 0;
}
.bd-badge.bd-pop { animation: bd-pop 0.25s cubic-bezier(0.645, 0.045, 0.355, 1); }
/* 工具条:+1 / 清零(store.set 双向同步参数面板) */
.bd-toolbar {
  position: absolute; left: 12px; bottom: 12px;
  display: flex; gap: 2px; padding: 3px; border-radius: 999px;
  /* V26:35% 黑在浅色舞台上合成成中灰,白字只有 2.2:1——浅色主题加深到 72% */
  background: light-dark(rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.35));
}
.bd-toolbar button {
  border: 0; border-radius: 999px; padding: 4px 12px; font-size: 12px;
  cursor: pointer; color: rgba(255, 255, 255, 0.75); background: transparent;
}
.bd-toolbar button:hover { color: #fff; }
.bd-note { font-size: 11px; color: var(--text-dim); text-align: center; }
@keyframes bd-in { from { opacity: 0; translate: 0 8px; } to { opacity: 1; translate: 0 0; } }
@keyframes bd-pop { from { scale: 0.6; } to { scale: 1; } }
@media (max-width: 480px) { .bd-hosts { gap: 22px; } }
@media (prefers-reduced-motion: reduce) {
  .bd-hosts { animation: none; }
  .bd-badge.bd-pop { animation: none; }
}
`;function E({entryId:b,schema:c,locale:x}){const e=y(x),o=j(b,c),[a,f]=d.useState(()=>o.get("count")),[n,u]=d.useState(()=>o.get("max")),[i,m]=d.useState(()=>o.get("dot")),[l,p]=d.useState(!1);d.useEffect(()=>o.subscribe(()=>{f(o.get("count")),u(o.get("max")),m(o.get("dot"))}),[o]);const r=a>0,s=a>n?`${n}+`:`${a}`,h=e(`收件箱 Inbox,${r?`${s} 条未读 unread`:"无未读 no unread"}`,`Inbox, ${r?`${s} unread`:"no unread"}`),g=()=>{const v=Math.min(99,a+1);o.set("count",v),p(!0),window.setTimeout(()=>p(!1),250)};return t.jsxs($,{entryId:b,schema:c,children:[t.jsxs("div",{className:"bd-scene","data-dot":i,children:[t.jsxs("div",{className:"bd-hosts",children:[t.jsxs("div",{className:"bd-host",children:[t.jsx("button",{type:"button",className:"bd-btn","aria-label":h,children:e("收件箱 Inbox","Inbox")}),r&&t.jsx("span",{className:`bd-badge${l?" bd-pop":""}`,"aria-hidden":"true",children:i==="on"?"":s})]}),t.jsxs("div",{className:"bd-host",children:[t.jsx("div",{className:"bd-avatar",role:"img","aria-label":e("用户头像,林晚","User avatar, Lin Wan"),children:e("林","L")}),r&&t.jsx("span",{className:`bd-badge${l?" bd-pop":""}`,"aria-hidden":"true",children:i==="on"?"":s})]})]}),t.jsx("div",{className:"bd-note",children:r?i==="on"?e(`dot 模式:数字隐藏,count = ${a}`,`Dot mode: number hidden, count = ${a}`):e(`显示 ${s}${a>n?`(封顶 max = ${n})`:""}`,`${s} shown${a>n?` (capped, max = ${n})`:""}`):e("count = 0:徽标隐藏(antd showZero 默认 false)","count = 0: badge hidden (antd showZero defaults to false)")}),t.jsxs("div",{className:"bd-toolbar",role:"group","aria-label":e("徽标计数操作 Count actions","Count actions"),children:[t.jsx("button",{type:"button",onClick:g,children:e("+1 新消息","+1 new")}),t.jsx("button",{type:"button",onClick:()=>o.set("count",0),children:e("清零 Clear","Clear")})]})]}),t.jsx("style",{children:w})]})}export{E as default};
