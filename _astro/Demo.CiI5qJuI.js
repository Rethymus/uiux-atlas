import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as x}from"./color.wuk2HjYX.js";import{D as m}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const u=`
.sw-stage { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.sw-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  border: 1px solid var(--border, #d9d9d9);
  border-radius: 8px;
  background: #fff;
}
.sw-label { font-size: 14px; color: rgba(0, 0, 0, 0.88); }
.switch-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  border: 0;
  border-radius: 999px;
  padding: 0;
  background: rgba(0, 0, 0, 0.25);
  cursor: pointer;
  flex: none;
  transition: background 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.switch-btn[aria-checked="true"] { background: #1677ff; }
.switch-btn:focus-visible { outline: 2px solid #1677ff; outline-offset: 2px; }
.switch-btn .thumb {
  position: absolute;
  left: 2px;
  top: 50%;
  translate: 0 -50%;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  transition: translate 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.switch-btn[aria-checked="true"] .thumb { translate: var(--thumb-travel) -50%; }
.sw-glyph {
  position: absolute;
  font-size: 10px;
  line-height: 1;
  color: #fff;
  letter-spacing: 0.04em;
}
.sw-glyph.is-on { left: 7px; }
/* off 的字落在 25% 黑的灰轨道上(白面板里合成 #bfbfbf):45% 黑按 WCAG 算只有 2.99:1,加深到 75%(7.22:1;按公式算,见 V26 档案 §四.7) */
.sw-glyph.is-off { right: 7px; color: rgba(0, 0, 0, 0.75); }
/* 轨道里同一时间只放一枚字 + 滑块:与状态不对应的那一枚藏起来(V26;此前 button 漏了 switch-btn 类,轨道样式整组没生效,
   两枚字分别贴在舞台左右缘、滑块落在舞台左缘——开关从来没有画成开关) */
.switch-btn[aria-checked="true"] .sw-glyph.is-off,
.switch-btn[aria-checked="false"] .sw-glyph.is-on { visibility: hidden; }
.switch-btn[data-loading="on"] .thumb::after {
  content: "";
  position: absolute;
  inset: 3px;
  border: 2px solid rgba(0, 0, 0, 0.25);
  border-top-color: transparent;
  border-radius: 50%;
  animation: sw-spin 0.6s linear infinite;
}
.switch-btn[data-disabled="on"], .switch-btn[data-loading="on"] { cursor: not-allowed; }
.switch-btn[data-disabled="on"] { opacity: 0.45; }
/* 尺寸档位(md 默认,自绘示意尺寸)。轨道宽 = 滑块 + 一枚字(「关 OFF」10px 字号实测 35px 宽)+ 间隙;滑块行程 = 轨道宽 − 4 − 滑块宽(两侧各留 2px) */
.sw-stage[data-size="md"] .switch-btn { width: 66px; height: 22px; }
.sw-stage[data-size="md"] .thumb { width: 18px; height: 18px; }
.sw-stage[data-size="md"] .switch-btn { --thumb-travel: 44px; }
.sw-stage[data-size="md"] .sw-glyph { font-size: 10px; }
.sw-stage[data-size="sm"] .switch-btn { width: 54px; height: 16px; }
.sw-stage[data-size="sm"] .thumb { width: 12px; height: 12px; }
.sw-stage[data-size="sm"] .switch-btn { --thumb-travel: 38px; }
.sw-stage[data-size="sm"] .sw-glyph { font-size: 9px; }
.sw-stage[data-size="sm"] .sw-glyph.is-on { left: 5px; }
.sw-stage[data-size="sm"] .sw-glyph.is-off { right: 5px; }
.sw-stage[data-size="sm"] .switch-btn[data-loading="on"] .thumb::after { inset: 2px; border-width: 1.5px; }
.sw-state { font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.sw-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-dim);
}
@keyframes sw-spin { to { rotate: 360deg; } }
@media (prefers-reduced-motion: reduce) {
  .switch-btn, .switch-btn .thumb { transition: none; }
  .switch-btn[data-loading="on"] .thumb::after { animation: none; }
}
`;function S({entryId:n,schema:d}){const t=x(n,d),[p,b]=s.useState(()=>t.get("size")),[a,h]=s.useState(()=>t.get("loading")),[i,g]=s.useState(()=>t.get("disabled")),[w,r]=s.useState(()=>t.get("checked"));s.useEffect(()=>t.subscribe(()=>{b(t.get("size")),h(t.get("loading")),g(t.get("disabled")),r(t.get("checked"))}),[t]);const l=a==="on"||i==="on",o=w==="on",f=()=>{if(l)return;const c=o?"off":"on";r(c),t.set("checked",c)};return e.jsxs(m,{entryId:n,schema:d,children:[e.jsxs("div",{className:"sw-stage","data-size":p,"data-loading":a,"data-disabled":i,children:[e.jsxs("div",{className:"sw-row",children:[e.jsx("span",{className:"sw-label",id:"sw-demo-label",children:"接收产品更新邮件 Receive product emails"}),e.jsxs("button",{type:"button",className:"switch-btn",role:"switch","aria-checked":o,"aria-labelledby":"sw-demo-label","aria-disabled":l,"data-loading":a,"data-disabled":i,onClick:f,children:[e.jsx("span",{className:"sw-glyph is-on","aria-hidden":"true",children:"开 ON"}),e.jsx("span",{className:"sw-glyph is-off","aria-hidden":"true",children:"关 OFF"}),e.jsx("span",{className:"thumb","aria-hidden":"true"})]})]}),e.jsxs("p",{className:"sw-state","aria-live":"polite",children:["aria-checked = ",o?"true (on)":"false (off)",a==="on"?" · loading 生效中":"",i==="on"?" · disabled":""]})]}),e.jsx("style",{children:u}),e.jsx("p",{className:"sw-hint",children:"键盘 Keyboard:Space 切换 Toggle · loading/disabled 时不响应 No-op"})]})}export{S as default};
